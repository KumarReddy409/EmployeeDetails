import { useEffect, useMemo, useState } from 'react'
import { sbListenEmployees as listenEmployees, sbListenAllTasks as listenAllTasks, sbListenAllLeaves as listenAllLeaves } from '../services/supabase'
import type { Employee, Task, Leave } from '../types'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts'
import { seedSampleData } from '../utils/seed'
import { toCSV } from '../utils/csv'
import EmptyState from '../components/EmptyState'
import SearchableEmployeeSelect from '../components/SearchableEmployeeSelect'

const COLORS = ['#8b5cf6', '#f59e0b', '#ef4444']

export default function GlobalDashboard() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    const u1 = listenEmployees(setEmployees)
    const u2 = listenAllTasks(setTasks)
    const u3 = listenAllLeaves(setLeaves)
    return () => { u1(); u2(); u3() }
  }, [])

  const { perEmployee, totals } = useMemo(() => {
    const set = new Set(selected)
    const employeesFiltered = selected.length ? employees.filter(e => set.has(e.id)) : employees
    const tasksFiltered = selected.length ? tasks.filter(t => set.has(t.employeeId)) : tasks
    const leavesFiltered = selected.length ? leaves.filter(l => set.has(l.employeeId)) : leaves

    const map = new Map<string, { name: string; total: number; done: number; pending: number; overdue: number; leaves: number }>()
    const now = new Date()
    for (const e of employeesFiltered) {
      map.set(e.id, { name: e.name, total: 0, done: 0, pending: 0, overdue: 0, leaves: 0 })
    }
    for (const t of tasksFiltered) {
      const rec = map.get(t.employeeId)
      if (!rec) continue
      rec.total += 1
      if (t.status === 'Completed') rec.done += 1
      else {
        rec.pending += 1
        if (new Date(t.dueDate) < now) rec.overdue += 1
      }
    }
    for (const l of leavesFiltered) {
      const rec = map.get(l.employeeId)
      if (!rec) continue
      rec.leaves += 1
    }
    const perEmployeeArr = Array.from(map.values())
    const totalsObj = perEmployeeArr.reduce((acc, r) => {
      acc.total += r.total; acc.done += r.done; acc.pending += r.pending; acc.overdue += r.overdue; acc.leaves += r.leaves
      return acc
    }, { total: 0, done: 0, pending: 0, overdue: 0, leaves: 0 })

    return { perEmployee: perEmployeeArr, totals: totalsObj }
  }, [employees, tasks, leaves, selected])

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">Global Dashboard</h1>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Filter employees:</span>
          <SearchableEmployeeSelect values={selected} onChangeValues={setSelected} placeholder="Search employees (multi-select)" />
        </div>
        <div className="flex gap-2">
          <button onClick={()=>seedSampleData()} className="btn btn-outline-secondary">Seed Sample Data</button>
          <button onClick={()=>{
            const csv = toCSV(perEmployee)
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'dashboard.csv'
            a.click()
            URL.revokeObjectURL(url)
          }} className="btn btn-primary">Export CSV</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Tasks', value: totals.total },
          { label: 'Completed', value: totals.done },
          { label: 'Pending', value: totals.pending },
          { label: 'Overdue', value: totals.overdue },
          { label: 'Leaves', value: totals.leaves },
        ].map((k, idx) => (
          <div key={idx} className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm transition-shadow hover:shadow-md animate-slide-up">
            <div className="text-sm text-gray-500">{k.label}</div>
            <div className="mt-2 text-2xl font-semibold">{k.value}</div>
          </div>
        ))}
      </div>

      {perEmployee.length === 0 ? (
        <EmptyState title="No data yet" message="Seed sample data or add employees/tasks to see charts." cta="Seed Sample Data" onCta={()=>seedSampleData()} />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm h-80 transition-shadow hover:shadow-md animate-slide-up">
          <div className="mb-2 font-medium">Tasks by Employee</div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={perEmployee}>
              <XAxis dataKey="name" hide={false} interval={0} angle={-20} dy={10} height={60} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="done" stackId="a" fill="#8b5cf6" />
              <Bar dataKey="pending" stackId="a" fill="#f59e0b" />
              <Bar dataKey="overdue" stackId="a" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm h-80 transition-shadow hover:shadow-md animate-slide-up">
          <div className="mb-2 font-medium">Overall Task Distribution</div>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={[{name:'Completed', value: totals.done},{name:'Pending', value: totals.pending},{name:'Overdue', value: totals.overdue}]} dataKey="value" nameKey="name" outerRadius={100} label>
                {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      )}
    </div>
  )
}


