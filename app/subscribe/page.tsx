'use client'

import { useState } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, CheckCircle2, Loader2 } from 'lucide-react'

export default function SubscribePage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao se inscrever')
      }

      setIsSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao se inscrever')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          {isSuccess ? (
            <Card className="border-border text-center">
              <CardContent className="flex flex-col items-center gap-4 pt-8 pb-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Quase lá!</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Enviamos um email de confirmação para <strong>{email}</strong>.
                  Verifique sua caixa de entrada e clique no link para confirmar sua inscrição.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-8 flex flex-col items-center gap-3 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Mail className="h-7 w-7 text-primary" />
                </div>
                <h1 className="text-2xl font-extrabold text-foreground">Newsletter EduLinks</h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Receba os melhores links educacionais diretamente no seu email. Sem spam, só conteúdo de qualidade.
                </p>
              </div>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg">Inscreva-se</CardTitle>
                  <CardDescription>
                    Preencha seus dados para receber nossas novidades.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="name">Nome</Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Seu nome"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <Button type="submit" disabled={isLoading} className="w-full">
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Inscrevendo...
                        </span>
                      ) : (
                        'Inscrever-se'
                      )}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Você receberá um email de confirmação. Sem spam.
                    </p>
                  </form>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
