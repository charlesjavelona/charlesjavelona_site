import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { getAllBlogPosts } from '@/lib/markdown';
import { postPath, type Section } from '@/lib/frontmatter';
import PostArticle from '@/components/PostArticle';
import NoteBox from '@/components/NoteBox';
import { alertConfigured } from '@/lib/alert';

// One post page shared by /posts/[slug], /research/[slug] and /projects/[slug].
// A post lives under its own section; other section URLs redirect there.

// posts/research.md and posts/projects.md hold those pages' intros, not posts.
const PAGE_SLUGS = ['research', 'projects'];

async function find(slug: string) {
  return (await getAllBlogPosts()).find((post) => post.slug === slug && !PAGE_SLUGS.includes(post.slug));
}

export async function postMetadata(slug: string): Promise<Metadata> {
  const post = await find(slug);
  if (!post) return {};
  return { title: post.title, robots: post.unlisted ? { index: false, follow: false } : undefined };
}

export default async function PostPage({ slug, section }: { slug: string; section: Section }) {
  if (PAGE_SLUGS.includes(slug)) redirect(`/${slug}`);
  const post = await find(slug);
  if (!post) {
    // A post that was renamed: send old links to its new URL.
    const moved = (await getAllBlogPosts()).find((p) => p.previousUrls.includes(slug));
    if (moved) permanentRedirect(postPath(moved.slug, moved.section));
    notFound(); // drafts and missing posts
  }
  if (post.section !== section) permanentRedirect(postPath(post.slug, post.section));

  return (
    <>
      <PostArticle title={post.title} date={post.date} html={post.content} />
      {/* Only offered once notes can actually reach the owner. */}
      {(await alertConfigured()) && <NoteBox slug={post.slug} />}
    </>
  );
}
