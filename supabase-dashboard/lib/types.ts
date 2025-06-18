export interface User {
  id: number
  employee_id: string
  name: string
  login_id: string
  role: "admin" | "employee"
  work_started_at?: string
  work_ended_at?: string
  daily_hours?: number
  created_at?: string
}

export interface Customer {
  id: number
  name: string
  contract_end: string
  is_active: boolean
  created_at: string
}

export interface Task {
  id: number
  customer_name: string
  title: string
  details: string
  status: "completed" | "short_postponed" | "long_postponed"
  created_by_employee_id: string
  created_by_employee_name: string
  completed_by_employee_id?: string
  completed_by_employee_name?: string
  due_date?: string
  created_at: string
  updated_at?: string
  completed_at?: string
}

export interface WorkSession {
  id: number
  employee_id: string
  start_time: string
  end_time?: string
  total_hours?: number
  date: string
}

export interface DailyReport {
  employee_name: string
  employee_id: string
  date: string
  work_start: string
  work_end: string
  total_hours: number
  tasks_completed: number
  tasks_short_postponed: number
  tasks_long_postponed: number
  task_details: Task[]
  clients_served: string[]
}

export interface TaskFilter {
  status?: "all" | "completed" | "short_postponed" | "long_postponed"
  createdBy?: string
  assignedTo?: string
}
