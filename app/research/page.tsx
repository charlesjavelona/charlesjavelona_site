import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getAllBlogPosts } from "@/lib/markdown"

// Content lives in posts/research.md so it can be edited in /admin.
// Not linked from the sidebar yet: add it once Oak Lab Explained Part 1 is written.

export const metadata: Metadata = { title: "Research", robots: { index: false, follow: false } }

export default async function ResearchPage() {
  const page = (await getAllBlogPosts()).find((p) => p.slug === "research")
  if (!page) notFound()

  return (
    <article className="prose prose-lg prose-gray max-w-none">
      <h1 className="text-3xl font-normal mb-2">Research</h1>
      <p className="text-muted-foreground mb-10">Learning ideas by rebuilding them</p>
      <div dangerouslySetInnerHTML={{ __html: page.content }} className="prose-p:leading-relaxed prose-p:mb-4" />
    </article>
  )
}
