import { createClient } from '@/lib/supabase/server'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { LinksGrid } from '@/components/links-grid'
import type { Link } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: initialLinks } = await supabase
    .from('links')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(9)

  const { data: topLinks } = await supabase
    .from('links')
    .select('*')
    .order('likes_count', { ascending: false })
    .limit(3)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl text-balance">
            Links Educacionais
          </h1>
          <p className="mt-2 text-base text-muted-foreground leading-relaxed">
            Recursos curados para professores. Explore por disciplina, nivel ou tipo de material.
          </p>
        </div>
        <LinksGrid
          initialLinks={(initialLinks || []) as Link[]}
          topLinks={(topLinks || []) as Link[]}
        />
      </main>
      <SiteFooter />
    </div>
  )
}
