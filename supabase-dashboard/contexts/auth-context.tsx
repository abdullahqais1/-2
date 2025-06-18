"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase, type Employee } from "@/lib/supabase"

interface AuthContextType {
  user: Employee | null
  login: (password: string) => Promise<boolean>
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Employee | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      const userData = JSON.parse(savedUser)
      setUser(userData)
      setIsAdmin(userData.username === "admin")
    }
  }, [])

  const login = async (password: string): Promise<boolean> => {
    try {
      // Admin login
      if (password === "admin") {
        const adminUser = {
          id: 0,
          name: "المدير",
          username: "admin",
          password: "admin",
          hours_worked: 0,
          monthly_tasks: 0,
          created_at: new Date().toISOString(),
        }
        setUser(adminUser)
        setIsAdmin(true)
        localStorage.setItem("currentUser", JSON.stringify(adminUser))
        return true
      }

      // Employee login with simple password (1, 2, 3, etc.)
      const { data: employees, error } = await supabase.from("employees").select("*").eq("password", password).single()

      if (error || !employees) {
        return false
      }

      setUser(employees)
      setIsAdmin(false)
      localStorage.setItem("currentUser", JSON.stringify(employees))
      return true
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    setIsAdmin(false)
    localStorage.removeItem("currentUser")
  }

  return <AuthContext.Provider value={{ user, login, logout, isAdmin }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
