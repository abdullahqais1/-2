"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authenticateUser } from "@/lib/supabase-client"
import type { User } from "@/lib/types"
import { LogIn, BadgeIcon as IdCard } from "lucide-react"

interface LoginPageProps {
  onLogin: (user: User) => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [loginId, setLoginId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const user = await authenticateUser(loginId)

      if (!user) {
        setError("Invalid Login ID. Please use IDs 1-6 for employees or 7 for admin.")
        return
      }

      onLogin(user)
    } catch (error) {
      setError("Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <IdCard className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Employee Management System</CardTitle>
          <CardDescription className="text-lg">Enter your Login ID to access the system</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="loginId">Login ID</Label>
              <Input
                id="loginId"
                value={loginId || ""}
                onChange={(e) => setLoginId(e.target.value || "")}
                placeholder="Enter your Login ID (1-6 for employees, 7 for admin)"
                className="text-center text-lg"
                required
              />
            </div>
            {error && <div className="text-red-600 text-center text-sm bg-red-50 p-2 rounded">{error}</div>}
            <Button type="submit" className="w-full text-lg py-6" disabled={loading}>
              {loading ? (
                "Logging in..."
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" />
                  Login
                </>
              )}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600">
            <p className="font-semibold mb-2">Login Credentials:</p>
            <div className="bg-gray-50 p-3 rounded">
              <p className="mb-1">Employees: 1, 2, 3, 4, 5, 6</p>
              <p>Administrator: 7</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
