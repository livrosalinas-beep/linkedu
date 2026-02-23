'use client'

import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getFingerprint } from '@/lib/fingerprint'
import { cn } from '@/lib/utils'

interface LikeButtonProps {
  linkId: string
  initialCount: number
}

export function LikeButton({ linkId, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(false)
  const [count, setCount] = useState(initialCount)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const checkLiked = async () => {
      const fingerprint = getFingerprint()
      if (!fingerprint) return
      const supabase = createClient()
      const { data } = await supabase
        .from('likes')
        .select('id')
        .eq('link_id', linkId)
        .eq('user_fingerprint', fingerprint)
        .maybeSingle()
      if (data) setLiked(true)
    }
    checkLiked()
  }, [linkId])

  const handleToggleLike = async () => {
    if (isLoading) return
    setIsLoading(true)
    const fingerprint = getFingerprint()
    const supabase = createClient()

    try {
      if (liked) {
        await supabase
          .from('likes')
          .delete()
          .eq('link_id', linkId)
          .eq('user_fingerprint', fingerprint)
        await supabase
          .from('links')
          .update({ likes_count: Math.max(0, count - 1) })
          .eq('id', linkId)
        setCount((prev) => Math.max(0, prev - 1))
        setLiked(false)
      } else {
        await supabase
          .from('likes')
          .insert({ link_id: linkId, user_fingerprint: fingerprint })
        await supabase
          .from('links')
          .update({ likes_count: count + 1 })
          .eq('id', linkId)
        setCount((prev) => prev + 1)
        setLiked(true)
      }
    } catch {
      // silently fail
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggleLike}
      disabled={isLoading}
      className={cn(
        'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all',
        liked
          ? 'bg-red-50 text-red-600'
          : 'bg-secondary text-muted-foreground hover:bg-red-50 hover:text-red-500'
      )}
      aria-label={liked ? 'Remover curtida' : 'Curtir'}
    >
      <Heart
        className={cn('h-4 w-4 transition-all', liked && 'fill-current')}
      />
      <span>{count}</span>
    </button>
  )
}
