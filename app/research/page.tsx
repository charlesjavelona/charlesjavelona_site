import Link from "next/link"

// Not linked from the sidebar yet: add it once Oak Lab Explained Part 1 is written.

const oakLabParts = [
  { slug: "oak-lab-explained-1-idbd", title: "IDBD", year: 1992 },
  { slug: "oak-lab-explained-2-step-size", title: "Step-size optimization", year: 2024 },
  { slug: "oak-lab-explained-3-swifttd", title: "SwiftTD", year: 2024 },
  { slug: "oak-lab-explained-4-swift-sarsa", title: "Swift-Sarsa", year: 2025 },
  { slug: "oak-lab-explained-5-networkidbd", title: "NetworkIDBD", year: 2026 },
]

export default function ResearchPage() {
  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Research</h1>
      <p className="text-muted-foreground mb-10">Learning ideas by rebuilding them</p>

      <section className="mb-12">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Paper reproductions</h2>

        <div>
          <h3 className="text-xl font-semibold">
            <Link href="/posts/oak-lab-explained" className="underline underline-offset-4 decoration-muted-foreground/40 hover:decoration-foreground transition-colors">
              Oak Lab Explained
            </Link>
          </h3>
          <p className="mt-1">
            Five papers on continual learning, rebuilt from scratch as small interactive games you can play with.
          </p>
          <ol className="mt-3 flex flex-col gap-1 list-decimal list-inside text-muted-foreground">
            {oakLabParts.map((part) => (
              <li key={part.slug}>
                <Link href={`/posts/${part.slug}`} className="hover:text-foreground transition-colors">
                  {part.title} ({part.year})
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Original research</h2>
        <p className="text-muted-foreground">In progress.</p>
      </section>
    </>
  )
}
