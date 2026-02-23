'use client'

import { TrendingUp, ExternalLink, Heart } from 'lucide-react'
import type { Link } from '@/lib/types'

interface HeroHighlightsProps {
  links: Link[]
}

export function HeroHighlights({ links }: HeroHighlightsProps) {
  if (!links || links.length === 0) return null

  return (
    <section className="rounded-2xl bg-primary/[0.03] p-6 md:p-8">
      <div className="mb-6 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">Destaques da Semana</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {links.slice(0, 3).map((link, index) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col gap-3 rounded-xl border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </span>
              <h3 className="text-sm font-bold leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                {link.title}
              </h3>
            </div>
            {link.excerpt && (
              <p className="text-xs leading-relaxed text-muted-foreground line-clamp-2">
                {link.excerpt}
              </p>
            )}
            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Heart className="h-3 w-3 fill-red-400 text-red-400" />
                {link.likes_count}
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
