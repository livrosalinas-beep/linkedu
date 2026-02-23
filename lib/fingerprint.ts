'use client'

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function getFingerprint(): string {
  if (typeof window === 'undefined') return ''

  const key = 'edulinks_fingerprint'
  let fingerprint = localStorage.getItem(key)

  if (!fingerprint) {
    fingerprint = generateId()
    localStorage.setItem(key, fingerprint)
  }

  return fingerprint
}

// Keep legacy export for any remaining references
export const getSessionId = getFingerprint
