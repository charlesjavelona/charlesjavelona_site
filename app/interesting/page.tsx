type Item = {
  title: string
  detail?: string
  url?: string
}

const items: Item[] = [
  {
    title: "Helped organize the first AI vs. human-controlled robot fight.",
    detail: "The AI robot got demolished by the one driven with a remote.",
    url: "https://www.linkedin.com/posts/charlesjavelona_were-told-ai-robots-are-superior-to-human-controlled-ugcPost-7360702976736342016-fcNK/",
  },
  {
    title: "Won a humanoid robotics competition with my team ($4K).",
    detail: "Built an end-to-end pipeline for a Unitree G1 to play soccer: pick up the ball, dodge people, throw it.",
    url: "/projects#g1-soccer",
  },
  {
    title: "Won a trip to Vegas to pitch Microsoft's head of AI.",
    detail: "Built an AI assistant that ordered beer through Uber Eats, live, during the pitch.",
    url: "/projects#beer-agent",
  },
  {
    title: "Won an AMD-sponsored hackathon.",
    url: "/projects#amd-spot-finder",
    detail: "Built a tool that finds cheap spot instances across AMD GPU cloud providers.",
  },
  {
    title: "Won $10K at U of T and $5K at Sheridan pitch competitions.",
  },
  {
    title: "30+ basketball medals, which I stopped counting at some point.",
  },
]

export default function InterestingPage() {
  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Interesting things</h1>
      <p className="text-muted-foreground mb-10">Things I&apos;ve won, built, and helped make happen</p>

      <ul className="flex flex-col gap-6">
        {items.map((item) => (
          <li key={item.title}>
            <p className="font-semibold">
              {item.url ? (
                <a href={item.url} {...(item.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="underline underline-offset-4 decoration-muted-foreground/40 hover:decoration-foreground transition-colors">
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </p>
            {item.detail && <p className="text-muted-foreground">{item.detail}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}
