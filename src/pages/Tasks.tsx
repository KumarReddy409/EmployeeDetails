import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../store'
import { sbCreateTask as createTask, sbDeleteTask as deleteTask, sbListenAllTasks as listenAllTasks, sbUpdateTask as updateTask, sbListenEmployees as listenEmployees } from '../services/supabase'
import type { Task, TaskStatus, Employee } from '../types'
import { Toaster, toast } from 'react-hot-toast'
import EmptyState from '../components/EmptyState'
import SearchableEmployeeSelect from '../components/SearchableEmployeeSelect'
import DatePicker from '../components/DatePicker'

export default function TasksPage() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [tasks, setTasks] = useState<Task[]>([])
  const [employeeId, setEmployeeId] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [status, setStatus] = useState<TaskStatus>('Pending')
  const [filterStatus, setFilterStatus] = useState<'All'|TaskStatus>('All')
  const [filterEmployeeId, setFilterEmployeeId] = useState('')
  const [employees, setEmployees] = useState<Employee[]>([])

  useEffect(() => {
    const u1 = listenAllTasks(setTasks)
    const u2 = listenEmployees(setEmployees)
    return () => { u1(); u2() }
  }, [])

  const nameById = useMemo(() => {
    const m = new Map<string, string>()
    for (const e of employees) m.set(e.id, e.name)
    return m
  }, [employees])

  const filtered = useMemo(() => {
    const now = new Date()
    return tasks.map(t => ({
      ...t,
      _overdue: t.status !== 'Completed' && new Date(t.dueDate) < now,
    }))
    .filter(t => filterStatus==='All' ? true : t.status===filterStatus)
    .filter(t => filterEmployeeId ? t.employeeId === filterEmployeeId : true)
  }, [tasks, filterStatus, filterEmployeeId])

  async function addTask() {
      console.log(user?.role)
      console.log(user)
    if (!employeeId || !description || !startDate || !dueDate) return toast.error('All fields required')
    await createTask({ employeeId, description, startDate, dueDate, status })
    toast.success('Task added')
    setEmployeeId(''); setDescription(''); setStartDate(''); setDueDate(''); setStatus('Pending')
  }

  async function removeTask(id: string) {
    await deleteTask(id)
    toast.success('Task deleted')
  }

  async function markComplete(id: string) {
    const today = new Date().toISOString().slice(0,10)
    await updateTask(id, { status: 'Completed', completionDate: today })
    toast.success('Task marked as completed')
  }

  async function reopenTask(id: string) {
    await updateTask(id, { status: 'In Progress', completionDate: null as any })
    toast.success('Task reopened')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold">Tasks</h1>
      <div className="row g-2 position-sticky top-0 z-10 py-2" style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--bs-border-color)' }}>
        <SearchableEmployeeSelect value={employeeId} onChange={setEmployeeId} placeholder="Assign to employee" className="col-12 col-md-3" />
        <input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" className="col-12 col-md-3 form-control bg-transparent" />
        <DatePicker value={startDate} onChange={setStartDate} className="col-6 col-md-2" />
        <DatePicker value={dueDate} onChange={setDueDate} className="col-6 col-md-2" />
        <select value={status} onChange={e=>setStatus(e.target.value as TaskStatus)} className="col-12 col-md-2 form-select bg-transparent">
          {['Pending','In Progress','Completed'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="col-12">
          <button onClick={addTask} disabled={user?.role!=='Admin'} className="btn btn-primary disabled:opacity-50">Add Task</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm">Filter:</span>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value as any)} className="form-select form-select-sm w-auto bg-transparent">
          {['All','Pending','In Progress','Completed'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
        <SearchableEmployeeSelect value={filterEmployeeId} onChange={setFilterEmployeeId} placeholder="Filter by employee" className="min-w-[220px]" />
        {filterEmployeeId && (
          <button onClick={()=>setFilterEmployeeId('')} className="btn btn-outline-secondary btn-sm">Clear</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No tasks yet" message="Create a task and assign it to an employee." cta={user?.role==='Admin' ? 'Add Task' : undefined} onCta={user?.role==='Admin' ? addTask : undefined} />
      ) : (
      <div className="overflow-x-auto">
        <table className="table table-hover table-sm align-middle min-w-full border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-800/60">
            <tr>
              <th className="text-left p-2">Employee</th>
              <th className="text-left p-2">Description</th>
              <th className="text-left p-2">Start</th>
              <th className="text-left p-2">Due</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2"></th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="border-top border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 animate-slide-up">
                <td className="p-2">{nameById.get(t.employeeId) ?? 'Unknown'}</td>
                <td className="p-2">{t.description}</td>
                <td className="p-2">{t.startDate}</td>
                <td className="p-2">{t.dueDate}</td>
                <td className="p-2">
                  <span className={`px-2 py-1 rounded text-xs ${t.status==='Completed' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : t._overdue ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}>{t.status}{t._overdue ? ' • Overdue' : ''}</span>
                </td>
                <td className="p-2 text-end">
                  {t.status !== 'Completed' ? (
                    <button onClick={()=>markComplete(t.id)} disabled={user?.role!=='Admin'} className="btn btn-primary btn-sm disabled:opacity-50">Mark Complete</button>
                  ) : (
                    <button onClick={()=>reopenTask(t.id)} disabled={user?.role!=='Admin'} className="btn btn-outline-secondary btn-sm disabled:opacity-50">Reopen</button>
                  )}
                </td>
                <td className="p-2 text-end">
                  <button onClick={()=>removeTask(t.id)} disabled={user?.role!=='Admin'} className="btn btn-danger btn-sm disabled:opacity-50">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  )
}

