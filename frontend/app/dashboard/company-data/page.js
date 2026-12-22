'use client';

import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Target,
  TrendingUp,
  Lightbulb,
  Loader2,
  FileText,
  Circle,
} from 'lucide-react';
import { companyDataAPI } from '../../services/api';
import AppShell from '../../components/Sidebar';
import PDFUploader from '../../components/PDFUploader';

const FIELDS = [
  {
    key: 'context_description',
    label: 'Company description',
    hint: 'What the company does, in a few sentences.',
    icon: Building2,
    rows: 5,
    wide: true,
  },
  { key: 'industry', label: 'Industry', hint: 'The market or sector you operate in.', icon: TrendingUp, rows: 2 },
  { key: 'target_audience', label: 'Target audience', hint: 'Who you are trying to reach.', icon: Users, rows: 3 },
  { key: 'market_need', label: 'Market need', hint: 'The problem your customers have.', icon: Target, rows: 3 },
  {
    key: 'core_value_prop',
    label: 'Core value proposition',
    hint: 'Why customers choose you over alternatives.',
    icon: Lightbulb,
    rows: 3,
  },
];

const CompanyDataPage = () => {
  const [companyData, setCompanyData] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [updateMessage, setUpdateMessage] = useState(null);
  const [showPDFUploader, setShowPDFUploader] = useState(false);

  useEffect(() => {
    fetchCompanyData();
  }, []);

  useEffect(() => {
    if (updateMessage?.type !== 'success') return;
    const timer = setTimeout(() => setUpdateMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [updateMessage]);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyDataAPI.getCompanyData();
      if (response.success) {
        setCompanyData(response.data);
        setEditedData(response.data);
      } else {
        setError(response.error || 'Failed to fetch company data');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch company data');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setEditedData((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    setUpdating(true);
    setUpdateMessage(null);

    try {
      const response = await companyDataAPI.updateCompanyData(editedData);
      if (response.success) {
        setCompanyData(editedData);
        setUpdateMessage({ type: 'success', message: 'Changes saved' });
      } else {
        setUpdateMessage({ type: 'error', message: response.error || 'Failed to save changes' });
      }
    } catch (err) {
      setUpdateMessage({ type: 'error', message: err.message || 'Failed to save changes' });
    } finally {
      setUpdating(false);
    }
  };

  const hasChanges =
    !!companyData && Object.keys(editedData).some((key) => (editedData[key] || '') !== (companyData[key] || ''));

  const completed = FIELDS.filter(({ key }) => (editedData[key] || '').trim()).length;
  const completion = Math.round((completed / FIELDS.length) * 100);

  let body;
  if (loading) {
    body = (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    );
  } else if (error) {
    body = (
      <div className="card mx-auto max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-50">
          <AlertCircle className="h-5 w-5 text-red-600" />
        </div>
        <h2 className="text-base font-semibold text-slate-900">Couldn&apos;t load company data</h2>
        <p className="mt-1 text-sm text-slate-500">{error}</p>
        <button onClick={fetchCompanyData} className="btn-primary mt-6">
          Try again
        </button>
      </div>
    );
  } else {
    body = (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Company profile */}
        <section className="card lg:col-span-2">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Company profile</h2>
            <p className="mt-0.5 text-xs text-slate-500">Audy includes this context in every piece of content it writes.</p>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 p-6 sm:grid-cols-2">
            {FIELDS.map(({ key, label, hint, icon: Icon, rows, wide }) => (
              <div key={key} className={wide ? 'sm:col-span-2' : ''}>
                <label htmlFor={key} className="label flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-slate-400" />
                  {label}
                </label>
                <textarea
                  id={key}
                  value={editedData[key] || ''}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  placeholder={hint}
                  rows={rows}
                  className="input resize-y leading-relaxed"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Knowledge base */}
        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <section className="card p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Profile strength</h2>
              <span className="text-sm font-semibold tabular-nums text-slate-900">{completion}%</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${completion === 100 ? 'bg-emerald-500' : 'bg-brand-600'}`}
                style={{ width: `${completion}%` }}
              />
            </div>
            <ul className="mt-4 space-y-2">
              {FIELDS.map(({ key, label }) => {
                const done = !!(editedData[key] || '').trim();
                return (
                  <li key={key} className="flex items-center gap-2 text-sm">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4 flex-shrink-0 text-slate-300" />
                    )}
                    <span className={done ? 'text-slate-600' : 'text-slate-400'}>{label}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50">
              <FileText className="h-5 w-5 text-brand-600" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900">Knowledge base</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload PDFs like decks, one-pagers, and reports. Audy searches them for facts and figures when writing.
            </p>
            <button onClick={() => setShowPDFUploader(true)} className="btn-secondary mt-5 w-full">
              <UploadCloud className="h-4 w-4" />
              Upload documents
            </button>
          </section>

          <section className="rounded-xl border border-dashed border-slate-300 p-5">
            <p className="eyebrow mb-2">Tip</p>
            <p className="text-sm text-slate-600">
              The more specific your audience and value proposition, the more on-brand Audy&apos;s drafts will be.
            </p>
          </section>
        </aside>
      </div>
    );
  }

  return (
    <AppShell currentPage="company-data">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-brand-600">Workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Company knowledge</h1>
            <p className="mt-1 text-sm text-slate-500">What Audy knows about your business.</p>
          </div>

          {!loading && !error && (
            <div className="flex items-center gap-3">
              {updateMessage && (
                <span
                  className={`inline-flex items-center gap-1.5 text-sm ${
                    updateMessage.type === 'success' ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {updateMessage.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {updateMessage.message}
                </span>
              )}
              {hasChanges && (
                <button onClick={() => setEditedData(companyData)} className="btn-ghost" disabled={updating}>
                  Discard
                </button>
              )}
              <button onClick={handleUpdate} disabled={updating || !hasChanges} className="btn-primary">
                {updating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          )}
        </div>

        {body}
      </div>

      {hasChanges && (
        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:hidden">
          <span className="text-sm text-slate-600">Unsaved changes</span>
          <button onClick={handleUpdate} disabled={updating} className="btn-primary h-9">
            {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
          </button>
        </div>
      )}

      <PDFUploader isOpen={showPDFUploader} onClose={() => setShowPDFUploader(false)} />
    </AppShell>
  );
};

export default CompanyDataPage;
