import { getAllBlogPosts } from "@/lib/markdown"

// Content lives in posts/projects.md so it can be edited in /admin.
// While that file has `draft: true`, production shows "Coming soon".

export default async function ProjectsPage() {
  const page = (await getAllBlogPosts()).find((p) => p.slug === "projects")

  return (
    <article className="prose prose-lg prose-gray max-w-none">
      <h1 className="text-3xl font-normal mb-2">Projects</h1>
      <p className="text-muted-foreground mb-10">Things I&apos;m building</p>
      {page ? (
        <div dangerouslySetInnerHTML={{ __html: page.content }} className="prose-p:leading-relaxed prose-p:mb-4" />
      ) : (
        <p className="text-muted-foreground">Coming soon.</p>
      )}
    </article>
  )
}
