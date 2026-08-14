import { useEffect, useState } from 'react'
import { subscribeTasks, subscribeTasksForEmployee } from '../services/task.service'
import type { Task } from '../types'

export function useTasks(employeeId?: string) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    let unsub: (() => void) | null = null
    const receive = (data: Task[]) => {
      setTasks(data)
      setLoading(false)
    }
    const sub = employeeId ? subscribeTasksForEmployee(employeeId, receive) : subscribeTasks(receive)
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
  }, [employeeId])

  return { tasks, loading }
}
