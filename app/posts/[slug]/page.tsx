import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllBlogPosts } from '@/lib/markdown';
import PostArticle from '@/components/PostArticle';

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
  const post = await findPost(params);
  if (!post) notFound(); // drafts and missing posts

  return <PostArticle title={post.title} date={post.date} html={post.content} />;
}
