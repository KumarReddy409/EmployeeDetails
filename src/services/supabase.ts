import { supabase } from '../lib/supabase'
import type { Employee, Task, Leave } from '../types'

// Tables: employees(id uuid pk), tasks(id uuid pk), leaves(id uuid pk)

export async function sbCreateEmployee(data: Partial<Omit<Employee,'id'>> & { name: string }) {
  const today = new Date().toISOString().slice(0,10)
  const payload = {
    name: data.name,
    role: (data as any).role ?? 'Employee',
    department: (data as any).department ?? 'General',
    joiningdate: (data as any).joiningDate ?? today,
    email: (data as any).email ?? null,
    remainingleaves: (data as any).remainingLeaves ?? 20,
  }
  const { data: inserted, error } = await supabase.from('employees').insert(payload).select('id').single()
  if (error) throw error
  return inserted.id as string
}

export async function sbDeleteEmployee(id: string) {
  const { error } = await supabase.from('employees').delete().eq('id', id)
  if (error) throw error
}

export function sbListenEmployees(cb: (rows: Employee[]) => void) {
  const channel = supabase.channel('employees-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'employees' }, async () => {
      const { data } = await supabase
        .from('employees')
        .select('id,name,role,department,joiningdate,remainingleaves,email')
        .order('joiningdate', { ascending: false })
      const mapped = (data ?? []).map((e: any) => ({
        id: e.id,
        name: e.name,
        role: e.role,
        department: e.department,
        joiningDate: e.joiningdate,
        remainingLeaves: e.remainingleaves,
        email: e.email,
      })) as Employee[]
      cb(mapped)
    })
    .subscribe()
  ;(async () => {
    const { data } = await supabase
      .from('employees')
      .select('id,name,role,department,joiningdate,remainingleaves,email')
      .order('joiningdate', { ascending: false })
    const mapped = (data ?? []).map((e: any) => ({
      id: e.id,
      name: e.name,
      role: e.role,
      department: e.department,
      joiningDate: e.joiningdate,
      remainingLeaves: e.remainingleaves,
      email: e.email,
    })) as Employee[]
    cb(mapped)
  })()
  return () => { supabase.removeChannel(channel) }
}

export async function sbCreateTask(data: Omit<Task,'id'>) {
  const payload = {
    employeeid: data.employeeId,
    description: data.description,
    startdate: data.startDate,
    duedate: data.dueDate,
    status: data.status,
    completiondate: data.completionDate ?? null,
  }
  const { data: inserted, error } = await supabase.from('tasks').insert(payload).select('id').single()
  if (error) throw error
  return inserted.id as string
}

export async function sbDeleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function sbUpdateTask(id: string, patch: Partial<Pick<Task,'description'|'startDate'|'dueDate'|'status'|'completionDate'>>) {
  const payload: any = {}
  if (patch.description !== undefined) payload.description = patch.description
  if (patch.startDate !== undefined) payload.startdate = patch.startDate
  if (patch.dueDate !== undefined) payload.duedate = patch.dueDate
  if (patch.status !== undefined) payload.status = patch.status
  if (patch.completionDate !== undefined) payload.completiondate = patch.completionDate
  const { error } = await supabase.from('tasks').update(payload).eq('id', id)
  if (error) throw error
}

export function sbListenAllTasks(cb: (rows: Task[]) => void) {
  const channel = supabase.channel('tasks-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, async () => {
      const { data } = await supabase
        .from('tasks')
        .select('id,employeeid,description,startdate,duedate,status,completiondate')
        .order('duedate')
      const mapped = (data ?? []).map((t: any) => ({
        id: t.id,
        employeeId: t.employeeid,
        description: t.description,
        startDate: t.startdate,
        dueDate: t.duedate,
        status: t.status,
        completionDate: t.completiondate,
      })) as Task[]
      cb(mapped)
    })
    .subscribe()
  ;(async () => {
    const { data } = await supabase
      .from('tasks')
      .select('id,employeeid,description,startdate,duedate,status,completiondate')
      .order('duedate')
    const mapped = (data ?? []).map((t: any) => ({
      id: t.id,
      employeeId: t.employeeid,
      description: t.description,
      startDate: t.startdate,
      dueDate: t.duedate,
      status: t.status,
      completionDate: t.completiondate,
    })) as Task[]
    cb(mapped)
  })()
  return () => { supabase.removeChannel(channel) }
}

export async function sbCreateLeave(data: Omit<Leave,'id'>) {
  const payload = {
    employeeid: data.employeeId,
    type: data.type,
    startdate: data.startDate,
    enddate: data.endDate,
    status: data.status,
  }
  const { data: inserted, error } = await supabase.from('leaves').insert(payload).select('id').single()
  if (error) throw error
  return inserted.id as string
}

export async function sbDeleteLeave(id: string) {
  const { error } = await supabase.from('leaves').delete().eq('id', id)
  if (error) throw error
}

export function sbListenAllLeaves(cb: (rows: Leave[]) => void) {
  const channel = supabase.channel('leaves-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'leaves' }, async () => {
      const { data } = await supabase
        .from('leaves')
        .select('id,employeeid,type,startdate,enddate,status')
        .order('startdate', { ascending: false })
      const mapped = (data ?? []).map((l: any) => ({
        id: l.id,
        employeeId: l.employeeid,
        type: l.type,
        startDate: l.startdate,
        endDate: l.enddate,
        status: l.status,
      })) as Leave[]
      cb(mapped)
    })
    .subscribe()
  ;(async () => {
    const { data } = await supabase
      .from('leaves')
      .select('id,employeeid,type,startdate,enddate,status')
      .order('startdate', { ascending: false })
    const mapped = (data ?? []).map((l: any) => ({
      id: l.id,
      employeeId: l.employeeid,
      type: l.type,
      startDate: l.startdate,
      endDate: l.enddate,
      status: l.status,
    })) as Leave[]
    cb(mapped)
  })()
  return () => { supabase.removeChannel(channel) }
}


