'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LinkCard } from '@/components/link-card'
import { FilterBar } from '@/components/filter-bar'
import { HeroHighlights } from '@/components/hero-highlights'
import { Loader2 } from 'lucide-react'
import type { Link } from '@/lib/types'

const PAGE_SIZE = 9

export function LinksGrid({ initialLinks, topLinks }: { initialLinks: Link[]; topLinks: Link[] }) {
  const [links, setLinks] = useState<Link[]>(initialLinks)
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [level, setLevel] = useState('')
  const [materialType, setMaterialType] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialLinks.length >= PAGE_SIZE)
  const [isLoading, setIsLoading] = useState(false)
  const [isFiltering, setIsFiltering] = useState(false)

  const fetchLinks = useCallback(async (pageNum: number, append: boolean) => {
    const supabase = createClient()
    let query = supabase
      .from('links')
      .select('*')
      .order('created_at', { ascending: false })
      .range((pageNum - 1) * PAGE_SIZE, pageNum * PAGE_SIZE - 1)

    if (search) {
      query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`)
    }
    if (subject) {
      query = query.eq('subject', subject)
    }
    if (level) {
      query = query.eq('level', level)
    }
    if (materialType) {
      query = query.eq('material_type', materialType)
    }

    const { data, error } = await query

    if (error) return

    const results = (data || []) as Link[]
    if (append) {
      setLinks((prev) => [...prev, ...results])
    } else {
      setLinks(results)
    }
    setHasMore(results.length >= PAGE_SIZE)
  }, [search, subject, level, materialType])

  // Reset & fetch when filters change
  useEffect(() => {
    setIsFiltering(true)
    setPage(1)
    const timeout = setTimeout(async () => {
      await fetchLinks(1, false)
      setIsFiltering(false)
    }, 300)
    return () => clearTimeout(timeout)
  }, [search, subject, level, materialType, fetchLinks])

  const loadMore = async () => {
    setIsLoading(true)
    const nextPage = page + 1
    await fetchLinks(nextPage, true)
    setPage(nextPage)
    setIsLoading(false)
  }

  const handleTagClick = (tag: string) => {
    setSearch(tag)
  }

  return (
    <div className="flex flex-col gap-8">
      <HeroHighlights links={topLinks} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        selectedSubject={subject}
        onSubjectChange={setSubject}
        selectedLevel={level}
        onLevelChange={setLevel}
        selectedType={materialType}
        onTypeChange={setMaterialType}
      />

      {isFiltering ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : links.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-16">
          <p className="text-lg font-semibold text-foreground">Nenhum link encontrado</p>
          <p className="text-sm text-muted-foreground">
            Tente ajustar os filtros ou termos de busca.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
              <LinkCard key={link.id} link={link} onTagClick={handleTagClick} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center">
              <button
                onClick={loadMore}
                disabled={isLoading}
                className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Carregando...
                  </span>
                ) : (
                  'Carregar mais'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
