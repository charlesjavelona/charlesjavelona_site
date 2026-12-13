import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getAllBlogPosts, getListedPosts } from "@/lib/markdown"
import PostListing from "@/components/PostListing"

// Intro lives in posts/research.md (edit in /admin). Posts with `section: research` are listed below it.
// Not linked from the sidebar yet: add it once Oak Lab Explained Part 1 is written.

export const metadata: Metadata = { title: "Research", robots: { index: false, follow: false } }

export default async function ResearchPage() {
  const page = (await getAllBlogPosts()).find((p) => p.slug === "research")
  if (!page) notFound()
  const posts = await getListedPosts("research")

  return (
    <article className="prose prose-lg prose-gray max-w-none">
      <h1 className="text-3xl font-normal mb-2">Research</h1>
      <p className="text-muted-foreground mb-10">Learning ideas by rebuilding them</p>
      <div dangerouslySetInnerHTML={{ __html: page.content }} className="prose-p:leading-relaxed prose-p:mb-4" />
      {posts.length > 0 && (
        <>
          <h2>Research posts</h2>
          <PostListing posts={posts} />
        </>
      )}
    </article>
  )
}
