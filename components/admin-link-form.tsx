'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, X, Link as LinkIcon, Eye } from 'lucide-react'
import { SUBJECTS, LEVELS, MATERIAL_TYPES } from '@/lib/types'
import type { Link } from '@/lib/types'
import { toast } from 'sonner'

interface AdminLinkFormProps {
  editingLink?: Link | null
  onSuccess: () => void
  onCancel?: () => void
}

export function AdminLinkForm({ editingLink, onSuccess, onCancel }: AdminLinkFormProps) {
  const [url, setUrl] = useState(editingLink?.url || '')
  const [title, setTitle] = useState(editingLink?.title || '')
  const [excerpt, setExcerpt] = useState(editingLink?.excerpt || '')
  const [imageUrl, setImageUrl] = useState(editingLink?.image_url || '')
  const [domain, setDomain] = useState(editingLink?.domain || '')
  const [subject, setSubject] = useState(editingLink?.subject || '')
  const [level, setLevel] = useState(editingLink?.level || '')
  const [materialType, setMaterialType] = useState(editingLink?.material_type || '')
  const [tags, setTags] = useState<string[]>(editingLink?.tags || [])
  const [tagInput, setTagInput] = useState('')
  const [isFetching, setIsFetching] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const extractDomain = (urlStr: string) => {
    try {
      return new URL(urlStr).hostname.replace('www.', '')
    } catch {
      return ''
    }
  }

  const handleUrlBlur = async () => {
    if (!url || !url.startsWith('http')) return
    setIsFetching(true)
    setDomain(extractDomain(url))

    try {
      const res = await fetch('/api/fetch-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.title && !title) setTitle(data.title)
        if (data.description && !excerpt) setExcerpt(data.description)
        if (data.image && !imageUrl) setImageUrl(data.image)
      }
    } catch {
      // silently fail
    } finally {
      setIsFetching(false)
    }
  }

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag])
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url || !title) {
      toast.error('URL e titulo sao obrigatorios')
      return
    }

    setIsSaving(true)
    const supabase = createClient()

    const linkData = {
      url,
      title,
      excerpt: excerpt || null,
      image_url: imageUrl || null,
      domain: domain || extractDomain(url),
      subject: subject || null,
      level: level || null,
      material_type: materialType || null,
      tags,
      updated_at: new Date().toISOString(),
    }

    try {
      if (editingLink) {
        const { error } = await supabase
          .from('links')
          .update(linkData)
          .eq('id', editingLink.id)
        if (error) throw error
        toast.success('Link atualizado com sucesso!')
      } else {
        const { error } = await supabase
          .from('links')
          .insert(linkData)
        if (error) throw error
        toast.success('Link publicado com sucesso!')
      }
      onSuccess()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao salvar')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <LinkIcon className="h-4 w-4" />
            {editingLink ? 'Editar Link' : 'Novo Link'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onBlur={handleUrlBlur}
                required
              />
              {isFetching && (
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Buscando metadados...
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Titulo *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="excerpt">Descricao</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="image">URL da Imagem</Label>
              <Input
                id="image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label>Disciplina</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label>Nivel</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label>Tipo</Label>
                <Select value={materialType} onValueChange={setMaterialType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {MATERIAL_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag()
                    }
                  }}
                  placeholder="Adicionar tag..."
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  Adicionar
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="ml-1" aria-label={`Remover tag ${tag}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isSaving} className="flex-1">
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </span>
                ) : editingLink ? 'Atualizar' : 'Publicar'}
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Live preview */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-4 w-4" />
            Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="aspect-[16/9] bg-muted">
              {imageUrl ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground/30 text-sm">
                  Sem imagem
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 p-4">
              <div className="flex gap-2">
                {materialType && (
                  <Badge variant="secondary" className="text-xs uppercase">
                    {materialType}
                  </Badge>
                )}
                {level && (
                  <Badge variant="outline" className="text-xs">
                    {level}
                  </Badge>
                )}
              </div>
              <h3 className="text-sm font-bold text-foreground">
                {title || 'Titulo do link'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {excerpt ? (excerpt.length > 120 ? excerpt.slice(0, 120) + '...' : excerpt) : 'Descricao do link...'}
              </p>
              {domain && (
                <span className="text-xs text-muted-foreground">{domain}</span>
              )}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-primary/5 px-2 py-0.5 text-xs text-primary">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
