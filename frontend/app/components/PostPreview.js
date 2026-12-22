'use client';

import React, { useState } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  MessageCircle,
  Heart,
  BarChart2,
  Bookmark,
  Share,
  Globe,
  MoreHorizontal,
  ImageIcon,
} from 'lucide-react';

const AUTHOR = 'Your company';
const HANDLE = '@yourcompany';

function Avatar({ size = 'h-11 w-11' }) {
  return (
    <div
      className={`${size} flex flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white`}
    >
      Y
    </div>
  );
}

function imageSrc(image) {
  return image ? `data:image/png;base64,${image.base64_data}` : null;
}

// Renders **bold** spans without injecting HTML.
function InlineText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={index} className="font-semibold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    )
  );
}

function ExpandableText({ text, limit = 210, className = '' }) {
  const [expanded, setExpanded] = useState(false);
  const truncated = !expanded && text.length > limit;
  return (
    <p className={`whitespace-pre-wrap break-words ${className}`}>
      <InlineText text={truncated ? text.slice(0, limit).trimEnd() : text} />
      {truncated && (
        <>
          …{' '}
          <button onClick={() => setExpanded(true)} className="font-medium text-slate-500 hover:text-brand-600 hover:underline">
            see more
          </button>
        </>
      )}
    </p>
  );
}

function LinkedInPreview({ text, image }) {
  const actions = [
    { icon: ThumbsUp, label: 'Like' },
    { icon: MessageSquare, label: 'Comment' },
    { icon: Repeat2, label: 'Repost' },
    { icon: Send, label: 'Send' },
  ];
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex items-start gap-3 px-4 pt-4">
        <Avatar />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{AUTHOR}</p>
          <p className="text-xs text-slate-500">Company page</p>
          <p className="flex items-center gap-1 text-xs text-slate-500">
            Now · <Globe className="h-3 w-3" />
          </p>
        </div>
        <MoreHorizontal className="h-5 w-5 text-slate-400" />
      </div>
      <ExpandableText text={text} className="px-4 py-3 text-sm leading-relaxed text-slate-800" />
      {image && <img src={imageSrc(image)} alt="" className="w-full border-y border-slate-100" />}
      <div className="mx-4 flex justify-around border-t border-slate-100 py-1">
        {actions.map(({ icon: Icon, label }) => (
          <span key={label} className="flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-slate-500">
            <Icon className="h-4 w-4" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function TwitterPreview({ text, image }) {
  const actions = [MessageCircle, Repeat2, Heart, BarChart2, Share];
  return (
    <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <Avatar size="h-10 w-10" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-bold text-slate-900">{AUTHOR}</span>{' '}
          <span className="text-slate-500">{HANDLE} · now</span>
        </p>
        <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-normal text-slate-900">
          <InlineText text={text} />
        </p>
        {image && <img src={imageSrc(image)} alt="" className="mt-3 w-full rounded-2xl border border-slate-200" />}
        <div className="mt-3 flex max-w-md justify-between text-slate-400">
          {actions.map((Icon, index) => (
            <Icon key={index} className="h-4 w-4" />
          ))}
        </div>
      </div>
    </div>
  );
}

function InstagramPreview({ text, image }) {
  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex items-center gap-3 px-3 py-2.5">
        <Avatar size="h-8 w-8" />
        <p className="flex-1 text-sm font-semibold text-slate-900">yourcompany</p>
        <MoreHorizontal className="h-5 w-5 text-slate-500" />
      </div>
      {image ? (
        <img src={imageSrc(image)} alt="" className="aspect-square w-full object-cover" />
      ) : (
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
          <ImageIcon className="h-8 w-8" />
          <span className="text-xs">Ask Audy to add a visual</span>
        </div>
      )}
      <div className="flex items-center gap-4 px-3 pt-3 text-slate-800">
        <Heart className="h-6 w-6" />
        <MessageCircle className="h-6 w-6" />
        <Send className="h-6 w-6" />
        <Bookmark className="ml-auto h-6 w-6" />
      </div>
      <div className="px-3 pb-4 pt-2 text-sm text-slate-800">
        <span className="font-semibold text-slate-900">yourcompany </span>
        <ExpandableText text={text} limit={125} className="inline" />
      </div>
    </div>
  );
}

// Minimal Markdown: headings, bullet lists, and paragraphs.
function BlogPreview({ text, image }) {
  const blocks = [];
  let list = null;

  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)/);
    if (bullet) {
      if (!list) {
        list = [];
        blocks.push({ type: 'ul', items: list });
      }
      list.push(bullet[1]);
      return;
    }
    list = null;
    if (!line) return;
    const heading = line.match(/^(#{1,3})\s+(.*)/);
    if (heading) blocks.push({ type: `h${heading[1].length}`, text: heading[2] });
    else blocks.push({ type: 'p', text: line });
  });

  const styles = {
    h1: 'text-3xl font-semibold tracking-tight text-slate-900',
    h2: 'mt-4 text-xl font-semibold tracking-tight text-slate-900',
    h3: 'mt-2 text-base font-semibold text-slate-900',
    p: 'text-[15px] leading-7 text-slate-700',
  };

  return (
    <article className="mx-auto max-w-2xl space-y-4 rounded-lg border border-slate-200 bg-white px-6 py-8 sm:px-10">
      {image && <img src={imageSrc(image)} alt="" className="mb-6 w-full rounded-lg" />}
      {blocks.map((block, index) => {
        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700">
              {block.items.map((item, i) => (
                <li key={i}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        const Tag = block.type;
        return (
          <Tag key={index} className={styles[block.type]}>
            <InlineText text={block.text} />
          </Tag>
        );
      })}
    </article>
  );
}

export default function PostPreview({ modality, text, images = [] }) {
  const image = images[0];
  const content = text || '';

  return (
    <div className="bg-slate-50 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-xl">
        {modality === 'twitter' && <TwitterPreview text={content} image={image} />}
        {modality === 'instagram' && <InstagramPreview text={content} image={image} />}
        {modality === 'linkedin' && <LinkedInPreview text={content} image={image} />}
      </div>
      {modality === 'blog' && <BlogPreview text={content} image={image} />}
      <p className="mt-4 text-center text-[11px] text-slate-400">Approximate preview. Final layout depends on the platform.</p>
    </div>
  );
}
