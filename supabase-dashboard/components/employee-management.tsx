"use client"

import type React from "react"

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
import { supabase, type Employee } from "@/lib/supabase"
import { Plus, User, Edit, Trash2, Key } from "lucide-react"

interface EmployeeManagementProps {
  onStatsUpdate: () => void
}

export function EmployeeManagement({ onStatsUpdate }: EmployeeManagementProps) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    hours_worked: 0,
    monthly_tasks: 0,
  })

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase.from("employees").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setEmployees(data || [])
    } catch (error) {
      console.error("Error fetching employees:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateNextPassword = () => {
    const maxPassword = employees.reduce((max, emp) => {
      const num = Number.parseInt(emp.password)
      return !isNaN(num) && num > max ? num : max
    }, 0)
    return (maxPassword + 1).toString()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const employeeData = {
        name: formData.name,
        username: formData.username,
        password: formData.password || generateNextPassword(),
        hours_worked: formData.hours_worked,
        monthly_tasks: formData.monthly_tasks,
      }

      if (editingEmployee) {
        const { error } = await supabase.from("employees").update(employeeData).eq("id", editingEmployee.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("employees").insert([employeeData])

        if (error) throw error
      }

      setFormData({ name: "", username: "", password: "", hours_worked: 0, monthly_tasks: 0 })
      setShowAddDialog(false)
      setEditingEmployee(null)
      fetchEmployees()
      onStatsUpdate()
    } catch (error) {
      console.error("Error saving employee:", error)
    }
  }

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee)
    setFormData({
      name: employee.name,
      username: employee.username,
      password: employee.password,
      hours_worked: employee.hours_worked || 0,
      monthly_tasks: employee.monthly_tasks || 0,
    })
    setShowAddDialog(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الموظف؟")) {
      try {
        const { error } = await supabase.from("employees").delete().eq("id", id)

        if (error) throw error
        fetchEmployees()
        onStatsUpdate()
      } catch (error) {
        console.error("Error deleting employee:", error)
      }
    }
  }

  if (loading) {
    return <div className="text-center py-8">جاري تحميل الموظفين...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">إدارة الموظفين</h2>
          <p className="text-gray-600">إضافة وإدارة بيانات الموظفين وكلمات المرور</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingEmployee(null)
                setFormData({
                  name: "",
                  username: "",
                  password: generateNextPassword(),
                  hours_worked: 0,
                  monthly_tasks: 0,
                })
              }}
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة موظف جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editingEmployee ? "تعديل الموظف" : "إضافة موظف جديد"}</DialogTitle>
              <DialogDescription>
                {editingEmployee ? "تعديل بيانات الموظف" : "أدخل بيانات الموظف الجديد"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الموظف</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="أدخل اسم الموظف"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="أدخل اسم المستخدم"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="كلمة مرور بسيطة (1, 2, 3...)"
                />
                <p className="text-xs text-gray-500">اتركها فارغة لتوليد كلمة مرور تلقائياً: {generateNextPassword()}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hours_worked">ساعات العمل</Label>
                  <Input
                    id="hours_worked"
                    type="number"
                    value={formData.hours_worked}
                    onChange={(e) => setFormData({ ...formData, hours_worked: Number.parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthly_tasks">المهام الشهرية</Label>
                  <Input
                    id="monthly_tasks"
                    type="number"
                    value={formData.monthly_tasks}
                    onChange={(e) => setFormData({ ...formData, monthly_tasks: Number.parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  إلغاء
                </Button>
                <Button type="submit">{editingEmployee ? "تحديث" : "إضافة"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الموظفين ({employees.length})</CardTitle>
          <CardDescription>جميع الموظفين المسجلين في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم الموظف</TableHead>
                  <TableHead>اسم المستخدم</TableHead>
                  <TableHead>كلمة المرور</TableHead>
                  <TableHead>ساعات العمل</TableHead>
                  <TableHead>المهام الشهرية</TableHead>
                  <TableHead>تاريخ الإضافة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <User className="h-4 w-4 ml-2 text-gray-400" />
                        {employee.name}
                      </div>
                    </TableCell>
                    <TableCell>{employee.username}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Key className="h-4 w-4 ml-2 text-gray-400" />
                        <Badge variant="outline">{employee.password}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>{employee.hours_worked || 0} ساعة</TableCell>
                    <TableCell>{employee.monthly_tasks || 0} مهمة</TableCell>
                    <TableCell>{new Date(employee.created_at).toLocaleDateString("ar-SA")}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2 space-x-reverse">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(employee)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(employee.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
