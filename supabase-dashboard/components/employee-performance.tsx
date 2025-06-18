"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { supabase, type Employee } from "@/lib/supabase"
import { Clock, CheckCircle, TrendingUp, User } from "lucide-react"

interface EmployeePerformanceData extends Employee {
  completedTasks: number
  pendingTasks: number
  completionRate: number
}

export function EmployeePerformance() {
  const [performanceData, setPerformanceData] = useState<EmployeePerformanceData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPerformanceData()
  }, [])

  const fetchPerformanceData = async () => {
    try {
      // Fetch employees
      const { data: employees, error: empError } = await supabase.from("employees").select("*")

      if (empError) throw empError

      // Fetch tasks for current month
      const currentMonth = new Date().toISOString().slice(0, 7)
      const { data: tasks, error: taskError } = await supabase
        .from("tasks")
        .select("*")
        .gte("created_at", `${currentMonth}-01`)

      if (taskError) throw taskError

      // Calculate performance data
      const performanceData =
        employees?.map((employee) => {
          const employeeTasks = tasks?.filter((task) => task.employee_id === employee.id) || []
          const completedTasks = employeeTasks.filter((task) => task.completed).length
          const pendingTasks = employeeTasks.filter((task) => !task.completed).length
          const totalTasks = employeeTasks.length
          const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

          return {
            ...employee,
            completedTasks,
            pendingTasks,
            completionRate,
          }
        }) || []

      setPerformanceData(performanceData)
    } catch (error) {
      console.error("Error fetching performance data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">جاري تحميل بيانات الأداء...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">أداء الموظفين</h2>
        <p className="text-gray-600">تقرير مفصل عن أداء كل موظف خلال الشهر الحالي</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {performanceData.map((employee) => (
          <Card key={employee.id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{employee.name}</CardTitle>
                    <CardDescription>@{employee.username}</CardDescription>
                  </div>
                </div>
                <Badge
                  className={
                    employee.completionRate >= 80
                      ? "bg-green-100 text-green-800"
                      : employee.completionRate >= 60
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                  }
                >
                  {employee.completionRate}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Hours Worked */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">ساعات العمل</span>
                </div>
                <span className="text-lg font-bold">{employee.hours_worked || 0} ساعة</span>
              </div>

              {/* Tasks Completed */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">المهام المكتملة</span>
                </div>
                <span className="text-lg font-bold text-green-600">{employee.completedTasks}</span>
              </div>

              {/* Pending Tasks */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                  <span className="text-sm font-medium">المهام المعلقة</span>
                </div>
                <span className="text-lg font-bold text-orange-600">{employee.pendingTasks}</span>
              </div>

              {/* Completion Rate Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>معدل الإنجاز</span>
                  <span>{employee.completionRate}%</span>
                </div>
                <Progress value={employee.completionRate} className="h-2" />
              </div>

              {/* Monthly Tasks */}
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">إجمالي المهام الشهرية</span>
                  <span className="font-semibold">{employee.monthly_tasks || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {performanceData.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">لا توجد بيانات أداء متاحة</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
