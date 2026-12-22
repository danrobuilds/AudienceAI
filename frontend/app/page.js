'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, Brain, Search, Building2, PenLine, Wand2 } from 'lucide-react';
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
        <div className="relative mx-auto max-w-4xl px-6 pb-24 pt-20 text-center sm:pt-28">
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
