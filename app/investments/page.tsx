type Investment = {
  name: string
  url?: string
  description?: string
  sector?: string
  round: string
  year?: number
  raised?: string
  investors: string[]
  article?: { title: string; source: string; url: string }
}

const investments: Investment[] = [
  {
    name: "LarpGPT",
    sector: "Consumer",
    url: "https://larpgpt.com",
    description: "AI-powered social game where players battle by showing off what they own",
    round: "Pre-seed",
    year: 2026,
    raised: "$1M",
    investors: ["Parable VC", "Afore Capital", "Velocity Waterloo Fund"],
    article: {
      title: "Meet the teen founders turning wealth mogging into a fast-growing startup",
      source: "BetaKit",
      url: "https://betakit.com/meet-the-teen-founders-turning-wealth-mogging-into-a-fast-growing-startup/",
    },
  },
  {
    name: "FlashDrive",
    sector: "Developer Tools",
    url: "https://flashdrive.ai",
    description: "Shared cloud drive for teams and their AI agents (formerly Polygres)",
    round: "Seed",
    year: 2026,
    raised: "$750K",
    investors: ["Y Combinator", "Founders Inc"],
    article: {
      title: "FlashDrive: A shared drive for your team and all your AI agents",
      source: "Y Combinator",
      url: "https://www.ycombinator.com/launches/XiG-flashdrive-a-shared-drive-for-your-team-and-all-your-ai-agents",
    },
  },
  {
    name: "GRU Space",
    sector: "Space",
    url: "https://www.gru.space",
    description: "Building the first hotel on the Moon, using lunar soil as building material",
    round: "Pre-seed",
    year: 2026,
    investors: ["Y Combinator", "Planet Ventures", "Tekedia Capital"],
    article: {
      title: "First Moon Hotel Planned by Nvidia and Y Combinator–Backed Startup GRU",
      source: "YourStory",
      url: "https://yourstory.com/2026/01/nvidia-y-combinator-gru-space-moon-hotel-2032",
    },
  },
  {
    name: "Colare",
    sector: "Hiring",
    url: "https://www.colare.com",
    description: "Simulation-based technical assessments for hiring hardware engineers",
    round: "Pre-seed",
    year: 2026,
    raised: "$2.5M",
    investors: ["Afore Capital", "Garage Capital", "Acadian Ventures"],
    article: {
      title: "Hiring A New Generation Of Hardware Engineers With Colare",
      source: "Forbes",
      url: "https://www.forbes.com/sites/davidprosser/2026/10/26/hiring-a-new-generation-of-hardware-engineers-with-colare",
    },
  },
  {
    name: "Stealth",
    sector: "AI",
    description: "New model architecture for chemistry that learns the way physics works, not the way language works",
    round: "Pre-seed",
    year: 2026,
    raised: "$2.3M",
    investors: ["Andreessen Horowitz (a16z)", "Lux Capital", "General Catalyst"],
  },
]

export default function InvestmentsPage() {
  return (
    <>
      <h1 className="text-3xl font-normal mb-2">Investments</h1>
      <p className="text-muted-foreground mb-10">Companies invested in</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="font-semibold pb-2 pr-4">Company</th>
              <th className="font-semibold pb-2 pr-4">Sector</th>
              <th className="font-semibold pb-2 pr-4">Round</th>
              <th className="font-semibold pb-2 pr-4">Raised</th>
              <th className="font-semibold pb-2 pr-4">Year</th>
              <th className="font-semibold pb-2 pr-4">Co-investors</th>
              <th className="font-semibold pb-2">Read</th>
            </tr>
          </thead>
          <tbody>
            {investments.map((company) => (
              <tr key={company.name} className="border-b border-border last:border-b-0 align-top">
                <td className="py-3 pr-4">
                  {company.url ? (
                    <a
                      href={company.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {company.name}
                    </a>
                  ) : (
                    company.name
                  )}
                  {company.description && (
                    <p className="text-muted-foreground text-xs mt-1">{company.description}</p>
                  )}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {company.sector ?? <span className="text-muted-foreground">—</span>}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">{company.round}</td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {company.raised ?? <span className="text-muted-foreground">—</span>}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {company.year ?? <span className="text-muted-foreground">—</span>}
                </td>
                <td className="py-3 pr-4">{company.investors.join(", ")}</td>
                <td className="py-3">
                  {company.article ? (
                    <a
                      href={company.article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={company.article.title}
                      className="underline hover:text-muted-foreground"
                    >
                      {company.article.source}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-10">
        Want to join deal flow?{" "}
        <a
          href="https://angellist.com/s/chess-capital/Ik6hV"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-muted-foreground"
        >
          Join Chess Capital on AngelList
        </a>
      </p>
    </>
  )
}
