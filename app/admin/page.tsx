import Link from 'next/link';
import { listPostSummaries, listPosts, type PostSummary } from '@/lib/postStore';
import { logout } from './actions';
import { NOTES_REPO } from '@/lib/alert';
import PostList from './PostList';

export default async function AdminHome() {
  let posts: PostSummary[];
  try {
    posts = await listPostSummaries();
  } catch (e) {
    // Fall back to bare names rather than a broken page.
    console.error('[admin] post summaries failed', e);
    posts = (await listPosts()).map((slug) => ({ slug, title: slug, date: '', draft: false, unlisted: false, savedAt: null }));
  }

  return (
    <div className="font-sans">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-normal">Editor</h1>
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
          <Link href="/admin/edit/research" className="border border-border rounded px-3 py-1.5 hover:bg-muted">
            Research page
          </Link>
          <Link href="/admin/edit/projects" className="border border-border rounded px-3 py-1.5 hover:bg-muted">
            Projects page
          </Link>
          <Link href="/admin/edit/new" className="rounded px-3 py-1.5 bg-foreground text-background">
            New post
          </Link>
          <form action={logout}>
            <button className="text-muted-foreground hover:text-foreground px-2 py-1.5">Sign out</button>
          </form>
        </div>
      </div>
      <PostList posts={posts} />
    </div>
  );
}
