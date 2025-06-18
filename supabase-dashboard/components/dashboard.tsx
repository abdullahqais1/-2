"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"
import { supabase } from "@/lib/supabase"
import { Users, UserCheck, UserX, Clock, CheckCircle, LogOut, BarChart3, TrendingUp } from "lucide-react"
import { CustomerManagement } from "./customer-management"
import { EmployeeManagement } from "./employee-management"
import { EmployeePerformance } from "./employee-performance"

interface DashboardStats {
  totalCustomers: number
  activeCustomers: number
  expiredCustomers: number
  totalEmployees: number
  totalHours: number
  monthlyTasks: number
}

export function Dashboard() {
  const { user, logout, isAdmin } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    activeCustomers: 0,
    expiredCustomers: 0,
    totalEmployees: 0,
    totalHours: 0,
    monthlyTasks: 0,
  })
  const [activeTab, setActiveTab] = useState("dashboard")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      // Fetch customers
      const { data: customers } = await supabase.from("customers").select("*")

      // Fetch employees
      const { data: employees } = await supabase.from("employees").select("*")

      // Fetch tasks for current month
      const currentMonth = new Date().toISOString().slice(0, 7)
      const { data: tasks } = await supabase.from("tasks").select("*").gte("created_at", `${currentMonth}-01`)

      const now = new Date()
      const activeCustomers = customers?.filter((c) => new Date(c.contract_end) > now).length || 0
      const expiredCustomers = customers?.filter((c) => new Date(c.contract_end) <= now).length || 0
      const totalHours = employees?.reduce((sum, emp) => sum + (emp.hours_worked || 0), 0) || 0
      const completedTasks = tasks?.filter((t) => t.completed).length || 0

      setStats({
        totalCustomers: customers?.length || 0,
        activeCustomers,
        expiredCustomers,
        totalEmployees: employees?.length || 0,
        totalHours,
        monthlyTasks: completedTasks,
      })
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    description,
  }: {
    title: string
    value: number
    icon: any
    color: string
    description: string
  }) => (
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 space-x-reverse">
              <h1 className="text-xl font-bold text-gray-900">مرحباً، {user?.name}</h1>
              {isAdmin && <Badge className="bg-blue-100 text-blue-800">مدير</Badge>}
            </div>
            <Button onClick={logout} variant="outline" size="sm">
              <LogOut className="h-4 w-4 ml-2" />
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 space-x-reverse">
            {[
              { id: "dashboard", label: "لوحة التحكم", icon: BarChart3 },
              ...(isAdmin
                ? [
                    { id: "customers", label: "إدارة العملاء", icon: Users },
                    { id: "employees", label: "إدارة الموظفين", icon: UserCheck },
                  ]
                : []),
              { id: "performance", label: "أداء الموظفين", icon: TrendingUp },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <tab.icon className="h-4 w-4 ml-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* Customer Metrics */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">إحصائيات العملاء</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                  title="إجمالي العملاء"
                  value={stats.totalCustomers}
                  icon={Users}
                  color="bg-blue-500"
                  description="العدد الكلي للعملاء"
                />
                <StatCard
                  title="العملاء النشطون"
                  value={stats.activeCustomers}
                  icon={UserCheck}
                  color="bg-green-500"
                  description="عقود سارية المفعول"
                />
                <StatCard
                  title="عقود منتهية"
                  value={stats.expiredCustomers}
                  icon={UserX}
                  color="bg-red-500"
                  description="تحتاج إلى تجديد"
                />
              </div>
            </div>

            {/* Employee Metrics */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">إحصائيات الموظفين</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                  title="إجمالي الموظفين"
                  value={stats.totalEmployees}
                  icon={Users}
                  color="bg-purple-500"
                  description="العدد الكلي للموظفين"
                />
                <StatCard
                  title="ساعات العمل"
                  value={stats.totalHours}
                  icon={Clock}
                  color="bg-orange-500"
                  description="إجمالي الساعات هذا الشهر"
                />
                <StatCard
                  title="المهام المكتملة"
                  value={stats.monthlyTasks}
                  icon={CheckCircle}
                  color="bg-teal-500"
                  description="المهام المنجزة هذا الشهر"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "customers" && isAdmin && <CustomerManagement onStatsUpdate={fetchStats} />}

        {activeTab === "employees" && isAdmin && <EmployeeManagement onStatsUpdate={fetchStats} />}

        {activeTab === "performance" && <EmployeePerformance />}
      </main>
    </div>
  )
}
