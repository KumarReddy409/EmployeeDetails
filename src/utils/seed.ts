import { supabase } from '../lib/supabase'

export async function seedSampleData() {
  const employees = [
    { name: 'Alice Johnson', role: 'Engineer', department: 'Engineering', joiningDate: '2024-02-01', remainingLeaves: 16 },
    { name: 'Bob Smith', role: 'Manager', department: 'Product', joiningDate: '2023-11-12', remainingLeaves: 12 },
    { name: 'Carol Lee', role: 'Designer', department: 'Design', joiningDate: '2024-05-19', remainingLeaves: 18 },
  ]
  const tasks = [
    { employeeId: '__E1__', description: 'Implement auth', startDate: '2025-09-01', dueDate: '2025-09-05', status: 'Completed' },
    { employeeId: '__E1__', description: 'Build dashboard', startDate: '2025-09-06', dueDate: '2025-09-12', status: 'In Progress' },
    { employeeId: '__E2__', description: 'Plan Q4 roadmap', startDate: '2025-09-02', dueDate: '2025-09-10', status: 'Pending' },
  ]
  const leaves = [
    { employeeId: '__E3__', type: 'Sick', startDate: '2025-09-03', endDate: '2025-09-04', status: 'Approved' },
  ]

  const ids: string[] = []
  for (const e of employees) {
    const { data, error } = await supabase.from('employees').insert(e).select('id').single()
    if (error) throw error
    ids.push(data!.id as string)
  }
  const idMap = { '__E1__': ids[0], '__E2__': ids[1], '__E3__': ids[2] }
  for (const t of tasks) {
    const payload = { ...t, employeeId: idMap[t.employeeId as keyof typeof idMap] }
    const { error } = await supabase.from('tasks').insert(payload)
    if (error) throw error
  }
  for (const l of leaves) {
    const payload = { ...l, employeeId: idMap[l.employeeId as keyof typeof idMap] }
    const { error } = await supabase.from('leaves').insert(payload)
    if (error) throw error
  }
}


