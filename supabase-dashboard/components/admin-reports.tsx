"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getTaskAnalytics } from "@/lib/supabase-client"
import { BarChart3, TrendingUp, Users, CheckCircle, Clock, AlertTriangle } from "lucide-react"

export function AdminReports() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      const data = await getTaskAnalytics()
      setAnalytics(data)
    } catch (error) {
      console.error("Error loading analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading analytics...</p>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No analytics data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reports & Analytics</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Comprehensive insights into task management and employee performance
        </p>
      </div>

      {/* Task Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Tasks</p>
                <p className="text-3xl font-bold text-green-600">{analytics.statusDistribution.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Short-term Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{analytics.statusDistribution.short_postponed}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Long-term Pending</p>
                <p className="text-3xl font-bold text-red-600">{analytics.statusDistribution.long_postponed}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Performance Chart */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Employee Performance Overview
          </CardTitle>
          <CardDescription>Task creation and completion statistics for each employee</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {analytics.employeePerformance.map((employee: any, index: number) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{employee.employee_name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">ID: {employee.employee_id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Created: {employee.tasks_created} | Completed: {employee.tasks_completed}
                    </p>
                    <Badge
                      className={
                        employee.completion_rate >= 80
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                          : employee.completion_rate >= 60
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                      }
                    >
                      {employee.completion_rate}% completion rate
                    </Badge>
                  </div>
                </div>
                <Progress value={employee.completion_rate} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trends */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Monthly Task Trends
          </CardTitle>
          <CardDescription>Task creation trends over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(analytics.monthlyTrends)
              .sort(([a], [b]) => b.localeCompare(a))
              .slice(0, 6)
              .map(([month, count]) => (
                <div key={month} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-16 text-sm font-medium text-gray-600 dark:text-gray-400">
                      {new Date(month + "-01").toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    </div>
                    <div className="flex-1">
                      <Progress value={((count as number) / analytics.totalTasks) * 100} className="h-2" />
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{count as number} tasks</div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Summary Statistics</CardTitle>
          <CardDescription>Overall system performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{analytics.totalTasks}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {Math.round((analytics.statusDistribution.completed / analytics.totalTasks) * 100)}%
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{analytics.employeePerformance.length}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Employees</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {Math.round(
                  analytics.employeePerformance.reduce((sum: number, emp: any) => sum + emp.completion_rate, 0) /
                    analytics.employeePerformance.length,
                )}
                %
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Performance</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
