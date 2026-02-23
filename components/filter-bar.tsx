'use client'

import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { SUBJECTS, LEVELS, MATERIAL_TYPES } from '@/lib/types'
import { cn } from '@/lib/utils'

interface FilterBarProps {
  search: string
  onSearchChange: (val: string) => void
  selectedSubject: string
  onSubjectChange: (val: string) => void
  selectedLevel: string
  onLevelChange: (val: string) => void
  selectedType: string
  onTypeChange: (val: string) => void
}

export function FilterBar({
  search,
  onSearchChange,
  selectedSubject,
  onSubjectChange,
  selectedLevel,
  onLevelChange,
  selectedType,
  onTypeChange,
}: FilterBarProps) {
  const hasFilters = selectedSubject || selectedLevel || selectedType || search

  const clearAll = () => {
    onSearchChange('')
    onSubjectChange('')
    onLevelChange('')
    onTypeChange('')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por titulo, descricao ou tags..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 bg-background border-border"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nivel</span>
          {LEVELS.map((level) => (
            <button
              key={level.value}
              onClick={() => onLevelChange(selectedLevel === level.value ? '' : level.value)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                selectedLevel === level.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
              )}
            >
              {level.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo</span>
          {MATERIAL_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => onTypeChange(selectedType === type.value ? '' : type.value)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                selectedType === type.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
              )}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Disciplina</span>
          {SUBJECTS.map((subject) => (
            <button
              key={subject}
              onClick={() => onSubjectChange(selectedSubject === subject ? '' : subject)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                selectedSubject === subject
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
              )}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 self-start text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-3 w-3" />
          Limpar filtros
        </button>
      )}
    </div>
  )
}
