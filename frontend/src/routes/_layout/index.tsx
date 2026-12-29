import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import NumberFlow from "@number-flow/react"
import { motion } from "motion/react"
import { ArrowRight, ClipboardList, FilePlus2, Users } from "lucide-react"

import { PageHeader } from "@/components/credit/PageHeader"
import { StatusBadge } from "@/components/credit/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import useAuth from "@/hooks/useAuth"
import { fetchApplications, fetchCustomers } from "@/lib/credit-api"
import {
  canManageCustomers,
  canReview,
  formatMoney,
  ROLE_LABEL,
  shortId,
} from "@/lib/labels"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [{ title: "工作台 - 智能审批" }],
  }),
})

function Dashboard() {
  const { user } = useAuth()
  const role = (user as { role?: string } | null | undefined)?.role
  const appsQuery = useQuery({
    queryKey: ["applications"],
    queryFn: () => fetchApplications(),
  })
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
    enabled: canManageCustomers(role, user?.is_superuser),
  })

  const apps = appsQuery.data?.data ?? []
  const pending = apps.filter((item) =>
    ["submitted", "pending_manual"].includes(item.status),
  )
  const approved = apps.filter((item) =>
    ["approved", "disbursed", "settled"].includes(item.status),
  )
  const rejected = apps.filter((item) => item.status === "rejected")

  const stats = [
    { label: "全部申请", value: apps.length },
    { label: "待处理", value: pending.length },
    { label: "已通过", value: approved.length },
    { label: "已驳回", value: rejected.length },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`你好，${user?.full_name || user?.email || "同事"}`}
        description={`${ROLE_LABEL[role ?? ""] ?? "业务人员"}工作台。先处理待审申请，再核对客户与放款进度。`}
        action={
          <div className="flex gap-2">
            {canManageCustomers(role, user?.is_superuser) ? (
              <Button asChild variant="outline">
                <Link to="/customers">
                  <Users />
                  客户档案
                </Link>
              </Button>
            ) : null}
            <Button asChild>
              <Link to="/applications">
                <ClipboardList />
                查看申请
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.28 }}
          >
            <Card className="gap-3 py-5 shadow-none">
              <CardHeader className="px-5">
                <CardTitle className="text-muted-foreground text-sm font-medium">
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5">
                {appsQuery.isLoading ? (
                  <Skeleton className="h-9 w-16" />
                ) : (
                  <div className="text-3xl font-semibold tracking-tight">
                    <NumberFlow value={stat.value} />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="shadow-none">
          <CardHeader className="flex flex-row items-center justify-between px-6">
            <CardTitle>待处理申请</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/applications">
                全部
                <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-6">
            {appsQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : appsQuery.isError ? (
              <p className="text-destructive text-sm">申请列表加载失败，请稍后重试。</p>
            ) : pending.length === 0 ? (
              <div className="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm">
                当前没有待处理申请。
              </div>
            ) : (
              <div className="divide-y">
                {pending.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    to="/applications/$applicationId"
                    params={{ applicationId: item.id }}
                    className="hover:bg-muted/60 flex items-center justify-between gap-4 py-3 transition-colors"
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
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader className="px-6">
            <CardTitle>今日动作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-6">
            {canManageCustomers(role, user?.is_superuser) ? (
              <Button asChild className="w-full justify-start" variant="outline">
                <Link to="/applications">
                  <FilePlus2 />
                  新建贷款申请
                </Link>
              </Button>
            ) : null}
            {canReview(role, user?.is_superuser) ? (
              <Button asChild className="w-full justify-start" variant="outline">
                <Link to="/applications">
                  <ClipboardList />
                  进入审批队列
                </Link>
              </Button>
            ) : null}
            <div className="bg-muted/50 rounded-lg p-4 text-sm leading-6">
              客户数{" "}
              <span className="font-medium">
                {customersQuery.data?.count ?? "—"}
              </span>
              。规则引擎会在提交后给出可解释评分，审批意见仅供参考。
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
