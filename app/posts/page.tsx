import { getListedPosts } from '@/lib/markdown';
import PostListing from '@/components/PostListing';

export default async function BlogIndex() {
  const posts = await getListedPosts(null);

  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Writing</h1>
      <p className="text-muted-foreground mb-10">Thoughts and writings</p>
      <PostListing posts={posts} />
    </>
  );
}
