"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  getTasks,
  createTask,
  updateTask,
  markTaskAsCompleted,
  startWorkSession,
  endWorkSession,
  generateDailyReport,
  exportTasksToExcel,
  getAllEmployees,
} from "@/lib/supabase-client"
import type { User, Task, DailyReport } from "@/lib/types"
import { useTheme } from "@/components/theme-provider"
import {
  Plus,
  CheckCircle,
  Clock,
  AlertTriangle,
  Edit,
  LogOut,
  Save,
  Download,
  Play,
  Square,
  FileText,
  Copy,
  MessageCircle,
  Filter,
  Sun,
  Moon,
  Calendar,
  UserIcon,
} from "lucide-react"

interface EmployeeDashboardProps {
  user: User
  onLogout: () => void
}

export function EmployeeDashboard({ user, onLogout }: EmployeeDashboardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [allEmployees, setAllEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [workStarted, setWorkStarted] = useState(false)
  const [workSession, setWorkSession] = useState<any>(null)
  const { theme, setTheme } = useTheme()

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [createdByFilter, setCreatedByFilter] = useState<string>("all")

  // Task form states
  const [showAddTask, setShowAddTask] = useState(false)
  const [showEditTask, setShowEditTask] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskForm, setTaskForm] = useState({
    customer_name: "",
    title: "",
    details: "",
    status: "completed" as "completed" | "short_postponed" | "long_postponed",
    due_date: "",
  })

  // Report states
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null)
  const [showReport, setShowReport] = useState(false)

  useEffect(() => {
    loadData()
    loadEmployees()
    checkWorkStatus()
  }, [])

  useEffect(() => {
    loadFilteredTasks()
  }, [statusFilter, createdByFilter])

  const loadData = async () => {
    try {
      const { data: tasksData } = await getTasks({ employeeId: user.employee_id })
      setTasks(tasksData)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadEmployees = async () => {
    try {
      const { data: employeesData } = await getAllEmployees()
      setAllEmployees(employeesData)
    } catch (error) {
      console.error("Error loading employees:", error)
    }
  }

  const loadFilteredTasks = async () => {
    try {
      const filters: any = { employeeId: user.employee_id }

      if (statusFilter !== "all") {
        filters.status = statusFilter
      }

      if (createdByFilter !== "all") {
        filters.createdBy = createdByFilter
      }

      const { data: tasksData } = await getTasks(filters)
      setTasks(tasksData)
    } catch (error) {
      console.error("Error loading filtered tasks:", error)
    }
  }

  const checkWorkStatus = () => {
    const today = new Date().toISOString().split("T")[0]
    const workStartTime = localStorage.getItem(`work_start_${user.employee_id}_${today}`)
    setWorkStarted(!!workStartTime)
  }

  const handleStartWork = async () => {
    try {
      const { data, error } = await startWorkSession(user.employee_id)
      if (!error && data) {
        setWorkStarted(true)
        setWorkSession(data)
        const today = new Date().toISOString().split("T")[0]
        localStorage.setItem(`work_start_${user.employee_id}_${today}`, data.start_time)
      }
    } catch (error) {
      console.error("Error starting work:", error)
    }
  }

  const handleEndWork = async () => {
    try {
      const { data, error } = await endWorkSession(user.employee_id)
      if (!error && data) {
        setWorkStarted(false)
        setWorkSession(data)
        const today = new Date().toISOString().split("T")[0]
        localStorage.removeItem(`work_start_${user.employee_id}_${today}`)

        // Auto-generate report when ending work
        await generateReport()
      }
    } catch (error) {
      console.error("Error ending work:", error)
    }
  }

  const handleAddTask = async () => {
    if (!taskForm.customer_name || !taskForm.title || !taskForm.details) return

    try {
      const newTask = {
        ...taskForm,
        created_by_employee_id: user.employee_id,
        created_by_employee_name: user.name,
        due_date: taskForm.due_date || undefined,
      }

      const { data, error } = await createTask(newTask)
      if (!error && data) {
        setTasks([data, ...tasks])
        setTaskForm({ customer_name: "", title: "", details: "", status: "completed", due_date: "" })
        setShowAddTask(false)
      }
    } catch (error) {
      console.error("Error adding task:", error)
    }
  }

  const handleEditTask = async () => {
    if (!editingTask) return

    try {
      const { data, error } = await updateTask(editingTask.id, {
        ...taskForm,
        due_date: taskForm.due_date || undefined,
      })
      if (!error && data) {
        setTasks(tasks.map((t) => (t.id === editingTask.id ? data : t)))
        setShowEditTask(false)
        setEditingTask(null)
        setTaskForm({ customer_name: "", title: "", details: "", status: "completed", due_date: "" })
      }
    } catch (error) {
      console.error("Error updating task:", error)
    }
  }

  const handleMarkAsCompleted = async (taskId: number) => {
    try {
      const { data, error } = await markTaskAsCompleted(taskId, user.employee_id, user.name)
      if (!error && data) {
        setTasks(tasks.map((t) => (t.id === taskId ? data : t)))
      }
    } catch (error) {
      console.error("Error marking task as completed:", error)
    }
  }

  const openEditDialog = (task: Task) => {
    setEditingTask(task)
    setTaskForm({
      customer_name: task.customer_name || "",
      title: task.title || "",
      details: task.details || "",
      status: task.status || "completed",
      due_date: task.due_date || "",
    })
    setShowEditTask(true)
  }

  const handleExportTasks = () => {
    exportTasksToExcel(tasks, user.name)
  }

  const generateReport = async () => {
    const today = new Date().toISOString().split("T")[0]
    const report = await generateDailyReport(user.employee_id, today)
    if (report) {
      setDailyReport(report)
      setShowReport(true)
    }
  }

  const copyReportToClipboard = () => {
    if (!dailyReport) return

    const reportText = `
📊 Daily Work Report - ${dailyReport.date}

👤 Employee: ${dailyReport.employee_name} (ID: ${dailyReport.employee_id})
⏰ Work Start: ${dailyReport.work_start}
⏰ Work End: ${dailyReport.work_end}
⏱️ Total Hours: ${dailyReport.total_hours} hours

📈 Task Summary:
✅ Completed Tasks: ${dailyReport.tasks_completed}
⏳ Short-term Postponed: ${dailyReport.tasks_short_postponed}
📅 Long-term Postponed: ${dailyReport.tasks_long_postponed}

🏢 Clients Served: ${dailyReport.clients_served.join(", ")}

📋 Task Details:
${dailyReport.task_details
  .map(
    (task, index) =>
      `${index + 1}. ${task.title} (${task.customer_name}) - Status: ${task.status.replace("_", " ").toUpperCase()}${
        task.due_date ? ` - Due: ${new Date(task.due_date).toLocaleDateString()}` : ""
      }`,
  )
  .join("\n")}
    `.trim()

    navigator.clipboard.writeText(reportText)
    alert("Report copied to clipboard! You can now paste it in WhatsApp.")
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">Completed</Badge>
      case "short_postponed":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
            Short-term Pending
          </Badge>
        )
      case "long_postponed":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">Long-term Pending</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTaskStats = () => {
    const completed = tasks.filter((t) => t.status === "completed").length
    const shortPostponed = tasks.filter((t) => t.status === "short_postponed").length
    const longPostponed = tasks.filter((t) => t.status === "long_postponed").length
    return { completed, shortPostponed, longPostponed, total: tasks.length }
  }

  const stats = getTaskStats()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tasks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Welcome, {user.name}</h1>
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                Employee ID: {user.employee_id} | Login ID: {user.login_id}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <Button variant="outline" size="sm" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>

              {/* Work Start/End Buttons */}
              <div className="flex items-center space-x-2">
                {!workStarted ? (
                  <Button onClick={handleStartWork} className="bg-green-600 hover:bg-green-700">
                    <Play className="h-4 w-4 mr-2" />
                    Start Work
                  </Button>
                ) : (
                  <Button onClick={handleEndWork} className="bg-red-600 hover:bg-red-700">
                    <Square className="h-4 w-4 mr-2" />
                    End Work
                  </Button>
                )}
                <Button onClick={generateReport} variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>
              <Button onClick={onLogout} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tasks</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
                    <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Short Pending</p>
                    <p className="text-3xl font-bold text-yellow-600">{stats.shortPostponed}</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Long Pending</p>
                    <p className="text-3xl font-bold text-red-600">{stats.longPostponed}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Task Management */}
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-2xl font-bold">Task Management</CardTitle>
                  <CardDescription className="text-lg">Manage your daily tasks and activities</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleExportTasks} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export to CSV
                  </Button>
                  <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add New Task
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Task</DialogTitle>
                        <DialogDescription>Enter the details for your new task</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="customer_name">Customer Name</Label>
                          <Input
                            id="customer_name"
                            value={taskForm.customer_name}
                            onChange={(e) => setTaskForm({ ...taskForm, customer_name: e.target.value })}
                            placeholder="Enter customer name directly"
                          />
                        </div>
                        <div>
                          <Label htmlFor="title">Task Title</Label>
                          <Input
                            id="title"
                            value={taskForm.title}
                            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                            placeholder="Enter task title"
                          />
                        </div>
                        <div>
                          <Label htmlFor="details">Task Details</Label>
                          <Textarea
                            id="details"
                            value={taskForm.details}
                            onChange={(e) => setTaskForm({ ...taskForm, details: e.target.value })}
                            placeholder="Enter detailed task description"
                            rows={3}
                          />
                        </div>
                        <div>
                          <Label htmlFor="status">Task Status</Label>
                          <Select
                            value={taskForm.status}
                            onValueChange={(value: any) => setTaskForm({ ...taskForm, status: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select task status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="short_postponed">Short-Term Postponed</SelectItem>
                              <SelectItem value="long_postponed">Long-Term Postponed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {(taskForm.status === "long_postponed" || taskForm.status === "short_postponed") && (
                          <div>
                            <Label htmlFor="due_date">Due Date</Label>
                            <Input
                              id="due_date"
                              type="date"
                              value={taskForm.due_date}
                              onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                            />
                          </div>
                        )}
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" onClick={() => setShowAddTask(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleAddTask}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Task
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex space-x-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tasks</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="short_postponed">Short-term Pending</SelectItem>
                      <SelectItem value="long_postponed">Long-term Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <UserIcon className="h-4 w-4 text-gray-500" />
                  <Select value={createdByFilter} onValueChange={setCreatedByFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by creator" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Creators</SelectItem>
                      {allEmployees.map((emp) => (
                        <SelectItem key={emp.employee_id} value={emp.employee_id}>
                          {emp.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">Customer Name</TableHead>
                      <TableHead className="font-bold">Task Title</TableHead>
                      <TableHead className="font-bold">Details</TableHead>
                      <TableHead className="font-bold">Status</TableHead>
                      <TableHead className="font-bold">Created By</TableHead>
                      <TableHead className="font-bold">Completed By</TableHead>
                      <TableHead className="font-bold">Due Date</TableHead>
                      <TableHead className="font-bold">Created Date</TableHead>
                      <TableHead className="font-bold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tasks.map((task) => (
                      <TableRow key={task.id}>
                        <TableCell className="font-semibold">{task.customer_name}</TableCell>
                        <TableCell className="font-medium">{task.title}</TableCell>
                        <TableCell className="max-w-xs truncate">{task.details}</TableCell>
                        <TableCell>{getStatusBadge(task.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <UserIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{task.created_by_employee_name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {task.completed_by_employee_name ? (
                            <div className="flex items-center space-x-2">
                              <CheckCircle className="h-4 w-4 text-green-500" />
                              <span className="text-sm">{task.completed_by_employee_name}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">Not completed</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {task.due_date ? (
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span className="text-sm">{new Date(task.due_date).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">No due date</span>
                          )}
                        </TableCell>
                        <TableCell>{new Date(task.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => openEditDialog(task)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            {task.status !== "completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkAsCompleted(task.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {tasks.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">
                    No tasks available. Add your first task to get started!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Task Dialog */}
      <Dialog open={showEditTask} onOpenChange={setShowEditTask}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>Modify the task details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit_customer_name">Customer Name</Label>
              <Input
                id="edit_customer_name"
                value={taskForm.customer_name}
                onChange={(e) => setTaskForm({ ...taskForm, customer_name: e.target.value })}
                placeholder="Enter customer name"
              />
            </div>
            <div>
              <Label htmlFor="edit_title">Task Title</Label>
              <Input
                id="edit_title"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                placeholder="Enter task title"
              />
            </div>
            <div>
              <Label htmlFor="edit_details">Task Details</Label>
              <Textarea
                id="edit_details"
                value={taskForm.details}
                onChange={(e) => setTaskForm({ ...taskForm, details: e.target.value })}
                placeholder="Enter detailed task description"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="edit_status">Task Status</Label>
              <Select
                value={taskForm.status}
                onValueChange={(value: any) => setTaskForm({ ...taskForm, status: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select task status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="short_postponed">Short-Term Postponed</SelectItem>
                  <SelectItem value="long_postponed">Long-Term Postponed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(taskForm.status === "long_postponed" || taskForm.status === "short_postponed") && (
              <div>
                <Label htmlFor="edit_due_date">Due Date</Label>
                <Input
                  id="edit_due_date"
                  type="date"
                  value={taskForm.due_date}
                  onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                />
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowEditTask(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditTask}>
                <Save className="h-4 w-4 mr-2" />
                Update Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced Daily Report Dialog */}
      <Dialog open={showReport} onOpenChange={setShowReport}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Comprehensive Daily Work Report</DialogTitle>
            <DialogDescription>Your complete daily work summary with client and task details</DialogDescription>
          </DialogHeader>
          {dailyReport && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold">Employee: {dailyReport.employee_name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">ID: {dailyReport.employee_id}</p>
                </div>
                <div>
                  <p className="font-semibold">Date: {dailyReport.date}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Hours: {dailyReport.total_hours}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold">Work Start: {dailyReport.work_start}</p>
                </div>
                <div>
                  <p className="font-semibold">Work End: {dailyReport.work_end}</p>
                </div>
              </div>

              {/* Clients Served */}
              <div>
                <h4 className="font-semibold mb-2">Clients Served ({dailyReport.clients_served.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {dailyReport.clients_served.map((client, index) => (
                    <Badge key={index} variant="outline">
                      {client}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{dailyReport.tasks_completed}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">{dailyReport.tasks_short_postponed}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Short Postponed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{dailyReport.tasks_long_postponed}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Long Postponed</p>
                </div>
              </div>

              {/* Task Details by Category */}
              <div className="space-y-4">
                <h4 className="font-semibold">Task Details</h4>

                {/* Completed Tasks */}
                {dailyReport.task_details.filter((t) => t.status === "completed").length > 0 && (
                  <div>
                    <h5 className="font-medium text-green-600 mb-2">✅ Completed Tasks</h5>
                    <div className="space-y-2">
                      {dailyReport.task_details
                        .filter((t) => t.status === "completed")
                        .map((task, index) => (
                          <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <p className="font-medium">{task.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Client: {task.customer_name} | Created by: {task.created_by_employee_name}
                              {task.completed_by_employee_name && ` | Completed by: ${task.completed_by_employee_name}`}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Short-term Postponed Tasks */}
                {dailyReport.task_details.filter((t) => t.status === "short_postponed").length > 0 && (
                  <div>
                    <h5 className="font-medium text-yellow-600 mb-2">⏳ Short-term Postponed Tasks</h5>
                    <div className="space-y-2">
                      {dailyReport.task_details
                        .filter((t) => t.status === "short_postponed")
                        .map((task, index) => (
                          <div key={index} className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                            <p className="font-medium">{task.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Client: {task.customer_name} | Created by: {task.created_by_employee_name}
                              {task.due_date && ` | Due: ${new Date(task.due_date).toLocaleDateString()}`}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Long-term Postponed Tasks */}
                {dailyReport.task_details.filter((t) => t.status === "long_postponed").length > 0 && (
                  <div>
                    <h5 className="font-medium text-red-600 mb-2">📅 Long-term Postponed Tasks</h5>
                    <div className="space-y-2">
                      {dailyReport.task_details
                        .filter((t) => t.status === "long_postponed")
                        .map((task, index) => (
                          <div key={index} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                            <p className="font-medium">{task.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Client: {task.customer_name} | Created by: {task.created_by_employee_name}
                              {task.due_date && ` | Due: ${new Date(task.due_date).toLocaleDateString()}`}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2">
                <Button onClick={copyReportToClipboard} variant="outline">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Report
                </Button>
                <Button
                  onClick={() =>
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent("Daily Work Report - Please check the copied message")}`,
                    )
                  }
                  className="bg-green-600 hover:bg-green-700"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Send to WhatsApp
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
