import type { Metadata } from 'next';
import PostPage, { postMetadata } from '@/components/PostPage';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return postMetadata((await params).slug);
}

export default async function Page({ params }: Props) {
  return <PostPage slug={(await params).slug} section={'projects'} />;
}
