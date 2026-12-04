import { getAllBlogPosts } from '@/lib/markdown';
import PostArticle from '@/components/PostArticle';

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const posts = await getAllBlogPosts();
  const { slug } = await params;
  const post = posts.find(post => post.slug === slug);

  return <PostArticle title={post?.title ?? ''} date={post?.date ?? ''} html={post?.content || ''} />;
}
