import Link from 'next/link';
import { listPosts } from '@/lib/postStore';
import { logout } from './actions';

export default async function AdminHome() {
  const slugs = (await listPosts()).sort();

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-normal">Editor</h1>
        <div className="flex gap-3 text-sm">
          <Link href="/admin/edit/new" className="border border-border rounded px-3 py-1.5 hover:bg-muted">
            New post
          </Link>
          <form action={logout}>
            <button className="text-muted-foreground hover:text-foreground px-2 py-1.5">Sign out</button>
          </form>
        </div>
      </div>
      <ul className="space-y-2">
        {slugs.map((slug) => (
          <li key={slug}>
            <Link href={`/admin/edit/${slug}`} className="hover:underline">
              {slug}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
