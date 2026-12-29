import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { PageHeader } from "@/components/credit/PageHeader"
import { StatusBadge } from "@/components/credit/StatusBadge"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import useAuth from "@/hooks/useAuth"
import {
  createApplication,
  fetchApplications,
  fetchCustomers,
} from "@/lib/credit-api"
import {
  canManageCustomers,
  formatDateTime,
  formatMoney,
  shortId,
  STATUS_LABEL,
} from "@/lib/labels"

export const Route = createFileRoute("/_layout/applications")({
  component: ApplicationsLayout,
  head: () => ({
    meta: [{ title: "贷款申请 - 智能审批" }],
  }),
})

function ApplicationsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  if (pathname !== "/applications") {
    return <Outlet />
  }
  return <ApplicationsPage />
}

function ApplicationsPage() {
  const { user } = useAuth()
  const role = (user as { role?: string } | null | undefined)?.role
  const [status, setStatus] = useState("all")
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const appsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => fetchApplications(),
  })
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
    enabled: canManageCustomers(role, user?.is_superuser),
  })

  const rows = useMemo(() => {
    const data = appsQuery.data?.data ?? []
    if (status === "all") return data
    if (status === "pending") {
      return data.filter((item) =>
        ["submitted", "pending_manual"].includes(item.status),
      )
    }
    return data.filter((item) => item.status === status)
  }, [appsQuery.data, status])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="贷款申请"
        description="按状态筛选申请，点进详情查看风险评分、审批时间线和放款计划。"
        action={
          canManageCustomers(role, user?.is_superuser) ? (
            <CreateApplicationDialog
              customers={customersQuery.data?.data ?? []}
              onCreated={() => {
                void queryClient.invalidateQueries({ queryKey: ["applications"] })
              }}
            />
          ) : null
        }
      />

      <div className="flex flex-wrap gap-2">
        {[
          ["all", "全部"],
          ["pending", "待处理"],
          ["draft", "草稿"],
          ["approved", "已批准"],
          ["disbursed", "已放款"],
          ["rejected", "已驳回"],
        ].map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={status === value ? "default" : "outline"}
            onClick={() => setStatus(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      <Card className="gap-0 py-0 shadow-none">
        <CardContent className="px-0 [&_[data-slot=table-container]]:rounded-none [&_[data-slot=table-container]]:border-0">
          {appsQuery.isLoading ? (
            <div className="space-y-3 px-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : appsQuery.isError ? (
            <p className="text-destructive px-6 text-sm">申请列表加载失败。</p>
          ) : rows.length === 0 ? (
            <div className="text-muted-foreground px-6 py-12 text-center text-sm">
              这一栏暂时没有申请。
            </div>
          ) : (
            <>
              <div className="divide-y md:hidden">
                {rows.map((item) => (
                  <Link
                    key={item.id}
                    to="/applications/$applicationId"
                    params={{ applicationId: item.id }}
                    className="hover:bg-muted/50 flex items-start justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-medium">
                        {formatMoney(item.amount)} · {item.term_months} 期
                      </div>
                      <div className="text-muted-foreground truncate text-sm">
                        #{shortId(item.id)} · {item.purpose}
                      </div>
                    </div>
                    <StatusBadge status={item.status} />
                  </Link>
                ))}
              </div>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>编号</TableHead>
                      <TableHead>金额</TableHead>
                      <TableHead>期限</TableHead>
                      <TableHead>用途</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>创建时间</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((item) => (
                      <TableRow
                        key={item.id}
                        className="cursor-pointer"
                        onClick={() =>
                          void navigate({
                            to: "/applications/$applicationId",
                            params: { applicationId: item.id },
                          })
                        }
                      >
                        <TableCell>
                          <Link
                            to="/applications/$applicationId"
                            params={{ applicationId: item.id }}
                            className="font-medium hover:underline"
                          >
                            #{shortId(item.id)}
                          </Link>
                        </TableCell>
                        <TableCell>{formatMoney(item.amount)}</TableCell>
                        <TableCell>{item.term_months} 期</TableCell>
                        <TableCell className="max-w-56 truncate">
                          {item.purpose}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDateTime(item.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      <p className="text-muted-foreground text-xs">
        状态说明：{Object.values(STATUS_LABEL).join(" · ")}
      </p>
    </div>
  )
}

function CreateApplicationDialog({
  customers,
  onCreated,
}: {
  customers: Array<{ id: string; name: string; id_card_masked: string }>
  onCreated: () => void
}) {
  const [open, setOpen] = useState(false)
  const [customerId, setCustomerId] = useState("")
  const [amount, setAmount] = useState("120000")
  const [term, setTerm] = useState("24")
  const [purpose, setPurpose] = useState("装修贷款")

  const mutation = useMutation({
    mutationFn: () =>
      createApplication({
        customer_id: customerId,
        amount: Number(amount),
        term_months: Number(term),
        purpose,
      }),
    onSuccess: () => {
      toast.success("申请已保存为草稿")
      setOpen(false)
      onCreated()
    },
    onError: () => toast.error("创建失败，请检查金额、期限和客户是否有效"),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>新建申请</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>新建贷款申请</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>客户</Label>
            <Select value={customerId} onValueChange={setCustomerId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="选择已建档客户" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}（{customer.id_card_masked}）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="amount">金额（元）</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label>期限</Label>
            <Select value={term} onValueChange={setTerm}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[3, 6, 12, 24, 36, 60].map((item) => (
                  <SelectItem key={item} value={String(item)}>
                    {item} 个月
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="purpose">用途</Label>
            <Input
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!customerId || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            保存草稿
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
