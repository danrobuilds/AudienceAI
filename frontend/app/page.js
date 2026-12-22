'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Layers,
  Brain,
  Search,
  Building2,
  PenLine,
  Wand2,
  Sparkles,
  CheckCircle2,
  FileText,
  Globe,
  TrendingUp,
} from 'lucide-react';
import { PLATFORMS } from './lib/platforms';
import Logo from './components/Logo';

const FEATURES = [
  {
    icon: Layers,
    title: 'Built for every channel',
    body: 'Create optimized content for LinkedIn, X, Instagram, and long-form blogs, each with platform-specific strategies.',
  },
  {
    icon: Search,
    title: 'Research agents',
    body: 'Agents search your internal documents and the live web, so every draft is grounded in real facts and current trends.',
  },
  {
    icon: Brain,
    title: 'Learns what performs',
    body: 'Audy studies a library of high-performing posts and adapts proven structures to your message and audience.',
  },
];

const STEPS = [
  {
    icon: Building2,
    title: 'Teach Audy your business',
    body: 'Add your company profile and upload decks, docs, and reports to your knowledge base.',
  },
  {
    icon: PenLine,
    title: 'Describe what you need',
    body: 'Pick a platform and describe the post. Audy researches, plans, and writes a first draft.',
  },
  {
    icon: Wand2,
    title: 'Refine and publish',
    body: 'Edit inline or ask for changes in plain language, then add a generated visual or diagram.',
  },
];

// Static product mock for the hero, built from markup so it stays crisp at any size.
function HeroPreview() {
  return (
    <div className="relative mx-auto mt-16 max-w-5xl px-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated ring-1 ring-slate-900/5">
        <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
        </div>
        <div className="grid text-left md:grid-cols-[180px_minmax(0,1fr)_240px]">
          <div className="hidden space-y-1 border-r border-slate-100 bg-slate-50/60 p-4 md:block">
            <div className="mb-4 h-7 rounded-md bg-brand-600" />
            {['w-24', 'w-28', 'w-20', 'w-24'].map((w, i) => (
              <div key={i} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${i === 0 ? 'bg-white shadow-card' : ''}`}>
                <span className="h-3 w-3 rounded bg-slate-200" />
                <span className={`h-2 ${w} rounded bg-slate-200`} />
              </div>
            ))}
          </div>
          <div className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600">LinkedIn</span>
              <span className="text-[11px] text-slate-400">Just now</span>
            </div>
            <p className="text-sm font-semibold text-slate-900">Announce our Series A and what it means for customers</p>
            <div className="mt-5 rounded-lg border border-slate-200 p-4">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700" />
                <div className="space-y-1">
                  <div className="h-2 w-24 rounded bg-slate-300" />
                  <div className="h-2 w-16 rounded bg-slate-200" />
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-slate-700">
                Two years ago we started with one question: why is great marketing still so manual?
              </p>
              <div className="mt-3 space-y-2">
                <div className="h-2 w-full rounded bg-slate-100" />
                <div className="h-2 w-11/12 rounded bg-slate-100" />
                <div className="h-2 w-3/4 rounded bg-slate-100" />
              </div>
            </div>
          </div>
          <div className="hidden border-l border-slate-100 p-5 md:block">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" />
              Audy&apos;s research
            </p>
            <ul className="space-y-2.5">
              {[
                { icon: FileText, tone: 'bg-brand-50 text-brand-600', label: 'Investor deck.pdf' },
                { icon: Globe, tone: 'bg-emerald-50 text-emerald-600', label: 'Industry news' },
                { icon: TrendingUp, tone: 'bg-amber-50 text-amber-600', label: 'Top-performing posts' },
              ].map(({ icon: Icon, tone, label }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-md ${tone}`}>
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className="text-xs text-slate-600">{label}</span>
                  <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-emerald-500" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/80 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <Link href="/signin" className="btn-secondary h-9">
            Sign in
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,theme(colors.brand.100),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-4xl px-6 pt-20 text-center sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Multi-agent content generation
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
            Meet Audy, your AI&nbsp;marketing&nbsp;assistant
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            End-to-end AI agents that deeply understand your business, industry, and product, and create content
            optimized for your audience.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signin" className="btn-primary h-11 px-6 text-[15px]">
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how-it-works" className="btn-ghost h-11 px-5 text-[15px]">
              See how it works
            </a>
          </div>
        </div>
        <HeroPreview />
        <div className="relative mx-auto max-w-4xl px-6 pb-20 pt-12">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-slate-400">Writes for</p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <li key={id} className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Icon className="h-4 w-4" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-100 bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-brand-600">Why AudienceAI</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              An autonomous marketing team that gets better as it works with you
            </h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-6">
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50">
                  <Icon className="h-5 w-5 text-brand-600" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-brand-600">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">From idea to draft in minutes</h2>
          </div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <Icon className="h-5 w-5 text-slate-400" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl bg-slate-900 px-8 py-14 text-center sm:px-16">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Ready to put Audy to work?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Sign in to your workspace and create your first piece of content.
          </p>
          <Link href="/signin" className="btn mt-8 h-11 bg-white px-6 text-[15px] text-slate-900 hover:bg-slate-100">
            Get started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} AudienceAI</p>
        </div>
      </footer>
    </div>
  );
}
