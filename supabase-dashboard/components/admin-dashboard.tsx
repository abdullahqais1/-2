"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getAllCustomers,
  createCustomer,
  getTasks,
  getAllWorkSessions,
} from "@/lib/supabase-client"
import { AdminReports } from "@/components/admin-reports"
import type { User } from "@/lib/types"
import { useTheme } from "@/components/theme-provider"
import {
  Users,
  UserCheck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  BarChart3,
  LogOut,
  BadgeIcon as IdCard,
  Sun,
  Moon,
} from "lucide-react"

interface AdminDashboardProps {
  user: User
  onLogout: () => void
}

export function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [employees, setEmployees] = useState<User[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [workSessions, setWorkSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { theme, setTheme } = useTheme()

  // Employee form states
  const [showAddEmployee, setShowAddEmployee] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null)
  const [employeeForm, setEmployeeForm] = useState({
    employee_id: "",
    name: "",
    login_id: "",
  })

  // Customer form states
  const [showAddCustomer, setShowAddCustomer] = useState(false)
  const [customerForm, setCustomerForm] = useState({
    name: "",
    contract_end: "",
  })

  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [employeesRes, customersRes, tasksRes, workSessionsRes] = await Promise.all([
        getAllEmployees(),
        getAllCustomers(),
        getTasks(),
        getAllWorkSessions(),
      ])

      setEmployees(employeesRes.data || [])
      setCustomers(customersRes.data || [])
      setTasks(tasksRes.data || [])
      setWorkSessions(workSessionsRes.data || [])
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateNextEmployeeId = () => {
    if (employees.length === 0) {
      return "EMP001"
    }

    const maxId = employees.reduce((max, emp) => {
      if (!emp || !emp.employee_id) return max
      const num = Number.parseInt(emp.employee_id.replace("EMP", ""))
      return !isNaN(num) && num > max ? num : max
    }, 0)
    return `EMP${String(maxId + 1).padStart(3, "0")}`
  }

  const getAvailableLoginIds = () => {
    const usedIds = employees.map((emp) => emp.login_id).filter(Boolean)
    const availableIds = []
    for (let i = 1; i <= 6; i++) {
      if (!usedIds.includes(i.toString())) {
        availableIds.push(i.toString())
      }
    }
    return availableIds
  }

  const handleAddEmployee = async () => {
    if (!employeeForm.employee_id || !employeeForm.name || !employeeForm.login_id) {
      alert("Please fill in all fields")
      return
    }

    try {
      const { data, error } = await createEmployee(employeeForm)

      if (error) {
        console.error("Error adding employee:", error)
        alert("Failed to add employee. Please check if the Login ID is already in use.")
        return
      }

      if (data) {
        setEmployees([...employees, { ...data, role: "employee" as const }])
        setEmployeeForm({ employee_id: "", name: "", login_id: "" })
        setShowAddEmployee(false)
        alert("Employee added successfully!")
      }
    } catch (error) {
      console.error("Error adding employee:", error)
      alert("Failed to add employee. Please try again.")
    }
  }

  const handleEditEmployee = async () => {
    if (!editingEmployee || !employeeForm.employee_id || !employeeForm.name || !employeeForm.login_id) {
      alert("Please fill in all fields")
      return
    }

    try {
      const { data, error } = await updateEmployee(editingEmployee.id, employeeForm)

      if (error) {
        console.error("Error updating employee:", error)
        alert("Failed to update employee. Please check if the Login ID is already in use.")
        return
      }

      if (data) {
        setEmployees(
          employees.map((emp) => (emp.id === editingEmployee.id ? { ...data, role: "employee" as const } : emp)),
        )
        setEditingEmployee(null)
        setEmployeeForm({ employee_id: "", name: "", login_id: "" })
        setShowAddEmployee(false)
        alert("Employee updated successfully!")
      }
    } catch (error) {
      console.error("Error updating employee:", error)
      alert("Failed to update employee. Please try again.")
    }
  }

  const openEditEmployee = (employee: User) => {
    setEditingEmployee(employee)
    setEmployeeForm({
      employee_id: employee.employee_id || "",
      name: employee.name || "",
      login_id: employee.login_id || "",
    })
    setShowAddEmployee(true)
  }

  const handleDeleteEmployee = async (id: number) => {
    if (
      confirm("Are you sure you want to delete this employee? This will also delete all their tasks and work sessions.")
    ) {
      try {
        const { error } = await deleteEmployee(id)
        if (!error) {
          setEmployees(employees.filter((emp) => emp.id !== id))
          alert("Employee deleted successfully!")
        } else {
          alert("Failed to delete employee. Please try again.")
        }
      } catch (error) {
        console.error("Error deleting employee:", error)
        alert("Failed to delete employee. Please try again.")
      }
    }
  }

  const handleAddCustomer = async () => {
    if (!customerForm.name || !customerForm.contract_end) {
      alert("Please fill in all fields")
      return
    }

    try {
      const { data, error } = await createCustomer(customerForm)

      if (error) {
        console.error("Error adding customer:", error)
        alert("Failed to add customer. Please try again.")
        return
      }

      if (data) {
        setCustomers([...customers, data])
        setCustomerForm({ name: "", contract_end: "" })
        setShowAddCustomer(false)
        alert("Customer added successfully!")
      }
    } catch (error) {
      console.error("Error adding customer:", error)
      alert("Failed to add customer. Please try again.")
    }
  }

  const getStats = () => {
    const activeCustomers = customers.filter((c) => c.is_active).length
    const expiredCustomers = customers.filter((c) => !c.is_active).length
    const completedTasks = tasks.filter((t) => t.status === "completed").length
    const pendingTasks = tasks.filter((t) => t.status !== "completed").length
    const todayWorkSessions = workSessions.filter((ws) => ws.date === new Date().toISOString().split("T")[0]).length

    return {
      totalEmployees: employees.length,
      totalCustomers: customers.length,
      activeCustomers,
      expiredCustomers,
      totalTasks: tasks.length,
      completedTasks,
      pendingTasks,
      todayWorkSessions,
    }
  }

  const stats = getStats()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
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
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                Administrator (ID: {user.login_id})
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <Button variant="outline" size="sm" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>
              <Button onClick={onLogout} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "employees", label: "Employee Management" },
              { id: "customers", label: "Customer Management" },
              { id: "reports", label: "Reports & Analytics" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-4 text-sm font-medium border-b-2 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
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
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Employees</p>
                      <p className="text-3xl font-bold text-blue-600">{stats.totalEmployees}</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Customers</p>
                      <p className="text-3xl font-bold text-green-600">{stats.totalCustomers}</p>
                    </div>
                    <UserCheck className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Customers</p>
                      <p className="text-3xl font-bold text-purple-600">{stats.activeCustomers}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tasks</p>
                      <p className="text-3xl font-bold text-orange-600">{stats.totalTasks}</p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Task Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Tasks</p>
                      <p className="text-3xl font-bold text-green-600">{stats.completedTasks}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Tasks</p>
                      <p className="text-3xl font-bold text-yellow-600">{stats.pendingTasks}</p>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Work Sessions</p>
                      <p className="text-3xl font-bold text-indigo-600">{stats.todayWorkSessions}</p>
                    </div>
                    <Users className="h-8 w-8 text-indigo-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "employees" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Employee Management</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage employee accounts and assign unique login credentials ({employees.length}/6 employees)
                </p>
              </div>
              <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingEmployee(null)
                      const nextId = generateNextEmployeeId()
                      const availableLoginIds = getAvailableLoginIds()
                      setEmployeeForm({
                        employee_id: nextId,
                        name: "",
                        login_id: availableLoginIds.length > 0 ? availableLoginIds[0] : "",
                      })
                    }}
                    disabled={employees.length >= 6}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Employee
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingEmployee ? "Edit Employee" : "Add New Employee"}</DialogTitle>
                    <DialogDescription>
                      {editingEmployee
                        ? "Update employee information"
                        : "Enter employee details and assign a unique login ID (1-6)"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="employee_id">Employee ID</Label>
                      <Input
                        id="employee_id"
                        value={employeeForm.employee_id}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, employee_id: e.target.value })}
                        placeholder="e.g., EMP001"
                      />
                    </div>
                    <div>
                      <Label htmlFor="name">Employee Name</Label>
                      <Input
                        id="name"
                        value={employeeForm.name}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                        placeholder="Enter employee full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="login_id">Login ID (1-6)</Label>
                      <Input
                        id="login_id"
                        value={employeeForm.login_id}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, login_id: e.target.value })}
                        placeholder="Enter unique login ID (1-6)"
                        maxLength={1}
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Available IDs: {getAvailableLoginIds().join(", ") || "None available"}
                      </p>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowAddEmployee(false)}>
                        Cancel
                      </Button>
                      <Button onClick={editingEmployee ? handleEditEmployee : handleAddEmployee}>
                        {editingEmployee ? "Update" : "Add"} Employee
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Employee List</CardTitle>
                <CardDescription>All registered employees in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-bold">Employee ID</TableHead>
                        <TableHead className="font-bold">Employee Name</TableHead>
                        <TableHead className="font-bold">Login ID</TableHead>
                        <TableHead className="font-bold">Tasks Created</TableHead>
                        <TableHead className="font-bold">Tasks Completed</TableHead>
                        <TableHead className="font-bold">Account Status</TableHead>
                        <TableHead className="font-bold">Created Date</TableHead>
                        <TableHead className="font-bold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {employees.map((employee) => {
                        if (!employee) return null
                        const createdTasks = tasks.filter(
                          (t) => t.created_by_employee_id === employee.employee_id,
                        ).length
                        const completedTasks = tasks.filter(
                          (t) => t.completed_by_employee_id === employee.employee_id,
                        ).length

                        return (
                          <TableRow key={employee.id}>
                            <TableCell className="font-semibold">
                              <div className="flex items-center">
                                <IdCard className="h-4 w-4 mr-2 text-gray-400" />
                                {employee.employee_id || "N/A"}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">{employee.name || "N/A"}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-semibold">
                                {employee.login_id || "N/A"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                                {createdTasks}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                {completedTasks}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {employee.created_at ? new Date(employee.created_at).toLocaleDateString() : "N/A"}
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline" onClick={() => openEditEmployee(employee)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeleteEmployee(employee.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
                {employees.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400">
                      No employees found. Add your first employee to get started!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "customers" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Customer Management</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage customer accounts and contracts ({customers.length} customers)
                </p>
              </div>
              <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Customer
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Customer</DialogTitle>
                    <DialogDescription>Enter customer details and contract information</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="customer_name">Customer Name</Label>
                      <Input
                        id="customer_name"
                        value={customerForm.name || ""}
                        onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value || "" })}
                        placeholder="Enter customer name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contract_end">Contract End Date</Label>
                      <Input
                        id="contract_end"
                        type="date"
                        value={customerForm.contract_end || ""}
                        onChange={(e) => setCustomerForm({ ...customerForm, contract_end: e.target.value || "" })}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowAddCustomer(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddCustomer}>Add Customer</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Customer List</CardTitle>
                <CardDescription>All registered customers in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-bold">Customer Name</TableHead>
                        <TableHead className="font-bold">Contract End Date</TableHead>
                        <TableHead className="font-bold">Contract Status</TableHead>
                        <TableHead className="font-bold">Tasks Count</TableHead>
                        <TableHead className="font-bold">Created Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.map((customer) => (
                        <TableRow key={customer.id}>
                          <TableCell className="font-semibold">{customer.name}</TableCell>
                          <TableCell>{new Date(customer.contract_end).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge
                              className={
                                customer.is_active
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                              }
                            >
                              {customer.is_active ? (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Expired
                                </>
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {tasks.filter((t) => t.customer_name === customer.name).length}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(customer.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "reports" && <AdminReports />}
      </main>
    </div>
  )
}
