import Link from 'next/link';
import { listPostSummaries, listPosts, type PostSummary } from '@/lib/postStore';
import type { Section } from '@/lib/frontmatter';
import { logout } from './actions';
import { NOTES_REPO } from '@/lib/alert';
import PostList from './PostList';

// The editor's post list for one section: /admin (Writing), /admin/research, /admin/projects.

const TABS: { section: Section; label: string; href: string }[] = [
  { section: null, label: 'Writing', href: '/admin' },
  { section: 'research', label: 'Research', href: '/admin/research' },
  { section: 'projects', label: 'Projects', href: '/admin/projects' },
];

// posts/research.md and posts/projects.md are those pages' intros, edited from their tabs.
const PAGE_SLUGS = ['research', 'projects'];

export default async function AdminHome({ section }: { section: Section }) {
  let posts: PostSummary[];
  try {
    posts = await listPostSummaries();
  } catch (e) {
    // Fall back to bare names rather than a broken page.
    console.error('[admin] post summaries failed', e);
    posts = (await listPosts()).map((slug) => ({ slug, title: slug, date: '', draft: false, unlisted: false, section: null, savedAt: null }));
  }
  const shown = posts.filter((p) => p.section === section && !PAGE_SLUGS.includes(p.slug));

  return (
    <div className="font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-normal">Editor</h1>
          <nav className="flex border border-border rounded p-0.5 text-sm">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={`px-3 py-1 rounded ${t.section === section ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex gap-3 text-sm">
          <a
            href={`https://github.com/${NOTES_REPO}/issues`}
            target="_blank"
            rel="noreferrer"
            className="border border-border rounded px-3 py-1.5 hover:bg-muted"
            title="Reader notes and sign-in alerts (private GitHub repo)"
          >
            Notes ↗
          </a>
          <Link href="/admin/guide" className="border border-border rounded px-3 py-1.5 hover:bg-muted">
            Thinking guide
          </Link>
          {section && (
            <Link href={`/admin/edit/${section}`} className="border border-border rounded px-3 py-1.5 hover:bg-muted">
              Edit page intro
            </Link>
          )}
          <Link
            href={section ? `/admin/edit/new?section=${section}` : '/admin/edit/new'}
            className="rounded px-3 py-1.5 bg-foreground text-background"
          >
            New {section === 'research' ? 'research post' : section === 'projects' ? 'project post' : 'post'}
          </Link>
          <form action={logout}>
            <button className="text-muted-foreground hover:text-foreground px-2 py-1.5">Sign out</button>
          </form>
        </div>
      </div>
      <PostList posts={shown} />
    </div>
  );
}
