import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"

import { PageHeader } from "@/components/credit/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { UsersService } from "@/client"
import { createCustomer, fetchCustomers } from "@/lib/credit-api"
import { canManageCustomers, formatMoney } from "@/lib/labels"

export const Route = createFileRoute("/_layout/customers")({
  component: CustomersPage,
  beforeLoad: async () => {
    const { data: user } = await UsersService.readUserMe()
    const role = (user as { role?: string }).role
    if (!canManageCustomers(role, user.is_superuser)) {
      throw redirect({ to: "/" })
    }
  },
  head: () => ({
    meta: [{ title: "客户档案 - 智能审批" }],
  }),
})

function CustomersPage() {
  const queryClient = useQueryClient()
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="客户档案"
        description="证件号入库即脱敏。先建档，再为客户创建贷款申请。"
        action={
          <CreateCustomerDialog
            onCreated={() => {
              void queryClient.invalidateQueries({ queryKey: ["customers"] })
            }}
          />
        }
      />

      <Card className="shadow-none">
        <CardContent className="px-0 [&_[data-slot=table-container]]:rounded-none [&_[data-slot=table-container]]:border-0">
          {customersQuery.isLoading ? (
            <div className="space-y-3 px-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : customersQuery.isError ? (
            <p className="text-destructive px-6 text-sm">客户列表加载失败。</p>
          ) : (customersQuery.data?.data.length ?? 0) === 0 ? (
            <div className="text-muted-foreground px-6 py-12 text-center text-sm">
              还没有客户。先完成建档，再发起申请。
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>证件号</TableHead>
                  <TableHead>手机</TableHead>
                  <TableHead>城市</TableHead>
                  <TableHead>职业</TableHead>
                  <TableHead>月收入</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customersQuery.data?.data.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.id_card_masked}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>{customer.city || "—"}</TableCell>
                    <TableCell>{customer.occupation || "—"}</TableCell>
                    <TableCell>
                      {customer.monthly_income
                        ? formatMoney(customer.monthly_income)
                        : "未提供"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function CreateCustomerDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    id_card: "",
    phone: "",
    city: "",
    occupation: "",
    monthly_income: "",
  })

  const mutation = useMutation({
    mutationFn: () =>
      createCustomer({
        name: form.name,
        id_card: form.id_card,
        phone: form.phone,
        city: form.city || null,
        occupation: form.occupation || null,
        monthly_income: form.monthly_income ? Number(form.monthly_income) : null,
      }),
    onSuccess: () => {
      toast.success("客户已建档")
      setOpen(false)
      setForm({
        name: "",
        id_card: "",
        phone: "",
        city: "",
        occupation: "",
        monthly_income: "",
      })
      onCreated()
    },
    onError: () => toast.error("建档失败，请检查证件号和手机号"),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>新建客户</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>客户建档</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          {(
            [
              ["name", "姓名"],
              ["id_card", "证件号"],
              ["phone", "手机号"],
              ["city", "城市"],
              ["occupation", "职业"],
              ["monthly_income", "月收入（元）"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="grid gap-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button
            disabled={!form.name || !form.id_card || !form.phone || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
