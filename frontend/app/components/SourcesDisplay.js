import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, FileText, Globe, TrendingUp, BookOpen } from 'lucide-react';

// Source extraction functions (moved from sourceExtractor.js)

/**
 * Extract PDF sources from logs
 */
function extractPDFSources(logs) {
  const pdfSources = [];
  const logText = Array.isArray(logs) ? logs.join('\n') : logs;
  
  // Match “Document Title: …” then any lines of content up to “Document URL: …”
  const segmentPattern = 
    /Document Title:\s*(.+?)\s*\nDocument Content:\s*([\s\S]+?)\s*\nDocument URL:\s*([^\s\n]+)/g;
  let match;
  
  while ((match = segmentPattern.exec(logText)) !== null) {
    const [, filename, rawContent, url] = match;
    // collapse newlines in the snippet to a single space
    const content = rawContent.trim().replace(/\s+/g, ' ');
    
    if (!pdfSources.some(src => src.url === url)) {
      pdfSources.push({
        filename: filename.trim(),
        content,
        url: url.trim() !== 'None' ? url.trim() : null
      });
    }
  }
  
  return pdfSources;
}

/**
 * Extract web article sources from logs produced by format_output_for_log("web_search")
 */
function extractWebSources(logs) {
  const webSources = [];
  const logText = Array.isArray(logs) ? logs.join('\n') : logs;
  
  // Match “Web Title: …” then “Web Content: …” then “WebURL: …”
  const resultPattern = 
    /Web Title:\s*(.+?)\s*\nWeb Content:\s*([\s\S]+?)\s*\nWebURL:\s*([^\s\n]+)/g;
  let match;
  
  while ((match = resultPattern.exec(logText)) !== null) {
    const [, title, rawContent, url] = match;
    const content = rawContent.trim().replace(/\s+/g, ' ');
    
    if (!webSources.some(src => src.url === url)) {
      webSources.push({
        title: title.trim(),
        content,
        url: url.trim()
      });
    }
  }
  
  return webSources;
}

/**
 * Extract viral post sources from logs produced by format_output_for_log("search_linkedin_posts")
 */
function extractViralPostSources(logs) {
  const viralSources = [];
  const logText = Array.isArray(logs) ? logs.join('\n') : logs;
  
  // Match “Post Content: …” then “Similarity Score: …”
  const postPattern = 
    /Post Content:\s*(.+?)\s*\nSimilarity Score:\s*([\d.]+)/g;
  let match;
  
  while ((match = postPattern.exec(logText)) !== null) {
    const [, rawContent, similarityScore] = match;
    const content = rawContent.trim().replace(/\s+/g, ' ');
    
    if (!viralSources.some(src => src.content === content)) {
      viralSources.push({
        title: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
        content,
        similarityScore: similarityScore.trim()
      });
    }
  }
  
  return viralSources;
}

/**
 * Extract all sources from logs
 */
function extractSourcesFromLogs(logs) {
  if (!logs || logs.length === 0) {
    return {
      pdfs: [],
      webArticles: [],
      viralPosts: []
    };
  }

  return {
    pdfs: extractPDFSources(logs),
    webArticles: extractWebSources(logs),
    viralPosts: extractViralPostSources(logs)
  };
}

// Main Sources Display Component
function SourceRow({ icon: Icon, tone, title, meta, url }) {
  return (
    <li className="flex items-start gap-3 px-5 py-3">
      <div className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md ${tone}`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs font-medium leading-snug text-slate-800">{title}</p>
        {meta && <p className="mt-0.5 text-[11px] text-slate-500">{meta}</p>}
      </div>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-icon h-7 w-7 flex-shrink-0"
          aria-label="Open source"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </li>
  );
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

const SourcesDisplay = ({ sources, logs }) => {
  const [expanded, setExpanded] = useState(true);

  // If logs are provided, extract sources from them
  const extractedSources = logs ? extractSourcesFromLogs(logs) : sources;

  if (!extractedSources || Object.values(extractedSources).every(arr => arr.length === 0)) {
    return null;
  }

  const totalSources = Object.values(extractedSources).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-slate-50"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <BookOpen className="h-4 w-4 text-slate-400" />
          Sources
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{totalSources}</span>
        </span>
        {expanded ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
      </button>

      {expanded && (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {(extractedSources.pdfs || []).map((pdf, index) => (
            <SourceRow
              key={`pdf-${index}`}
              icon={FileText}
              tone="bg-brand-50 text-brand-600"
              title={pdf.filename}
              meta="Company document"
              url={pdf.url}
            />
          ))}
          {(extractedSources.webArticles || []).map((article, index) => (
            <SourceRow
              key={`web-${index}`}
              icon={Globe}
              tone="bg-emerald-50 text-emerald-600"
              title={article.title.replace(/\.\.\.$/, '')}
              meta={hostnameOf(article.url) || 'Web'}
              url={article.url}
            />
          ))}
          {(extractedSources.viralPosts || []).map((post, index) => (
            <SourceRow
              key={`post-${index}`}
              icon={TrendingUp}
              tone="bg-amber-50 text-amber-600"
              title={post.title}
              meta={
                post.similarityScore
                  ? `High-performing example · ${Math.round(post.similarityScore * 100)}% match`
                  : 'High-performing example'
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default SourcesDisplay;
