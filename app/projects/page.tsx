import { getAllBlogPosts, getListedPosts } from "@/lib/markdown"
import PostListing from "@/components/PostListing"

// Intro lives in posts/projects.md (edit in /admin). Posts with `section: projects` are listed below it.
// While projects.md has `draft: true` and there are no project posts, production shows "Coming soon".

export default async function ProjectsPage() {
  const page = (await getAllBlogPosts()).find((p) => p.slug === "projects")
  const posts = await getListedPosts("projects")

  return (
    <article className="prose prose-lg prose-gray max-w-none">
      <h1 className="text-3xl font-normal mb-2">Projects</h1>
      <p className="text-muted-foreground mb-10">Things I&apos;m building</p>
      {page && <div dangerouslySetInnerHTML={{ __html: page.content }} className="prose-p:leading-relaxed prose-p:mb-4" />}
      {posts.length > 0 && (
        <>
          <h2>Journey</h2>
          <PostListing posts={posts} />
        </>
      )}
      {!page && posts.length === 0 && <p className="text-muted-foreground">Coming soon.</p>}
    </article>
  )
}
