'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, LogOut, Building2, Sparkles, Menu, X } from 'lucide-react';
import { clearTenantId, getTenantId } from '../services/auth';
import { loadGenerations, clearGenerations, GENERATIONS_EVENT } from '../lib/generations';
import { getPlatform } from '../lib/platforms';
import Logo from './Logo';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Create', href: '/dashboard', icon: Sparkles },
  { id: 'company-data', label: 'Company knowledge', href: '/dashboard/company-data', icon: Building2 },
];

function SidebarContent({ currentPage, activeGenerationId, onNavigate }) {
  const router = useRouter();
  const [generations, setGenerations] = useState([]);
  const [tenantId, setTenantIdState] = useState(null);

  useEffect(() => {
    const refresh = () => setGenerations(loadGenerations());
    refresh();
    setTenantIdState(getTenantId());
    window.addEventListener(GENERATIONS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(GENERATIONS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const go = (href) => {
    onNavigate?.();
    router.push(href);
  };

  const handleSignOut = () => {
    clearTenantId();
    clearGenerations();
    router.push('/signin');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/dashboard" onClick={onNavigate}>
          <Logo />
        </Link>
      </div>

      <div className="px-3">
        <button onClick={() => go('/dashboard')} className="btn-primary w-full">
          <Plus className="h-4 w-4" />
          New content
        </button>
      </div>

      <nav className="mt-6 space-y-0.5 px-3">
        {NAV_ITEMS.map(({ id, label, href, icon: Icon }) => {
          const active = currentPage === id && !(id === 'dashboard' && activeGenerationId);
          return (
            <button
              key={id}
              onClick={() => go(href)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-white text-slate-900 shadow-card ring-1 ring-slate-200'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="mt-8 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-6">
          <p className="eyebrow">Recent</p>
          {generations.length > 0 && <span className="text-[11px] tabular-nums text-slate-400">{generations.length}</span>}
        </div>
        <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {generations.length === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-400">Nothing yet. Your content will appear here.</p>
          ) : (
            generations.map((generation) => {
              const platform = getPlatform(generation.selectedModality);
              const Icon = platform.icon;
              const active = generation.id === activeGenerationId;
              return (
                <button
                  key={generation.id}
                  onClick={() => go(`/dashboard?id=${generation.id}`)}
                  title={generation.userPrompt}
                  className={`group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-card ring-1 ring-slate-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 flex-shrink-0 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                  <span className="truncate">{generation.userPrompt}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white">
            {tenantId ? tenantId.slice(0, 1).toUpperCase() : 'W'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-900">Workspace</p>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {tenantId ? `${tenantId.slice(0, 8)}…${tenantId.slice(-4)}` : '-'}
            </p>
          </div>
          <button onClick={handleSignOut} className="btn-icon" title="Sign out" aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Application shell: persistent sidebar on desktop, slide-over drawer on mobile.
export default function AppShell({ currentPage = 'dashboard', activeGenerationId = null, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-slate-50 md:block">
        <SidebarContent currentPage={currentPage} activeGenerationId={activeGenerationId} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-slate-200 bg-slate-50 shadow-elevated">
            <button
              onClick={() => setMobileOpen(false)}
              className="btn-icon absolute right-3 top-4"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              currentPage={currentPage}
              activeGenerationId={activeGenerationId}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden">
          <button onClick={() => setMobileOpen(true)} className="btn-icon" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <Logo />
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
