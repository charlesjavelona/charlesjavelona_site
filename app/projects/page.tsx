type Project = {
  id: string
  name: string
  description: string
  context: string
  year?: number
  link?: { label: string; url: string }
}

const projects: Project[] = [
  {
    id: "g1-soccer",
    name: "Humanoid soccer",
    description: "End-to-end pipeline for a Unitree G1 humanoid to play soccer: pick up the ball, dodge people, throw it.",
    context: "Won a humanoid robotics competition with my team ($4K)",
    year: 2026,
    link: { label: "Demo on X", url: "https://x.com/aryanmangal769/status/2078922785611796627" },
  },
  {
    id: "beer-agent",
    name: "AI food-ordering assistant",
    description: "An AI assistant that orders food for you. It ordered beer through Uber Eats, live, during our pitch.",
    context: "Won a trip to Vegas to pitch Microsoft's head of AI",
    year: 2025,
    link: {
      label: "Post on LinkedIn",
      url: "https://www.linkedin.com/posts/charlesjavelona_thrilled-to-share-that-our-team-won-a-ugcPost-7292308419447865346-bR2b/",
    },
  },
  {
    id: "amd-spot-finder",
    name: "AMD spot-instance finder",
    description: "A tool that finds cheap spot instances across AMD GPU cloud providers.",
    context: "Won an AMD-sponsored hackathon",
  },
]

export default function ProjectsPage() {
  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Projects</h1>
      <p className="text-muted-foreground mb-10">Things I&apos;ve built</p>

      <ul className="flex flex-col gap-10">
        {projects.map((p) => (
          <li key={p.id} id={p.id} className="scroll-mt-24">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-semibold">{p.name}</h2>
              {p.year && <span className="text-sm text-muted-foreground">{p.year}</span>}
            </div>
            <p className="mt-1">{p.description}</p>
            <p className="mt-1 text-sm text-muted-foreground">{p.context}</p>
            {p.link && (
              <a
                href={p.link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm underline underline-offset-4 decoration-muted-foreground/40 hover:decoration-foreground transition-colors"
              >
                {p.link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
