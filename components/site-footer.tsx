import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold text-foreground">EduLinks</span>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Curadoria de links educacionais para professores.{' '}
          <Link href="/subscribe" className="font-medium text-primary hover:underline">
            Assine nossa newsletter
          </Link>{' '}
          e receba novidades.
        </p>
      </div>
    </footer>
  )
}
