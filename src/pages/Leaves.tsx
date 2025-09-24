import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../store'
import { sbCreateLeave as createLeave, sbDeleteLeave as deleteLeave, sbListenAllLeaves as listenAllLeaves, sbListenEmployees as listenEmployees } from '../services/supabase'
import type { Leave, LeaveStatus, LeaveType, Employee } from '../types'
import { Toaster, toast } from 'react-hot-toast'
import EmptyState from '../components/EmptyState'
import SearchableEmployeeSelect from '../components/SearchableEmployeeSelect'
import DatePicker from '../components/DatePicker'

const leaveTypes: LeaveType[] = ['Casual','Sick','Paid','Unpaid']
const leaveStatuses: LeaveStatus[] = ['Approved','Pending','Rejected']

export default function LeavesPage() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [employeeId, setEmployeeId] = useState('')
  const [type, setType] = useState<LeaveType>('Casual')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState<LeaveStatus>('Pending')
  const [filterStatus, setFilterStatus] = useState<'All'|LeaveStatus>('All')
  const [employees, setEmployees] = useState<Employee[]>([])

  useEffect(() => {
    const u1 = listenAllLeaves(setLeaves)
    const u2 = listenEmployees(setEmployees)
    return () => { u1(); u2() }
  }, [])

  const nameById = useMemo(() => {
    const m = new Map<string, string>()
    for (const e of employees) m.set(e.id, e.name)
    return m
  }, [employees])

  const filtered = useMemo(() => {
    return leaves.filter(l => filterStatus==='All' ? true : l.status===filterStatus)
  }, [leaves, filterStatus])

  async function addLeave() {
    if (!employeeId || !startDate || !endDate) return toast.error('All fields required')
    await createLeave({ employeeId, type, startDate, endDate, status })
    toast.success('Leave added')
    setEmployeeId(''); setStartDate(''); setEndDate(''); setType('Casual'); setStatus('Pending')
  }

  async function removeLeave(id: string) {
    await deleteLeave(id)
    toast.success('Leave deleted')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold">Leaves</h1>
      <div className="row g-2">
        <SearchableEmployeeSelect value={employeeId} onChange={setEmployeeId} placeholder="Select employee" className="col-12 col-md-3" />
        <select value={type} onChange={e=>setType(e.target.value as LeaveType)} className="col-6 col-md-2 form-select bg-transparent">
          {leaveTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <DatePicker value={startDate} onChange={setStartDate} className="col-6 col-md-2" />
        <DatePicker value={endDate} onChange={setEndDate} className="col-6 col-md-2" />
        <select value={status} onChange={e=>setStatus(e.target.value as LeaveStatus)} className="col-6 col-md-2 form-select bg-transparent">
          {leaveStatuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="col-12">
          <button onClick={addLeave} disabled={user?.role!=='Admin'} className="btn btn-primary disabled:opacity-50">Add Leave</button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm">Filter:</span>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value as any)} className="form-select form-select-sm w-auto bg-transparent">
          {['All',...leaveStatuses].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No leaves yet" message="Leaves will appear here once added." cta={user?.role==='Admin' ? 'Add Leave' : undefined} onCta={user?.role==='Admin' ? addLeave : undefined} />
      ) : (
      <div className="overflow-x-auto">
        <table className="table table-hover table-sm align-middle min-w-full border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-800/60">
            <tr>
              <th className="text-left p-2">Employee</th>
              <th className="text-left p-2">Type</th>
              <th className="text-left p-2">Start</th>
              <th className="text-left p-2">End</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} className="border-top border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 animate-slide-up">
                <td className="p-2">{nameById.get(l.employeeId) ?? 'Unknown'}</td>
                <td className="p-2">{l.type}</td>
                <td className="p-2">{l.startDate}</td>
                <td className="p-2">{l.endDate}</td>
                <td className="p-2">{l.status}</td>
                <td className="p-2 text-end">
                  <button onClick={()=>removeLeave(l.id)} disabled={user?.role!=='Admin'} className="btn btn-danger btn-sm disabled:opacity-50">Delete</button>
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

