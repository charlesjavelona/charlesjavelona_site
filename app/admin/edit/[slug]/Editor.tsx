'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import { savePost } from '../../actions';

type Props = {
  initialSlug: string;
  initialRaw: string;
  initialSha: string | null;
  isNew: boolean;
};

const FRONTMATTER_RE = /^---\s*\n([\s\S]*?)\n---\s*\n?/;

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

  const [slug, setSlug] = useState(initialSlug);
  const [raw, setRaw] = useState(initialRaw);
  const [saved, setSaved] = useState(initialRaw);
  const [sha, setSha] = useState(initialSha);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restorable, setRestorable] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = raw !== saved;

  // Offer to restore unsaved text from a previous session.
  useEffect(() => {
    const backup = localStorage.getItem(backupKey);
    if (backup && backup !== initialRaw) setRestorable(backup);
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
  const [slugTouched, setSlugTouched] = useState(!isNew);
  useEffect(() => {
    if (slugTouched) return;
    const title = raw.match(FRONTMATTER_RE)?.[1].match(/^title:\s*"?(.*?)"?\s*$/m)?.[1];
    if (title && title !== 'Untitled') setSlug(slugify(title));
  }, [raw, slugTouched]);

  const save = useCallback(() => {
    if (pending) return;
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
      setStatus(`Saved ${new Date().toLocaleTimeString()} · live in about a minute`);
      if (isNew) router.replace(`/admin/edit/${slug}`);
    });
  }, [pending, raw, slug, sha, isNew, backupKey, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const previewHtml = useMemo(
    () => (view === 'preview' ? (marked.parse(raw.replace(FRONTMATTER_RE, '')) as string) : ''),
    [view, raw],
  );

  const words = raw.replace(FRONTMATTER_RE, '').split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link href="/admin" className="text-muted-foreground hover:text-foreground">
          ← All posts
        </Link>
        <span className="text-muted-foreground">/</span>
        {isNew ? (
          <input
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="post-slug"
            className="border border-border rounded px-2 py-1 bg-transparent font-mono text-xs w-64"
          />
        ) : (
          <span className="font-mono text-xs">{slug}</span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setView(view === 'write' ? 'preview' : 'write')}
            className="border border-border rounded px-3 py-1 hover:bg-muted"
          >
            {view === 'write' ? 'Preview' : 'Write'}
          </button>
          <button
            onClick={save}
            disabled={pending || (!dirty && !isNew) || !slug}
            className="border border-foreground rounded px-3 py-1 bg-foreground text-background disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </div>

      {restorable && (
        <div className="text-sm border border-border rounded px-3 py-2 flex gap-3 items-center">
          <span>You have unsaved text from an earlier session.</span>
          <button
            className="underline"
            onClick={() => {
              setRaw(restorable);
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

      {view === 'write' ? (
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          spellCheck
          autoFocus
          className="w-full min-h-[70vh] border border-border rounded p-4 bg-transparent font-mono text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-ring"
        />
      ) : (
        <article
          className="prose prose-lg prose-gray max-w-none min-h-[70vh] border border-border rounded p-6 font-serif"
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />
      )}

      <div className="flex gap-4 text-xs text-muted-foreground">
        <span>{words} words</span>
        <span>{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
        {status && <span>{status}</span>}
        {error && <span className="text-red-600">{error}</span>}
        <span className="ml-auto">⌘S to save · set <code>draft: true</code> to hide from the site</span>
      </div>
    </div>
  );
}
