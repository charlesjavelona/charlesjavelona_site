type Investment = {
  name: string
  url?: string
  description?: string
  round: string
  investors: string[]
  article?: { title: string; source: string; url: string }
}

const investments: Investment[] = [
  {
    name: "LarpGPT",
    url: "https://larpgpt.com",
    description: "AI-powered social game where players battle by showing off what they own",
    round: "Pre-seed",
    investors: ["Parable VC", "Afore Capital", "Velocity Waterloo Fund"],
    article: {
      title: "Meet the teen founders turning wealth mogging into a fast-growing startup",
      source: "BetaKit",
      url: "https://betakit.com/meet-the-teen-founders-turning-wealth-mogging-into-a-fast-growing-startup/",
    },
  },
  {
    name: "FlashDrive",
    url: "https://flashdrive.ai",
    description: "Shared cloud drive for teams and their AI agents (formerly Polygres)",
    round: "Seed",
    investors: ["Y Combinator", "Founders Inc"],
    article: {
      title: "FlashDrive: A shared drive for your team and all your AI agents",
      source: "Y Combinator",
      url: "https://www.ycombinator.com/launches/XiG-flashdrive-a-shared-drive-for-your-team-and-all-your-ai-agents",
    },
  },
  {
    name: "GRU Space",
    url: "https://www.gru.space",
    description: "Building the first hotel on the Moon, using lunar soil as building material",
    round: "Pre-seed",
    investors: ["Y Combinator", "Planet Ventures", "Tekedia Capital"],
    article: {
      title: "First Moon Hotel Planned by Nvidia and Y Combinator–Backed Startup GRU",
      source: "YourStory",
      url: "https://yourstory.com/2026/01/nvidia-y-combinator-gru-space-moon-hotel-2032",
    },
  },
  {
    name: "Currie Labs",
    round: "Pre-seed",
    investors: ["Andreessen Horowitz (a16z)", "Lux Capital", "General Catalyst"],
  },
]

export default function InvestmentsPage() {
  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Investments</h1>
      <p className="text-muted-foreground mb-10">Companies I&apos;ve invested in</p>

      <ul className="space-y-10">
        {investments.map((company) => (
          <li key={company.name}>
            {company.url ? (
              <a
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg hover:underline"
              >
                {company.name}
              </a>
            ) : (
              <span className="text-lg">{company.name}</span>
            )}
            {company.description && (
              <p className="text-muted-foreground mt-1">{company.description}</p>
            )}

            <h2 className="text-xs uppercase tracking-widest text-muted-foreground mt-4 mb-1">
              Round
            </h2>
            <p>{company.round}</p>

            <h2 className="text-xs uppercase tracking-widest text-muted-foreground mt-4 mb-1">
              Co-investors
            </h2>
            <p>{company.investors.join(", ")}</p>

            {company.article && (
              <>
                <h2 className="text-xs uppercase tracking-widest text-muted-foreground mt-4 mb-1">
                  Read
                </h2>
                <a
                  href={company.article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {company.article.title}
                </a>
                <span className="text-muted-foreground"> · {company.article.source}</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
