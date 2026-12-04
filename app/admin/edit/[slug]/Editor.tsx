'use client';

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import PostArticle from '@/components/PostArticle';
import { type Fields, getField, joinPost, setField, splitPost } from '@/lib/frontmatter';
import { savePost } from '../../actions';

type Props = {
  initialSlug: string;
  initialRaw: string;
  initialSha: string | null;
  isNew: boolean;
};

type View = 'write' | 'split' | 'preview';

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function Editor({ initialSlug, initialRaw, initialSha, isNew }: Props) {
  const router = useRouter();
  const backupKey = `admin-draft:${initialSlug || 'new'}`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const initial = useMemo(() => splitPost(initialRaw), [initialRaw]);
  const [fields, setFields] = useState<Fields>(initial.fields);
  const [body, setBody] = useState(initial.body);
  const raw = joinPost(fields, body);
  const [saved, setSaved] = useState(() => joinPost(initial.fields, initial.body));
  const [sha, setSha] = useState(initialSha);
  const [slug, setSlug] = useState(initialSlug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [view, setView] = useState<View>('split');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restorable, setRestorable] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = raw !== saved;
  const title = getField(fields, 'title') ?? '';
  const date = getField(fields, 'date') ?? '';
  const tag = getField(fields, 'tag') ?? '';
  const draft = getField(fields, 'draft') === 'true';

  const updateField = (key: string, value: string | null) => setFields((f) => setField(f, key, value));

  // Small screens have no room for side-by-side.
  useEffect(() => {
    if (window.innerWidth < 900) setView('write');
  }, []);

  // Offer to restore unsaved text from a previous session.
  useEffect(() => {
    const backup = localStorage.getItem(backupKey);
    if (backup && backup !== initialRaw && backup !== saved) setRestorable(backup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backupKey, initialRaw]);

  // Keep a local backup of unsaved work.
  useEffect(() => {
    if (dirty) localStorage.setItem(backupKey, raw);
  }, [dirty, raw, backupKey]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // For new posts, suggest a slug from the title until the slug is edited by hand.
  useEffect(() => {
    if (!slugTouched && title) setSlug(slugify(title));
  }, [title, slugTouched]);

  const save = useCallback(() => {
    if (pending || !slug) return;
    setError(null);
    setStatus('Saving…');
    const content = raw;
    startTransition(async () => {
      const res = await savePost({ slug, raw: content, sha, isNew });
      if (!res.ok) {
        setStatus(null);
        setError(res.error);
        return;
      }
      setSha(res.sha);
      setSaved(content);
      localStorage.removeItem(backupKey);
      setStatus(`Saved ${new Date().toLocaleTimeString()} · on the site in about a minute`);
      if (isNew) router.replace(`/admin/edit/${slug}`);
    });
  }, [pending, raw, slug, sha, isNew, backupKey, router]);

  // Markdown formatting that keeps the browser's undo history.
  const insert = useCallback((before: string, after = '', placeholder = '') => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const text = before + selected + after;
    if (!document.execCommand('insertText', false, text)) {
      setBody(value.slice(0, s) + text + value.slice(e));
    }
    requestAnimationFrame(() => ta.setSelectionRange(s + before.length, s + before.length + selected.length));
  }, []);

  const prefixLines = useCallback((prefix: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    ta.setSelectionRange(lineStart, e);
    const lines = value.slice(lineStart, e).split('\n');
    const text = lines.map((l) => prefix + l).join('\n');
    if (!document.execCommand('insertText', false, text)) {
      setBody(value.slice(0, lineStart) + text + value.slice(e));
    }
  }, []);

  const tools: { label: string; title: string; run: () => void }[] = [
    { label: 'H2', title: 'Heading', run: () => prefixLines('## ') },
    { label: 'H3', title: 'Subheading', run: () => prefixLines('### ') },
    { label: 'B', title: 'Bold (⌘B)', run: () => insert('**', '**', 'bold text') },
    { label: 'I', title: 'Italic (⌘I)', run: () => insert('*', '*', 'italic text') },
    { label: 'Link', title: 'Link (⌘K)', run: () => insert('[', '](https://)', 'link text') },
    { label: '“ ”', title: 'Quote', run: () => prefixLines('> ') },
    { label: '•', title: 'Bulleted list', run: () => prefixLines('- ') },
    { label: '1.', title: 'Numbered list', run: () => prefixLines('1. ') },
    { label: '</>', title: 'Code', run: () => insert('`', '`', 'code') },
    { label: 'Img', title: 'Image', run: () => insert('![', '](https://)', 'description') },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === 's') {
        e.preventDefault();
        save();
      } else if (document.activeElement === textareaRef.current && ['b', 'i', 'k'].includes(k)) {
        e.preventDefault();
        if (k === 'b') insert('**', '**', 'bold text');
        if (k === 'i') insert('*', '*', 'italic text');
        if (k === 'k') insert('[', '](https://)', 'link text');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save, insert]);

  // Rendering trails typing slightly so long posts stay smooth.
  const deferredBody = useDeferredValue(body);
  const previewHtml = useMemo(
    () => (view === 'write' ? '' : (marked.parse(deferredBody) as string)),
    [view, deferredBody],
  );

  // Keep the preview roughly in step with the text while scrolling.
  const syncScroll = () => {
    const ta = textareaRef.current;
    const pv = previewRef.current;
    if (!ta || !pv || view !== 'split') return;
    const ratio = ta.scrollTop / Math.max(1, ta.scrollHeight - ta.clientHeight);
    pv.scrollTop = ratio * (pv.scrollHeight - pv.clientHeight);
  };

  const words = body.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 230));
  const canViewLive = !isNew && !dirty && !draft;

  const tab = (v: View, label: string) => (
    <button
      onClick={() => setView(v)}
      className={`px-3 py-1 rounded ${view === v ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Top bar */}
      <header className="font-sans text-sm border-b border-border px-4 py-2 flex flex-wrap items-center gap-3">
        <Link href="/admin" className="text-muted-foreground hover:text-foreground">
          ← Posts
        </Link>
        <span className="text-muted-foreground">/</span>
        {isNew ? (
          <input
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="post-url-name"
            className="border border-border rounded px-2 py-1 bg-transparent font-mono text-xs w-56"
          />
        ) : (
          <span className="font-mono text-xs">{slug}</span>
        )}
        <div className="flex border border-border rounded p-0.5 text-xs">
          {tab('write', 'Write')}
          {tab('split', 'Side by side')}
          {tab('preview', 'Final')}
        </div>
        <div className="ml-auto flex items-center gap-3">
          {canViewLive && (
            <a
              href={`/posts/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              View on site ↗
            </a>
          )}
          <button
            onClick={save}
            disabled={pending || (!dirty && !isNew) || !slug}
            className="rounded px-4 py-1.5 bg-foreground text-background disabled:opacity-40"
          >
            {pending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </header>

      {/* Post details */}
      <div className="font-sans text-sm border-b border-border px-4 py-2 flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2 flex-1 min-w-[16rem]">
          <span className="text-muted-foreground">Title</span>
          <input
            value={title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Post title"
            className="flex-1 bg-transparent border-b border-transparent focus:border-border outline-none py-1 text-base"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => updateField('date', e.target.value || null)}
            className="bg-transparent outline-none"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-muted-foreground">Tag</span>
          <input
            value={tag}
            onChange={(e) => updateField('tag', e.target.value || null)}
            placeholder="none"
            className="w-28 bg-transparent border-b border-transparent focus:border-border outline-none py-1"
          />
        </label>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={draft}
            onChange={(e) => updateField('draft', e.target.checked ? 'true' : null)}
          />
          <span>Draft (hidden from site)</span>
        </label>
      </div>

      {restorable && (
        <div className="font-sans text-sm border-b border-border px-4 py-2 flex gap-3 items-center bg-muted">
          <span>You have unsaved text from an earlier session.</span>
          <button
            className="underline"
            onClick={() => {
              const r = splitPost(restorable);
              setFields(r.fields);
              setBody(r.body);
              setRestorable(null);
            }}
          >
            Restore it
          </button>
          <button
            className="text-muted-foreground underline"
            onClick={() => {
              localStorage.removeItem(backupKey);
              setRestorable(null);
            }}
          >
            Discard
          </button>
        </div>
      )}

      {/* Writing and preview */}
      <div className="flex-1 flex min-h-0">
        {view !== 'preview' && (
          <div className={`flex flex-col min-h-0 ${view === 'split' ? 'w-1/2 border-r border-border' : 'w-full'}`}>
            <div className="font-sans flex flex-wrap gap-1 px-3 py-1.5 border-b border-border text-xs">
              {tools.map((t) => (
                <button
                  key={t.label}
                  title={t.title}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={t.run}
                  className="px-2 py-1 rounded hover:bg-muted min-w-[2rem]"
                >
                  {t.label}
                </button>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onScroll={syncScroll}
              spellCheck
              autoFocus
              placeholder="Start writing… (Markdown)"
              className={`flex-1 w-full resize-none bg-transparent font-mono text-sm leading-relaxed outline-none p-6 ${
                view === 'write' ? 'max-w-3xl mx-auto' : ''
              }`}
            />
          </div>
        )}
        {view !== 'write' && (
          <div ref={previewRef} className={`overflow-y-auto min-h-0 ${view === 'split' ? 'w-1/2' : 'w-full'}`}>
            {/* Same width and layout as a post on the site */}
            <div className="max-w-[720px] mx-auto px-6 py-12">
              <PostArticle title={title || slug || 'Untitled'} date={date} html={previewHtml} />
            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <footer className="font-sans text-xs text-muted-foreground border-t border-border px-4 py-1.5 flex flex-wrap gap-4">
        <span>
          {words} words · {minutes} min read
        </span>
        <span>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
        {status && <span>{status}</span>}
        {error && <span className="text-red-600">{error}</span>}
        <span className="ml-auto">⌘S save · ⌘B bold · ⌘I italic · ⌘K link</span>
      </footer>
    </div>
  );
}
