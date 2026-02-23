'use client'

import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getFingerprint } from '@/lib/fingerprint'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  linkId: string
  initialSum: number
  initialCount: number
}

export function StarRating({ linkId, initialSum, initialCount }: StarRatingProps) {
  const [userStars, setUserStars] = useState(0)
  const [hoverScore, setHoverScore] = useState(0)
  const [ratingSum, setRatingSum] = useState(initialSum)
  const [ratingCount, setRatingCount] = useState(initialCount)
  const [isLoading, setIsLoading] = useState(false)

  const average = ratingCount > 0 ? ratingSum / ratingCount : 0

  useEffect(() => {
    const checkRating = async () => {
      const fingerprint = getFingerprint()
      if (!fingerprint) return
      const supabase = createClient()
      const { data } = await supabase
        .from('ratings')
        .select('stars')
        .eq('link_id', linkId)
        .eq('user_fingerprint', fingerprint)
        .maybeSingle()
      if (data) setUserStars(data.stars)
    }
    checkRating()
  }, [linkId])

  const handleRate = async (stars: number) => {
    if (isLoading) return
    setIsLoading(true)
    const fingerprint = getFingerprint()
    const supabase = createClient()

    try {
      if (userStars > 0) {
        await supabase
          .from('ratings')
          .update({ stars })
          .eq('link_id', linkId)
          .eq('user_fingerprint', fingerprint)
        const newSum = ratingSum - userStars + stars
        await supabase
          .from('links')
          .update({ rating_sum: newSum })
          .eq('id', linkId)
        setRatingSum(newSum)
      } else {
        await supabase
          .from('ratings')
          .insert({ link_id: linkId, user_fingerprint: fingerprint, stars })
        const newSum = ratingSum + stars
        const newCount = ratingCount + 1
        await supabase
          .from('links')
          .update({ rating_sum: newSum, rating_count: newCount })
          .eq('id', linkId)
        setRatingSum(newSum)
        setRatingCount(newCount)
      }
      setUserStars(stars)
    } catch {
      // silently fail
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHoverScore(star)}
            onMouseLeave={() => setHoverScore(0)}
            disabled={isLoading}
            className="p-0.5 transition-transform hover:scale-110"
            aria-label={`Avaliar ${star} estrela${star > 1 ? 's' : ''}`}
          >
            <Star
              className={cn(
                'h-4 w-4 transition-colors',
                (hoverScore ? star <= hoverScore : star <= (userStars || Math.round(average)))
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-muted-foreground/30'
              )}
            />
          </button>
        ))}
      </div>
      {ratingCount > 0 && (
        <span className="text-xs text-muted-foreground">
          {average.toFixed(1)} ({ratingCount})
        </span>
      )}
    </div>
  )
}
