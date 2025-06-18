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
import { supabase, type Customer } from "@/lib/supabase"
import { Plus, Calendar, Edit, Trash2 } from "lucide-react"

interface CustomerManagementProps {
  onStatsUpdate: () => void
}

export function CustomerManagement({ onStatsUpdate }: CustomerManagementProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    contract_end: "",
  })

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error("Error fetching customers:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const customerData = {
        name: formData.name,
        contract_end: formData.contract_end,
        is_active: new Date(formData.contract_end) > new Date(),
      }

      if (editingCustomer) {
        const { error } = await supabase.from("customers").update(customerData).eq("id", editingCustomer.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("customers").insert([customerData])

        if (error) throw error
      }

      setFormData({ name: "", contract_end: "" })
      setShowAddDialog(false)
      setEditingCustomer(null)
      fetchCustomers()
      onStatsUpdate()
    } catch (error) {
      console.error("Error saving customer:", error)
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      contract_end: customer.contract_end,
    })
    setShowAddDialog(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا العميل؟")) {
      try {
        const { error } = await supabase.from("customers").delete().eq("id", id)

        if (error) throw error
        fetchCustomers()
        onStatsUpdate()
      } catch (error) {
        console.error("Error deleting customer:", error)
      }
    }
  }

  const isExpired = (contractEnd: string) => {
    return new Date(contractEnd) <= new Date()
  }

  if (loading) {
    return <div className="text-center py-8">جاري تحميل العملاء...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">إدارة العملاء</h2>
          <p className="text-gray-600">إضافة وإدارة بيانات العملاء وعقودهم</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingCustomer(null)
                setFormData({ name: "", contract_end: "" })
              }}
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة عميل جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? "تعديل العميل" : "إضافة عميل جديد"}</DialogTitle>
              <DialogDescription>
                {editingCustomer ? "تعديل بيانات العميل" : "أدخل بيانات العميل الجديد"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم العميل</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="أدخل اسم العميل"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract_end">تاريخ انتهاء العقد</Label>
                <Input
                  id="contract_end"
                  type="date"
                  value={formData.contract_end}
                  onChange={(e) => setFormData({ ...formData, contract_end: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  إلغاء
                </Button>
                <Button type="submit">{editingCustomer ? "تحديث" : "إضافة"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة العملاء ({customers.length})</CardTitle>
          <CardDescription>جميع العملاء المسجلين في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم العميل</TableHead>
                  <TableHead>تاريخ انتهاء العقد</TableHead>
                  <TableHead>حالة العقد</TableHead>
                  <TableHead>تاريخ الإضافة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 ml-2 text-gray-400" />
                        {new Date(customer.contract_end).toLocaleDateString("ar-SA")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          isExpired(customer.contract_end) ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                        }
                      >
                        {isExpired(customer.contract_end) ? "منتهي" : "نشط"}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(customer.created_at).toLocaleDateString("ar-SA")}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2 space-x-reverse">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(customer)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(customer.id)}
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
