import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Customer = {
  id: number
  name: string
  contract_end: string
  is_active: boolean
  created_at: string
}

export type Employee = {
  id: number
  name: string
  username: string
  password: string
  hours_worked: number
  monthly_tasks: number
  created_at: string
}

export type Task = {
  id: number
  employee_id: number
  customer_id: number
  title: string
  completed: boolean
  hours_spent: number
  created_at: string
}
