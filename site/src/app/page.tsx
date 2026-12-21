import { PILLARS, siteConfig } from '@/config/papers'
import { Header } from '@/components/Header'
import { PaperLibrary } from '@/components/PaperLibrary'
import { Footer } from '@/components/Footer'

export default function Home() {
  const paperCount = siteConfig.papers.length

  return (
    <div className="min-h-svh flex flex-col">
      <Header config={siteConfig} />

      <main className="flex-1">
        {/* Hero */}
        <div className="max-w-7xl mx-auto px-6 pt-14 pb-10">
          <p className="text-xs font-mono text-muted-foreground mb-3 tracking-wide uppercase">
            {paperCount} published papers · {PILLARS.length} research pillars · arXiv-ready LaTeX
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            {siteConfig.name}
            <span className="block text-muted-foreground text-2xl md:text-3xl font-normal mt-1">
              Research Papers
            </span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {siteConfig.description}
          </p>
        </div>

        {/* Papers Catalog */}
        <div className="max-w-7xl mx-auto px-6 pb-20">
          {paperCount > 0 ? (
            <PaperLibrary papers={siteConfig.papers} />
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Papers coming soon...</p>
            </div>
          )}
        </div>
      </main>

      <Footer config={siteConfig} />
    </div>
  )
}
