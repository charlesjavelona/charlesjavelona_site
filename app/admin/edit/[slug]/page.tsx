import { notFound } from 'next/navigation';
import { readPost } from '@/lib/postStore';
import Editor from './Editor';
import { SECTIONS } from '@/lib/frontmatter';
import { PROJECT_TEMPLATE, RESEARCH_TEMPLATE } from '@/lib/templates';

// Gives the writing assistant time to answer.
export const maxDuration = 60; // the Vercel Hobby plan maximum

const NEW_TEMPLATE = (date: string, section: string | null) => `---
title:
date: ${date}
draft: true${section ? `\nsection: ${section}` : ''}
---

${section === 'research' ? RESEARCH_TEMPLATE : section === 'projects' ? PROJECT_TEMPLATE : ''}`;

export default async function EditPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { slug } = await params;

  if (slug === 'new') {
    const today = new Date().toISOString().split('T')[0];
    const { section } = await searchParams;
    const valid = (SECTIONS as readonly string[]).includes(section ?? '') ? section! : null;
    return <Editor initialSlug="" initialRaw={NEW_TEMPLATE(today, valid)} initialSha={null} isNew />;
  }

  const post = await readPost(slug);
  if (!post) notFound();
  // Keyed so moving to a new URL loads that file fresh.
  return <Editor key={post.slug} initialSlug={post.slug} initialRaw={post.raw} initialSha={post.sha} isNew={false} />;
}
