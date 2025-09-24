import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../store'
import { sbListenEmployees as listenEmployees, sbCreateEmployee as createEmployee, sbDeleteEmployee as deleteEmployee } from '../services/supabase'
import type { Employee } from '../types'
// import { nanoid } from 'nanoid/non-secure'
import { Toaster, toast } from 'react-hot-toast'
import EmptyState from '../components/EmptyState'

export default function EmployeesPage() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [name, setName] = useState('')

  useEffect(() => {
    const unsub = listenEmployees(setEmployees)
    return () => unsub()
  }, [])

  const filtered = employees

  async function addEmployee() {
    if (!name) return toast.error('Name is required')
    await createEmployee({ name })
    toast.success('Employee added')
    setName('')
  }

  async function removeEmployee(id: string) {
    await deleteEmployee(id)
    toast.success('Employee deleted')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold">Employees</h1>

      <div className="row g-2">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Employee name" className="col-12 col-md-8 form-control bg-transparent" />
        <button onClick={addEmployee} disabled={user?.role!=='Admin'} className="col-12 col-md-4 btn btn-primary disabled:opacity-50">Add Employee</button>
      </div>


      {filtered.length === 0 ? (
        <EmptyState title="No employees yet" message="Add your first employee to get started." cta={user?.role==='Admin' ? 'Add Employee' : undefined} onCta={user?.role==='Admin' ? addEmployee : undefined} />
      ) : (
      <div className="overflow-x-auto">
        <table className="table table-hover table-sm align-middle min-w-full border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-800/60">
            <tr>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(e => (
              <tr key={e.id} className="border-t border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 animate-slide-up">
                <td className="p-2">{e.name}</td>
                <td className="p-2 text-end">
                  <button onClick={()=>removeEmployee(e.id)} disabled={user?.role!=='Admin'} className="btn btn-danger btn-sm disabled:opacity-50">Delete</button>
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

