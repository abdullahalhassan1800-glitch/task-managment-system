import { useEffect, useState } from 'react'
import { subscribeEmployees } from '../services/employee.service'
import type { Employee } from '../types'

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(false)
    let unsub: (() => void) | null = null
    const sub = subscribeEmployees((data) => {
      setEmployees(data)
      setLoading(false)
    })
    if (!sub) {
      setLoading(false)
      return
    }
    unsub = sub
    const t = setTimeout(() => setLoading(false), 15000)
    return () => {
      unsub?.()
      clearTimeout(t)
    }
  }, [])

  return { employees, loading, error }
}
