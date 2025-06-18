"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { LogIn, Database } from "lucide-react"

export function Login() {
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { login } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const success = await login(password)

    if (!success) {
      setError("كلمة المرور غير صحيحة")
    }

    setLoading(false)
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4"
      dir="rtl"
    >
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Database className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">نظام إدارة الموظفين والعملاء</CardTitle>
          <CardDescription className="text-lg">قم بإدخال كلمة المرور للدخول إلى النظام</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور (1, 2, 3... أو admin)"
                className="text-center text-lg"
                required
              />
            </div>
            {error && <div className="text-red-600 text-center text-sm">{error}</div>}
            <Button type="submit" className="w-full text-lg py-6" disabled={loading}>
              {loading ? (
                "جاري تسجيل الدخول..."
              ) : (
                <>
                  <LogIn className="ml-2 h-5 w-5" />
                  تسجيل الدخول
                </>
              )}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>كلمات المرور:</p>
            <p>المدير: admin</p>
            <p>الموظفين: 1, 2, 3, 4...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
