import { createClient } from "@supabase/supabase-js"
import type { Task, DailyReport } from "./types"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Authentication functions
export const authenticateUser = async (loginId: string) => {
  // Admin login with ID "7"
  if (loginId === "7") {
    return {
      id: 0,
      employee_id: "ADMIN",
      name: "Administrator",
      login_id: "7",
      role: "admin" as const,
    }
  }

  // Employee login with IDs 1-6
  const { data, error } = await supabase.from("employees").select("*").eq("login_id", loginId).single()

  if (error || !data) return null

  return {
    ...data,
    role: "employee" as const,
  }
}

// Employee management functions
export const createEmployee = async (employeeData: {
  employee_id: string
  name: string
  login_id: string
}) => {
  const { data, error } = await supabase.from("employees").insert([employeeData]).select().single()

  return { data, error }
}

export const updateEmployee = async (
  id: number,
  employeeData: {
    employee_id: string
    name: string
    login_id: string
  },
) => {
  const { data, error } = await supabase.from("employees").update(employeeData).eq("id", id).select().single()

  return { data, error }
}

export const deleteEmployee = async (id: number) => {
  const { error } = await supabase.from("employees").delete().eq("id", id)
  return { error }
}

export const getAllEmployees = async () => {
  const { data, error } = await supabase.from("employees").select("*").order("created_at", { ascending: false })
  return { data: data || [], error }
}

// Work session functions
export const startWorkSession = async (employeeId: string) => {
  const today = new Date().toISOString().split("T")[0]
  const startTime = new Date().toISOString()

  const { data, error } = await supabase
    .from("work_sessions")
    .insert([
      {
        employee_id: employeeId,
        start_time: startTime,
        date: today,
      },
    ])
    .select()
    .single()

  return { data, error }
}

export const endWorkSession = async (employeeId: string) => {
  const today = new Date().toISOString().split("T")[0]
  const endTime = new Date().toISOString()

  // Find today's work session
  const { data: session, error: findError } = await supabase
    .from("work_sessions")
    .select("*")
    .eq("employee_id", employeeId)
    .eq("date", today)
    .is("end_time", null)
    .single()

  if (findError || !session) return { data: null, error: findError }

  // Calculate total hours
  const startTime = new Date(session.start_time)
  const endTimeDate = new Date(endTime)
  const totalHours = (endTimeDate.getTime() - startTime.getTime()) / (1000 * 60 * 60)

  const { data, error } = await supabase
    .from("work_sessions")
    .update({
      end_time: endTime,
      total_hours: Math.round(totalHours * 100) / 100,
    })
    .eq("id", session.id)
    .select()
    .single()

  return { data, error }
}

// Enhanced task functions with filtering
export const getTasks = async (filters?: {
  employeeId?: string
  status?: string
  createdBy?: string
}) => {
  let query = supabase.from("tasks").select("*")

  if (filters?.employeeId) {
    query = query.or(
      `created_by_employee_id.eq.${filters.employeeId},completed_by_employee_id.eq.${filters.employeeId}`,
    )
  }

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status)
  }

  if (filters?.createdBy) {
    query = query.eq("created_by_employee_id", filters.createdBy)
  }

  const { data, error } = await query.order("created_at", { ascending: false })
  return { data: data || [], error }
}

export const createTask = async (task: Omit<Task, "id" | "created_at">) => {
  const { data, error } = await supabase
    .from("tasks")
    .insert([
      {
        ...task,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single()

  return { data, error }
}

export const updateTask = async (taskId: number, updates: Partial<Task>) => {
  const { data, error } = await supabase
    .from("tasks")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId)
    .select()
    .single()

  return { data, error }
}

export const markTaskAsCompleted = async (
  taskId: number,
  completedByEmployeeId: string,
  completedByEmployeeName: string,
) => {
  const { data, error } = await supabase
    .from("tasks")
    .update({
      status: "completed",
      completed_by_employee_id: completedByEmployeeId,
      completed_by_employee_name: completedByEmployeeName,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId)
    .select()
    .single()

  return { data, error }
}

// Customer functions
export const getAllCustomers = async () => {
  const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false })
  return { data: data || [], error }
}

export const createCustomer = async (customerData: {
  name: string
  contract_end: string
}) => {
  const { data, error } = await supabase
    .from("customers")
    .insert([
      {
        ...customerData,
        is_active: new Date(customerData.contract_end) > new Date(),
      },
    ])
    .select()
    .single()

  return { data, error }
}

// Work sessions
export const getAllWorkSessions = async () => {
  const { data, error } = await supabase.from("work_sessions").select("*").order("created_at", { ascending: false })
  return { data: data || [], error }
}

// Enhanced report generation
export const generateDailyReport = async (employeeId: string, date: string): Promise<DailyReport | null> => {
  try {
    // Get employee info
    const { data: employee } = await supabase.from("employees").select("*").eq("employee_id", employeeId).single()

    if (!employee) return null

    // Get work session for the date
    const { data: workSession } = await supabase
      .from("work_sessions")
      .select("*")
      .eq("employee_id", employeeId)
      .eq("date", date)
      .single()

    // Get tasks for the date (created or completed by this employee)
    const { data: tasks } = await supabase
      .from("tasks")
      .select("*")
      .or(`created_by_employee_id.eq.${employeeId},completed_by_employee_id.eq.${employeeId}`)
      .gte("created_at", `${date}T00:00:00`)
      .lt("created_at", `${date}T23:59:59`)

    const tasksData = tasks || []
    const completedTasks = tasksData.filter((t) => t.status === "completed").length
    const shortPostponedTasks = tasksData.filter((t) => t.status === "short_postponed").length
    const longPostponedTasks = tasksData.filter((t) => t.status === "long_postponed").length

    // Get unique clients served
    const clientsServed = [...new Set(tasksData.map((t) => t.customer_name))]

    return {
      employee_name: employee.name,
      employee_id: employeeId,
      date,
      work_start: workSession?.start_time ? new Date(workSession.start_time).toLocaleTimeString() : "Not started",
      work_end: workSession?.end_time ? new Date(workSession.end_time).toLocaleTimeString() : "Not ended",
      total_hours: workSession?.total_hours || 0,
      tasks_completed: completedTasks,
      tasks_short_postponed: shortPostponedTasks,
      tasks_long_postponed: longPostponedTasks,
      task_details: tasksData,
      clients_served: clientsServed,
    }
  } catch (error) {
    console.error("Error generating report:", error)
    return null
  }
}

// Analytics functions for admin reports
export const getTaskAnalytics = async () => {
  const { data: tasks } = await supabase.from("tasks").select("*")
  const { data: employees } = await supabase.from("employees").select("*")

  if (!tasks || !employees) return null

  // Task status distribution
  const statusDistribution = {
    completed: tasks.filter((t) => t.status === "completed").length,
    short_postponed: tasks.filter((t) => t.status === "short_postponed").length,
    long_postponed: tasks.filter((t) => t.status === "long_postponed").length,
  }

  // Employee performance
  const employeePerformance = employees.map((emp) => {
    const createdTasks = tasks.filter((t) => t.created_by_employee_id === emp.employee_id)
    const completedTasks = tasks.filter((t) => t.completed_by_employee_id === emp.employee_id)

    return {
      employee_name: emp.name,
      employee_id: emp.employee_id,
      tasks_created: createdTasks.length,
      tasks_completed: completedTasks.length,
      completion_rate: createdTasks.length > 0 ? Math.round((completedTasks.length / createdTasks.length) * 100) : 0,
    }
  })

  // Monthly task trends
  const monthlyTrends = tasks.reduce(
    (acc, task) => {
      const month = new Date(task.created_at).toISOString().slice(0, 7)
      acc[month] = (acc[month] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return {
    statusDistribution,
    employeePerformance,
    monthlyTrends,
    totalTasks: tasks.length,
  }
}

// Excel export function - simplified version without XLSX dependency
export const exportTasksToExcel = (tasks: Task[], employeeName: string) => {
  const csvContent = [
    "Task ID,Customer Name,Task Title,Task Details,Status,Created By,Completed By,Due Date,Created Date,Completed Date",
    ...tasks.map((task) =>
      [
        task.id,
        `"${task.customer_name}"`,
        `"${task.title}"`,
        `"${task.details}"`,
        task.status.replace("_", " ").toUpperCase(),
        `"${task.created_by_employee_name}"`,
        `"${task.completed_by_employee_name || "Not completed"}"`,
        task.due_date || "No due date",
        new Date(task.created_at).toLocaleDateString(),
        task.completed_at ? new Date(task.completed_at).toLocaleDateString() : "Not completed",
      ].join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `${employeeName}_Tasks_${new Date().toISOString().split("T")[0]}.csv`
  link.click()
}
