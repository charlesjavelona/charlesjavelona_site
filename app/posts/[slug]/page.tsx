import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { getAllBlogPosts } from '@/lib/markdown';
import PostArticle from '@/components/PostArticle';
import NoteBox from '@/components/NoteBox';
import { alertConfigured } from '@/lib/alert';

async function findPost(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return (await getAllBlogPosts()).find((post) => post.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await findPost(params);
  if (!post) return {};
  return { title: post.title, robots: post.unlisted ? { index: false, follow: false } : undefined };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  // posts/research.md is the Research page's content, not a post.
  if ((await params).slug === 'research') redirect('/research');
  const post = await findPost(params);
  if (!post) {
    // A post that moved: send old links to its new URL.
    const { slug } = await params;
    const moved = (await getAllBlogPosts()).find((p) => p.previousUrls.includes(slug));
    if (moved) permanentRedirect(`/posts/${moved.slug}`);
    notFound(); // drafts and missing posts
  }

  return (
    <>
      <PostArticle title={post.title} date={post.date} html={post.content} />
      {/* Only offered once notes can actually reach the owner. */}
      {(await alertConfigured()) && <NoteBox slug={post.slug} />}
    </>
  );
}
