'use client'

import { ExternalLink, FileText, Video, Image as ImageIcon, BookOpen, Layers } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { LikeButton } from '@/components/like-button'
import { StarRating } from '@/components/star-rating'
import type { Link } from '@/lib/types'

const typeIcons: Record<string, React.ReactNode> = {
  artigo: <BookOpen className="h-5 w-5" />,
  pdf: <FileText className="h-5 w-5" />,
  video: <Video className="h-5 w-5" />,
  imagem: <ImageIcon className="h-5 w-5" />,
  outro: <Layers className="h-5 w-5" />,
}

const levelColors: Record<string, string> = {
  fundamental: 'bg-emerald-100 text-emerald-700',
  medio: 'bg-sky-100 text-sky-700',
  superior: 'bg-amber-100 text-amber-700',
}

interface LinkCardProps {
  link: Link
  onTagClick?: (tag: string) => void
}

export function LinkCard({ link, onTagClick }: LinkCardProps) {
  const truncatedExcerpt =
    link.excerpt && link.excerpt.length > 120
      ? link.excerpt.slice(0, 120) + '...'
      : link.excerpt

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {link.image_url ? (
          <img
            src={link.image_url}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-primary/5 text-primary/40">
            {typeIcons[link.material_type || 'outro'] || <Layers className="h-10 w-10" />}
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex items-center gap-2">
          {link.material_type && (
            <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-sm text-xs font-semibold uppercase">
              {link.material_type}
            </Badge>
          )}
          {link.level && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${levelColors[link.level] || 'bg-muted text-muted-foreground'}`}>
              {link.level}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Title */}
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link flex items-start gap-1"
        >
          <h3 className="text-base font-bold leading-tight text-foreground transition-colors group-hover/link:text-primary line-clamp-2 text-balance">
            {link.title}
          </h3>
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/link:opacity-100" />
        </a>

        {/* Excerpt */}
        {truncatedExcerpt && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {truncatedExcerpt}
          </p>
        )}

        {/* Domain */}
        {link.domain && (
          <span className="text-xs font-medium text-muted-foreground">
            {link.domain}
          </span>
        )}

        {/* Tags */}
        {link.tags && link.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {link.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => onTagClick?.(tag)}
                className="rounded-full bg-primary/5 px-2.5 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Footer: Like + Rating */}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <LikeButton linkId={link.id} initialCount={link.likes_count} />
          <StarRating
            linkId={link.id}
            initialSum={link.rating_sum}
            initialCount={link.rating_count}
          />
        </div>
      </div>
    </article>
  )
}
