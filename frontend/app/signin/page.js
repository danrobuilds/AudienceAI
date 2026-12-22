'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, AlertCircle, Loader2, ArrowLeft, ArrowRight, Building2, Globe, TrendingUp } from 'lucide-react';
import { setTenantId, isAuthenticated, isValidUUID, refreshAuthTimestamp } from '../services/auth';
import { authAPI } from '../services/api';
import Logo from '../components/Logo';

const HIGHLIGHTS = [
  { icon: Building2, title: 'Grounded in your business', body: 'Drafts draw on your company profile and documents.' },
  { icon: Globe, title: 'Researches the live web', body: 'Current facts and trends, with sources you can check.' },
  { icon: TrendingUp, title: 'Learns what performs', body: 'Adapts proven structures from high-performing posts.' },
];

export default function SignInPage() {
  const router = useRouter();
  const [tenantId, setTenantIdState] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (isAuthenticated()) {
      refreshAuthTimestamp();
      router.replace('/dashboard');
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const value = tenantId.trim();

    if (!value) {
      setError('Please enter your tenant ID.');
      return;
    }
    if (!isValidUUID(value)) {
      setError('That doesn’t look like a valid tenant ID. It should be a UUID.');
      return;
    }

    setIsSigningIn(true);
    try {
      const data = await authAPI.signin(value);
      if (data.success) {
        setTenantId(value);
        router.push('/dashboard');
      } else {
        setError('Authentication failed. Please try again.');
      }
    } catch (err) {
      if (err.response) {
        const { status, data } = err.response;
        if (status === 401) setError('We couldn’t find a workspace with that tenant ID.');
        else if (status === 400 || status === 422) setError('That doesn’t look like a valid tenant ID.');
        else setError(data?.detail || 'Authentication failed. Please try again.');
      } else if (err.request) {
        setError('Can’t reach the server. Check your connection and try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col bg-white">
        <header className="flex items-center justify-between px-6 py-6 sm:px-10">
          <Link href="/" aria-label="AudienceAI home">
            <Logo />
          </Link>
          <Link href="/" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 pb-24 sm:px-10">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to your workspace</h1>
              <p className="mt-2 text-sm text-slate-500">Enter the tenant ID provided by your administrator.</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="tenantId" className="label">
                Tenant ID
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  id="tenantId"
                  autoComplete="off"
                  autoFocus
                  spellCheck={false}
                  value={tenantId}
                  onChange={(e) => {
                    setTenantIdState(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className={`input h-11 pl-10 font-mono text-[13px] ${
                    error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''
                  }`}
                  disabled={isSigningIn}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'tenant-error' : undefined}
                />
              </div>

              {error && (
                <p id="tenant-error" className="mt-2 flex items-start gap-1.5 text-sm text-red-600" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  {error}
                </p>
              )}

              <button type="submit" disabled={isSigningIn || !tenantId.trim()} className="btn-primary mt-5 h-11 w-full">
                {isSigningIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500">
              Don&apos;t have a tenant ID? Contact your administrator to get access.
            </p>
          </div>
        </main>
      </div>

      {/* Brand column */}
      <aside className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-brand-600/30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full bg-indigo-400/10 blur-3xl"
        />

        <p className="relative eyebrow text-brand-300">AudienceAI</p>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            On-brand content, researched and drafted by AI agents.
          </h2>
          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10">
                  <Icon className="h-4 w-4 text-brand-200" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} AudienceAI</p>
      </aside>
    </div>
  );
}
