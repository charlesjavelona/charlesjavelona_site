import { notFound } from 'next/navigation';
import { readPost } from '@/lib/postStore';
import Editor from './Editor';

// Gives the writing assistant time to answer.
export const maxDuration = 60; // the Vercel Hobby plan maximum

const NEW_TEMPLATE = (date: string) => `---
title:
date: ${date}
draft: true
---

`;

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (slug === 'new') {
    const today = new Date().toISOString().split('T')[0];
    return <Editor initialSlug="" initialRaw={NEW_TEMPLATE(today)} initialSha={null} isNew />;
  }

  const post = await readPost(slug);
  if (!post) notFound();
  // Keyed so moving to a new URL loads that file fresh.
  return <Editor key={post.slug} initialSlug={post.slug} initialRaw={post.raw} initialSha={post.sha} isNew={false} />;
}
