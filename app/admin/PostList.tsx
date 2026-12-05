'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { PostSummary } from '@/lib/postStore';

type Filter = 'all' | 'live' | 'unlisted' | 'draft';

const state = (p: PostSummary) => (p.draft ? 'draft' : p.unlisted ? 'unlisted' : 'live');
type Sort = 'saved' | 'date' | 'title';

function ago(iso: string | null): string {
  if (!iso) return '—';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function PostList({ posts }: { posts: PostSummary[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('saved');
  const [q, setQ] = useState('');

  const counts = {
    all: posts.length,
    live: posts.filter((p) => state(p) === 'live').length,
    unlisted: posts.filter((p) => state(p) === 'unlisted').length,
    draft: posts.filter((p) => state(p) === 'draft').length,
  };

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return posts
      .filter((p) => filter === 'all' || state(p) === filter)
      .filter((p) => !needle || p.title.toLowerCase().includes(needle) || p.slug.includes(needle))
      .sort((a, b) => {
        if (sort === 'title') return a.title.localeCompare(b.title);
        if (sort === 'date') return b.date.localeCompare(a.date);
        return (b.savedAt ?? '').localeCompare(a.savedAt ?? '');
      });
  }, [posts, filter, sort, q]);

  const tab = (f: Filter, label: string) => (
    <button
      onClick={() => setFilter(f)}
      className={`px-3 py-1 rounded ${filter === f ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
    >
      {label} <span className="opacity-60">{counts[f]}</span>
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-4 text-sm">
        <div className="flex border border-border rounded p-0.5">
          {tab('all', 'All')}
          {tab('live', 'Live')}
          {tab('unlisted', 'Unlisted')}
          {tab('draft', 'Drafts')}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search titles"
          className="border border-border rounded px-2 py-1 bg-transparent flex-1 min-w-[10rem]"
        />
        <label className="flex items-center gap-2 text-muted-foreground">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="border border-border rounded px-2 py-1 bg-background text-foreground"
          >
            <option value="saved">Last saved</option>
            <option value="date">Post date</option>
            <option value="title">Title</option>
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8">No posts match.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/admin/edit/${p.slug}`}
                className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 px-1 hover:bg-muted"
              >
                <span
                  className={`text-xs rounded px-1.5 py-0.5 shrink-0 ${
                    {
                      live: 'bg-green-100 text-green-900',
                      unlisted: 'bg-sky-100 text-sky-900',
                      draft: 'bg-amber-100 text-amber-900',
                    }[state(p)]
                  }`}
                  title={p.unlisted && !p.draft ? 'Live at its link, hidden from the Writing list' : undefined}
                >
                  {{ live: 'Live', unlisted: 'Unlisted', draft: 'Draft' }[state(p)]}
                </span>
                <span className="flex-1 min-w-[12rem]">{p.title}</span>
                <span className="text-xs text-muted-foreground w-24">{p.date}</span>
                <span
                  className="text-xs text-muted-foreground w-28 text-right"
                  title={p.savedAt ? new Date(p.savedAt).toLocaleString() : undefined}
                >
                  saved {ago(p.savedAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
