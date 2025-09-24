export type Role = 'Engineer' | 'Manager' | 'HR' | 'Designer' | 'QA' | 'Ops'
export type Department = 'Engineering' | 'Product' | 'HR' | 'Design' | 'QA' | 'Operations'

export interface Employee {
  id: string
  name: string
  role: Role
  department: Department
  joiningDate: string
  email?: string
  remainingLeaves?: number
}

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export interface Task {
  id: string
  employeeId: string
  description: string
  startDate: string
  dueDate: string
  status: TaskStatus
  completionDate?: string
}

export type LeaveStatus = 'Approved' | 'Pending' | 'Rejected'
export type LeaveType = 'Casual' | 'Sick' | 'Paid' | 'Unpaid'

export interface Leave {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  status: LeaveStatus
}

export interface EmployeeKPIs {
  totalTasks: number
  completed: number
  pending: number
  inProgress: number
  overdue: number
  leavesTaken: number
  remainingLeaves: number
}

