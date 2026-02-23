'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { AdminLinkForm } from '@/components/admin-link-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  BookOpen,
  Link as LinkIcon,
  Heart,
  Users,
  Pencil,
  Trash2,
  Plus,
  LogOut,
  ChevronLeft,
  Bell,
  Loader2,
} from 'lucide-react'
import type { Link } from '@/lib/types'
import { toast } from 'sonner'
import NextLink from 'next/link'

export default function AdminPage() {
  const [links, setLinks] = useState<Link[]>([])
  const [stats, setStats] = useState({ links: 0, likes: 0, subscribers: 0 })
  const [editingLink, setEditingLink] = useState<Link | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [notifyingId, setNotifyingId] = useState<string | null>(null)
  const router = useRouter()

  const fetchData = useCallback(async () => {
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/admin/login')
      return
    }

    const { data: linksData } = await supabase
      .from('links')
      .select('*')
      .order('created_at', { ascending: false })

    const { count: subscriberCount } = await supabase
      .from('subscribers')
      .select('*', { count: 'exact', head: true })
      .eq('confirmed', true)

    const allLinks = (linksData || []) as Link[]
    setLinks(allLinks)

    const totalLikes = allLinks.reduce((sum, l) => sum + l.likes_count, 0)
    setStats({
      links: allLinks.length,
      likes: totalLikes,
      subscribers: subscriberCount || 0,
    })
  }, [router])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este link?')) return
    const supabase = createClient()
    const { error } = await supabase.from('links').delete().eq('id', id)
    if (error) {
      toast.error('Erro ao excluir link')
    } else {
      toast.success('Link excluído')
      fetchData()
    }
  }

  const handleNotify = async (linkId: string) => {
    if (!confirm('Enviar notificação por email para todos os inscritos confirmados?')) return
    setNotifyingId(linkId)
    try {
      const res = await fetch('/api/notify-subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(data.message)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao notificar inscritos')
    } finally {
      setNotifyingId(null)
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingLink(null)
    fetchData()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <NextLink href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <BookOpen className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-extrabold text-foreground">EduLinks</span>
            </NextLink>
            <Badge variant="secondary" className="text-xs">Admin</Badge>
          </div>
          <div className="flex items-center gap-3">
            <NextLink href="/">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <ChevronLeft className="h-4 w-4" />
                Ver site
              </Button>
            </NextLink>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-1.5">
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <LinkIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.links}</p>
                <p className="text-sm text-muted-foreground">Links publicados</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <Heart className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.likes}</p>
                <p className="text-sm text-muted-foreground">Total de curtidas</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                <Users className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.subscribers}</p>
                <p className="text-sm text-muted-foreground">Inscritos confirmados</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* New Link Button / Form */}
        {showForm || editingLink ? (
          <div className="mb-8">
            <AdminLinkForm
              editingLink={editingLink}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setShowForm(false)
                setEditingLink(null)
              }}
            />
          </div>
        ) : (
          <div className="mb-6">
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Adicionar novo link
            </Button>
          </div>
        )}

        {/* Links List */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">Links Publicados</CardTitle>
          </CardHeader>
          <CardContent>
            {links.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum link publicado ainda.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {links.map((link) => (
                  <div key={link.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex flex-1 flex-col gap-1 min-w-0">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-sm font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {link.title}
                      </a>
                      <div className="flex items-center gap-2">
                        {link.subject && (
                          <Badge variant="secondary" className="text-xs">{link.subject}</Badge>
                        )}
                        {link.level && (
                          <Badge variant="outline" className="text-xs">{link.level}</Badge>
                        )}
                        <span className="text-xs text-muted-foreground">{link.domain}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Heart className="h-3 w-3" /> {link.likes_count}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleNotify(link.id)}
                        disabled={notifyingId === link.id}
                        title="Notificar inscritos sobre este link"
                        className="gap-1.5 text-xs text-muted-foreground hover:text-primary"
                      >
                        {notifyingId === link.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Bell className="h-4 w-4" />
                        )}
                        <span className="hidden sm:inline">Notificar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingLink(link)
                          setShowForm(false)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(link.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Excluir</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
