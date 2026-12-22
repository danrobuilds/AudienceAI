'use client';

import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { uploadsAPI } from '../services/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 10;

const PDFUploader = ({ isOpen, onClose }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResults, setUploadResults] = useState([]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    multiple: true,
    maxSize: MAX_FILE_SIZE,
    disabled: uploading,
    onDrop: (acceptedFiles, rejectedFiles) => {
      setFiles((prev) => [...prev, ...acceptedFiles].slice(0, MAX_FILES));

      if (rejectedFiles.length > 0) {
        const messages = rejectedFiles.map(({ file, errors }) => ({
          message: errors.map((e) => e.message).join(', '),
          type: 'error',
          filename: file.name,
        }));
        setUploadResults((prev) => [...prev, ...messages]);
      }
    },
  });

  const handleClose = () => {
    if (uploading) return;
    setFiles([]);
    setUploadResults([]);
    setUploadProgress(0);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && handleClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const removeFile = (index) => setFiles(files.filter((_, i) => i !== index));

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);
    setUploadResults([]);

    try {
      const results = await uploadsAPI.uploadMultiple(files, (progress) => {
        // The server keeps processing after the bytes arrive, so cap at 99%.
        setUploadProgress(Math.min(progress, 99));
      });

      setUploadResults(
        results.map((result) => ({
          message: result.message,
          type: result.success ? 'success' : 'error',
          filename: result.filename,
          chunksCreated: result.chunks_created,
        }))
      );
      setFiles([]);
    } catch (error) {
      setUploadResults([{ message: error.message, type: 'error', filename: 'Upload failed' }]);
    } finally {
      setUploading(false);
      setUploadProgress(100);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="uploader-title"
        className="relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-elevated"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 id="uploader-title" className="text-base font-semibold text-slate-900">
              Add documents
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload PDFs such as pitch decks, product docs, or reports. Audy uses them as source material.
            </p>
          </div>
          <button onClick={handleClose} className="btn-icon -mr-2" aria-label="Close" disabled={uploading}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div
            {...getRootProps()}
            className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              isDragActive ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
              <UploadCloud className="h-5 w-5 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-900">
              {isDragActive ? 'Drop files to add them' : 'Drag and drop PDFs, or click to browse'}
            </p>
            <p className="mt-1 text-xs text-slate-500">PDF only · up to 10 MB each · {MAX_FILES} files per upload</p>
          </div>

          {files.length > 0 && (
            <ul className="mt-4 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5"
                >
                  <FileText className="h-4 w-4 flex-shrink-0 text-red-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
                    <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  {!uploading && (
                    <button onClick={() => removeFile(index)} className="btn-icon h-7 w-7" aria-label="Remove file">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {uploading && (
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-slate-600">
                <span>{uploadProgress < 99 ? 'Uploading…' : 'Processing and indexing…'}</span>
                <span className="tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadResults.length > 0 && (
            <ul className="mt-5 space-y-2">
              {uploadResults.map((result, index) => {
                const ok = result.type === 'success';
                return (
                  <li
                    key={index}
                    className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${
                      ok ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    {ok ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
                    )}
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-medium ${ok ? 'text-emerald-900' : 'text-red-900'}`}>
                        {result.filename}
                      </p>
                      <p className={`text-xs ${ok ? 'text-emerald-700' : 'text-red-700'}`}>
                        {ok && result.chunksCreated
                          ? `Added to knowledge base · ${result.chunksCreated} sections indexed`
                          : result.message}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button onClick={handleClose} className="btn-secondary" disabled={uploading}>
            {uploadResults.length > 0 && files.length === 0 ? 'Done' : 'Cancel'}
          </button>
          <button onClick={handleUpload} disabled={uploading || files.length === 0} className="btn-primary">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing…
              </>
            ) : (
              `Upload${files.length ? ` ${files.length} file${files.length > 1 ? 's' : ''}` : ''}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFUploader;
