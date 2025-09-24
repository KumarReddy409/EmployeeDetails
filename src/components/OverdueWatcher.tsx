import { useEffect, useRef } from 'react'
import { sbListenAllTasks as listenAllTasks } from '../services/supabase'
import type { Task } from '../types'
import { toast } from 'react-hot-toast'

export default function OverdueWatcher() {
  const notifiedRef = useRef<Set<string>>(new Set())
  useEffect(() => {
    const unsub = listenAllTasks((tasks: Task[]) => {
      const now = new Date()
      for (const t of tasks) {
        const overdue = t.status !== 'Completed' && new Date(t.dueDate) < now
        if (overdue && !notifiedRef.current.has(t.id)) {
          notifiedRef.current.add(t.id)
          toast.error(`Overdue task: ${t.description}`)
        }
      }
    })
    return () => unsub()
  }, [])
  return null
}


