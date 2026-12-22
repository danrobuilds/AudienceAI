'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Loader2,
  ImageIcon,
  Trash2,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  AlertCircle,
  ArrowUp,
  Download,
  Wand2,
  Terminal,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { userQueriesAPI } from '../services/api';
import SourcesDisplay from '../components/SourcesDisplay';
import AppShell from '../components/Sidebar';
import { PLATFORMS, getPlatform } from '../lib/platforms';
import { loadGenerations, saveGenerations } from '../lib/generations';

const GENERATION_STEPS = [
  'Understanding your request',
  'Researching company knowledge and the web',
  'Studying high-performing examples',
  'Writing your draft',
];

const FOLLOWUP_STEPS = [
  'Analyzing your request',
  'Updating the content strategy',
  'Rewriting the draft',
];

const EXAMPLE_PROMPTS = [
  'Announce our newest product feature and why it matters to customers',
  'Share three lessons our team learned this quarter',
  'Write a thought-leadership post on where our industry is heading',
];

const STEP_INTERVAL_MS = 10000;

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function parseContentResponse(content) {
  if (content && typeof content === 'object') {
    return {
      post: content.post_content || content.content || '',
      images: content.generated_images || [],
      logs: content.logs || [],
    };
  }
  return { post: content || '', images: [], logs: [] };
}

// ---------------------------------------------------------------------------
// Small presentational pieces
// ---------------------------------------------------------------------------

function ProgressSteps({ steps }) {
  if (steps.length === 0) return null;
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const done = index < steps.length - 1;
        return (
          <li key={step} className="flex items-center gap-3 text-sm">
            {done ? (
              <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
            ) : (
              <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-brand-600" />
            )}
            <span className={done ? 'text-slate-500' : 'font-medium text-slate-900'}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

function PlatformBadge({ modality }) {
  const platform = getPlatform(modality);
  const Icon = platform.icon;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
      <Icon className="h-3.5 w-3.5 text-slate-500" />
      {platform.label}
    </span>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
    >
      <span
        className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-brand-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </span>
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentGenerationId = searchParams.get('id');

  const [userPrompt, setUserPrompt] = useState('');
  const [followupPrompt, setFollowupPrompt] = useState('');
  const [processing, setProcessing] = useState(false);
  const [selectedModality, setSelectedModality] = useState('linkedin');
  const [generateImage, setGenerateImage] = useState(false);
  const [generations, setGenerations] = useState([]);
  const [currentGeneration, setCurrentGeneration] = useState(null);
  const [error, setError] = useState(null);
  const [followupError, setFollowupError] = useState(null);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [processingSteps, setProcessingSteps] = useState([]);
  const [isFollowupRunning, setIsFollowupRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const editorRef = useRef(null);
  const userPromptRef = useRef(null);
  const followupPromptRef = useRef(null);
  const stepTimers = useRef([]);
  const activeIdRef = useRef(currentGenerationId);
  const pendingGenerationRef = useRef(null);
  // Images are kept in memory only (too large for localStorage), keyed by generation id.
  const imageCache = useRef({});

  const withCachedImages = (generation) =>
    generation ? { ...generation, generatedImages: imageCache.current[generation.id] || [] } : generation;

  // ---- progress steps ------------------------------------------------------
  const clearSteps = () => {
    stepTimers.current.forEach(clearTimeout);
    stepTimers.current = [];
    setProcessingSteps([]);
  };

  const startSteps = (steps) => {
    clearSteps();
    stepTimers.current = steps.map((step, index) =>
      setTimeout(() => setProcessingSteps((prev) => [...prev, step]), index * STEP_INTERVAL_MS)
    );
  };

  useEffect(() => () => stepTimers.current.forEach(clearTimeout), []);

  // ---- sync view with URL --------------------------------------------------
  useEffect(() => {
    activeIdRef.current = currentGenerationId;
    const saved = loadGenerations();
    setGenerations(saved);
    setFollowupError(null);
    setLogsExpanded(false);

    if (!currentGenerationId) {
      setCurrentGeneration(null);
      return;
    }

    const found = saved.find((g) => g.id === currentGenerationId);
    if (found) {
      setCurrentGeneration(withCachedImages(found));
    } else if (pendingGenerationRef.current?.id === currentGenerationId) {
      setCurrentGeneration(pendingGenerationRef.current);
    } else {
      setCurrentGeneration(null);
    }
  }, [currentGenerationId]);

  // ---- auto-resize textareas ----------------------------------------------
  const autoResize = (el, min) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(el.scrollHeight, min) + 'px';
  };

  useEffect(() => autoResize(editorRef.current, 320), [currentGeneration?.generatedPost, currentGeneration?.isLoading]);
  useEffect(() => autoResize(userPromptRef.current, 120), [userPrompt]);
  useEffect(() => autoResize(followupPromptRef.current, 88), [followupPrompt]);

  // ---- persistence helper --------------------------------------------------
  const persist = (updater) => {
    const next = updater(loadGenerations());
    setGenerations(next);
    saveGenerations(next);
    return next;
  };

  // ---- actions -------------------------------------------------------------
  const handleGeneratePost = async () => {
    const prompt = userPrompt.trim();
    if (!prompt || processing) return;

    setProcessing(true);
    setError(null);
    startSteps(GENERATION_STEPS);

    const generationId = Date.now().toString();
    const modality = selectedModality;
    const pendingGeneration = {
      id: generationId,
      userPrompt: prompt,
      selectedModality: modality,
      generatedPost: '',
      generatedImages: [],
      logs: [],
      timestamp: new Date().toISOString(),
      isLoading: true,
    };

    pendingGenerationRef.current = pendingGeneration;
    setCurrentGeneration(pendingGeneration);
    router.push(`/dashboard?id=${generationId}`);

    try {
      const response = await userQueriesAPI.generateContent(prompt, modality, generateImage);
      if (!response.success || !response.content) {
        throw new Error(response.message || 'The server returned an empty response.');
      }

      const { post, images, logs } = parseContentResponse(response.content);
      const completedGeneration = {
        ...pendingGeneration,
        generatedPost: post,
        logs,
        timestamp: new Date().toISOString(),
        isLoading: false,
      };

      imageCache.current[generationId] = images;
      persist((list) => [completedGeneration, ...list.filter((g) => g.id !== generationId)]);

      if (activeIdRef.current === generationId) {
        setCurrentGeneration({ ...completedGeneration, generatedImages: images });
      }
      setUserPrompt('');
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.message || 'An unexpected error occurred.');
      if (activeIdRef.current === generationId) {
        setCurrentGeneration(null);
        router.replace('/dashboard');
      }
    } finally {
      pendingGenerationRef.current = null;
      setProcessing(false);
      clearSteps();
    }
  };

  const handleFollowup = async () => {
    const request = followupPrompt.trim();
    if (!currentGeneration || !request || processing) return;

    const base = currentGeneration;
    setProcessing(true);
    setIsFollowupRunning(true);
    setFollowupError(null);
    startSteps(FOLLOWUP_STEPS);

    try {
      const existingContent = {
        post_content: base.generatedPost,
        modality: base.selectedModality,
        image_description: base.imageDescription || '',
      };

      const response = await userQueriesAPI.followupQuery(request, existingContent, base.selectedModality);
      if (!response.success || !response.content) {
        throw new Error(response.message || 'The server returned an empty response.');
      }

      const { post, images, logs } = parseContentResponse(response.content);
      const allImages = [...(imageCache.current[base.id] || []), ...images];
      imageCache.current[base.id] = allImages;

      const updatedGeneration = {
        ...base,
        generatedPost: post || base.generatedPost,
        logs: [...(base.logs || []), `\n=== FOLLOW-UP: ${request} ===`, ...logs],
        timestamp: new Date().toISOString(),
      };

      persist((list) => list.map((g) => (g.id === base.id ? { ...updatedGeneration, generatedImages: [] } : g)));
      if (activeIdRef.current === base.id) {
        setCurrentGeneration({ ...updatedGeneration, generatedImages: allImages });
      }
      setFollowupPrompt('');
    } catch (err) {
      console.error('Follow-up error:', err);
      setFollowupError(err.message || 'Could not update the content. Please try again.');
    } finally {
      setProcessing(false);
      setIsFollowupRunning(false);
      clearSteps();
    }
  };

  const handleDeleteGeneration = (generationId) => {
    delete imageCache.current[generationId];
    persist((list) => list.filter((g) => g.id !== generationId));
    if (generationId === currentGenerationId) {
      router.push('/dashboard');
    }
  };

  const handlePostChange = (e) => {
    const updated = { ...currentGeneration, generatedPost: e.target.value };
    setCurrentGeneration(updated);
    persist((list) => list.map((g) => (g.id === updated.id ? { ...updated, generatedImages: [] } : g)));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentGeneration.generatedPost || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const downloadImage = (image, index) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${image.base64_data}`;
    link.download = image.filename || `generated_image_${index + 1}.png`;
    link.click();
  };

  const submitOnEnter = (handler) => (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handler();
    }
  };

  // -------------------------------------------------------------------------
  // Generation view
  // -------------------------------------------------------------------------
  if (currentGeneration) {
    const platform = getPlatform(currentGeneration.selectedModality);
    const charCount = (currentGeneration.generatedPost || '').length;
    const overLimit = platform.charLimit && charCount > platform.charLimit;
    const hasLogs = currentGeneration.logs && currentGeneration.logs.length > 0;
    const images = currentGeneration.generatedImages || [];

    return (
      <AppShell currentPage="dashboard" activeGenerationId={currentGeneration.id}>
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">
          {/* Header */}
          <div className="mb-8">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <PlatformBadge modality={currentGeneration.selectedModality} />
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatDate(currentGeneration.timestamp)}
              </span>
            </div>
            <h1 className="text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">
              {currentGeneration.userPrompt}
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Draft */}
            <section className="space-y-6 lg:col-span-2">
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                  <h2 className="text-sm font-semibold text-slate-900">Draft</h2>
                  {!currentGeneration.isLoading && (
                    <div className="flex items-center gap-3">
                      <span className={`text-xs tabular-nums ${overLimit ? 'font-medium text-red-600' : 'text-slate-400'}`}>
                        {charCount.toLocaleString()}
                        {platform.charLimit ? ` / ${platform.charLimit.toLocaleString()}` : ''} characters
                      </span>
                      <button onClick={handleCopy} className="btn-ghost h-8 px-2.5 text-xs">
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  )}
                </div>

                {currentGeneration.isLoading ? (
                  <div className="px-6 py-8">
                    <div className="mb-8 space-y-3">
                      <div className="h-3 w-11/12 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-5">
                      <p className="eyebrow mb-4">Audy is working</p>
                      <ProgressSteps steps={processingSteps} />
                      <p className="mt-4 text-xs text-slate-400">This usually takes one to two minutes.</p>
                    </div>
                  </div>
                ) : (
                  <textarea
                    ref={editorRef}
                    value={currentGeneration.generatedPost}
                    onChange={handlePostChange}
                    placeholder="Generated content..."
                    className="block w-full resize-none border-0 px-6 py-5 text-[15px] leading-relaxed text-slate-800 focus:outline-none focus:ring-0"
                  />
                )}
              </div>

              {images.length > 0 && (
                <div className="card p-5">
                  <h2 className="mb-4 text-sm font-semibold text-slate-900">
                    Visuals <span className="font-normal text-slate-400">({images.length})</span>
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {images.map((image, index) => (
                      <div key={index} className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        <img
                          src={`data:image/png;base64,${image.base64_data}`}
                          alt={`Generated visual ${index + 1}`}
                          className="h-auto w-full"
                        />
                        <button
                          onClick={() => downloadImage(image, index)}
                          className="btn absolute right-3 top-3 h-8 bg-white/95 px-3 text-xs text-slate-800 opacity-0 shadow-card transition-opacity hover:bg-white group-hover:opacity-100"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Side panel */}
            <aside className="space-y-6">
              {!currentGeneration.isLoading && (
                <div className="card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Wand2 className="h-4 w-4 text-brand-600" />
                    <h2 className="text-sm font-semibold text-slate-900">Refine</h2>
                  </div>
                  <p className="mb-3 text-xs text-slate-500">
                    Ask Audy to change tone, length, structure, or add a visual.
                  </p>
                  <textarea
                    ref={followupPromptRef}
                    value={followupPrompt}
                    onChange={(e) => setFollowupPrompt(e.target.value)}
                    onKeyDown={submitOnEnter(handleFollowup)}
                    placeholder="e.g. Make it shorter and add a stronger hook"
                    className="input min-h-[88px] resize-none"
                    rows={3}
                    disabled={processing}
                  />
                  <button
                    onClick={handleFollowup}
                    disabled={processing || !followupPrompt.trim()}
                    className="btn-primary mt-3 w-full"
                  >
                    {isFollowupRunning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating…
                      </>
                    ) : (
                      'Update draft'
                    )}
                  </button>

                  {isFollowupRunning && processingSteps.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <ProgressSteps steps={processingSteps} />
                    </div>
                  )}

                  {followupError && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                      <span>{followupError}</span>
                    </div>
                  )}
                </div>
              )}

              {hasLogs && <SourcesDisplay logs={currentGeneration.logs} />}

              {hasLogs && (
                <div className="card overflow-hidden">
                  <button
                    onClick={() => setLogsExpanded(!logsExpanded)}
                    className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Terminal className="h-4 w-4 text-slate-400" />
                      Activity log
                    </span>
                    {logsExpanded ? (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  {logsExpanded && (
                    <div className="max-h-80 overflow-y-auto border-t border-slate-100 bg-slate-950 p-4">
                      <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-slate-300">
                        {Array.isArray(currentGeneration.logs) ? currentGeneration.logs.join('\n') : currentGeneration.logs}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>
      </AppShell>
    );
  }

  // -------------------------------------------------------------------------
  // Composer view
  // -------------------------------------------------------------------------
  return (
    <AppShell currentPage="dashboard">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8 lg:py-20">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">What should we create today?</h1>
          <p className="mt-2 text-slate-500">
            Audy researches your company knowledge and the web, studies high-performing posts, and drafts content in
            your brand&apos;s voice.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <div>
              <p className="font-medium">Something went wrong</p>
              <p className="mt-0.5 text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="card transition-shadow focus-within:border-brand-300 focus-within:shadow-elevated">
          <textarea
            ref={userPromptRef}
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            onKeyDown={submitOnEnter(handleGeneratePost)}
            placeholder="Describe the content you want, e.g. a post about the future of AI in our industry…"
            className="block max-h-[320px] min-h-[120px] w-full resize-none overflow-y-auto rounded-t-xl border-0 px-5 pb-2 pt-5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
            rows={4}
          />

          <div className="flex flex-col gap-3 border-t border-slate-100 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex max-w-full overflow-x-auto rounded-lg bg-slate-100 p-0.5" role="radiogroup" aria-label="Platform">
                {PLATFORMS.map(({ id, label, icon: Icon }) => {
                  const active = selectedModality === id;
                  return (
                    <button
                      key={id}
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedModality(id)}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                        active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>
              <Switch
                checked={generateImage}
                onChange={setGenerateImage}
                label={
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Include visual
                  </span>
                }
              />
            </div>

            <button
              onClick={handleGeneratePost}
              disabled={processing || !userPrompt.trim()}
              className="btn-primary self-end sm:self-auto"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Working…
                </>
              ) : (
                <>
                  Create
                  <ArrowUp className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
        <p className="mt-2 px-1 text-xs text-slate-400">
          Press <kbd className="font-sans font-medium text-slate-500">Enter</kbd> to create,{' '}
          <kbd className="font-sans font-medium text-slate-500">Shift + Enter</kbd> for a new line.
        </p>

        {!userPrompt && (
          <div className="mt-8">
            <p className="eyebrow mb-3">Try one of these</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  onClick={() => {
                    setUserPrompt(example);
                    userPromptRef.current?.focus();
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-left text-sm text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {generations.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow mb-3">Recent content</p>
            <div className="card divide-y divide-slate-100">
              {generations.slice(0, 5).map((generation) => {
                const platform = getPlatform(generation.selectedModality);
                const Icon = platform.icon;
                return (
                  <div
                    key={generation.id}
                    onClick={() => router.push(`/dashboard?id=${generation.id}`)}
                    className="group flex cursor-pointer items-center gap-4 px-4 py-3.5 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-slate-50"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white">
                      <Icon className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{generation.userPrompt}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {platform.label} · {formatDate(generation.timestamp)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteGeneration(generation.id);
                      }}
                      className="btn-icon opacity-0 hover:text-red-600 group-hover:opacity-100"
                      title="Delete"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
