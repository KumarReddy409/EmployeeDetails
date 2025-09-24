import { useEffect, useMemo, useState } from 'react'
import { sbListenEmployees as listenEmployees, sbListenAllTasks as listenAllTasks, sbListenAllLeaves as listenAllLeaves } from '../services/supabase'
import type { Employee, Task, Leave } from '../types'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts'
import EmptyState from '../components/EmptyState'

export default function AnalyticsPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])

  useEffect(() => {
    const u1 = listenEmployees(setEmployees)
    const u2 = listenAllTasks(setTasks)
    const u3 = listenAllLeaves(setLeaves)
    return () => { u1(); u2(); u3() }
  }, [])

  const ranking = useMemo(() => {
    const now = new Date()
    const map = new Map<string, { name: string; score: number; onTime: number; delayed: number }>()
    for (const e of employees) map.set(e.id, { name: e.name, score: 0, onTime: 0, delayed: 0 })
    for (const t of tasks) {
      const rec = map.get(t.employeeId)
      if (!rec) continue
      if (t.status === 'Completed') {
        const delayed = t.completionDate ? new Date(t.completionDate) > new Date(t.dueDate) : false
        if (delayed) { rec.delayed += 1; rec.score += 1 }
        else { rec.onTime += 1; rec.score += 2 }
      }
    }
    return Array.from(map.values()).sort((a,b)=>b.score-a.score)
  }, [employees, tasks])

  const leaveTrends = useMemo(() => {
    const bucket = new Map<string, number>()
    for (const l of leaves) {
      const m = (l.startDate ?? '').slice(0,7)
      bucket.set(m, (bucket.get(m) ?? 0) + 1)
    }
    return Array.from(bucket.entries()).sort(([a],[b])=>a.localeCompare(b)).map(([month, count])=>({ month, count }))
  }, [leaves])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Advanced Analytics</h1>
      {ranking.length === 0 ? (
        <EmptyState title="No analytics yet" message="Add data or seed sample data to view analytics." />
      ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm">
        <div className="mb-2 font-medium">Employee Productivity Ranking</div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left">
                <th className="p-2">Employee</th>
                <th className="p-2">Score</th>
                <th className="p-2">On Time</th>
                <th className="p-2">Delayed</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((r,i)=>(
                <tr key={i} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="p-2">{r.name}</td>
                  <td className="p-2">{r.score}</td>
                  <td className="p-2">{r.onTime}</td>
                  <td className="p-2">{r.delayed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {leaveTrends.length === 0 ? (
        <EmptyState title="No leave trends yet" message="Leaves will appear here once recorded." />
      ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm h-80">
        <div className="mb-2 font-medium">Leave Trends per Month</div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={leaveTrends}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#6366f1" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      )}
    </div>
  )
}


