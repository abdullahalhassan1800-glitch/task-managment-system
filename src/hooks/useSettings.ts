import { useEffect, useState } from 'react'
import { subscribeSettings } from '../services/settings.service'
import type { AppSettings } from '../types'

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsub: (() => void) | null = null
    const sub = subscribeSettings((data) => {
      setSettings(data)
      setLoading(false)
    })
    if (!sub) {
      setLoading(false)
      return
    }
    unsub = sub
    return () => {
      unsub?.()
    }
  }, [])

  return { settings, loading }
}
