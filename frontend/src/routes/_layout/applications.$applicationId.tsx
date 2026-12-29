import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import NumberFlow from "@number-flow/react"
import { useState } from "react"
import { toast } from "sonner"

import { PageHeader } from "@/components/credit/PageHeader"
import { RiskBadge, StatusBadge } from "@/components/credit/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
  decideApplication,
  disburseApplication,
  fetchApplication,
  fetchCustomer,
  fetchRecords,
  fetchRisk,
  fetchSchedule,
  settleApplication,
  submitApplication,
} from "@/lib/credit-api"
import {
  ACTION_LABEL,
  canManageCustomers,
  canReview,
  formatDateTime,
  formatMoney,
  shortId,
} from "@/lib/labels"

export const Route = createFileRoute("/_layout/applications/$applicationId")({
  component: ApplicationDetailPage,
  head: () => ({
    meta: [{ title: "申请详情 - 智能审批" }],
  }),
})

function ApplicationDetailPage() {
  const { applicationId } = Route.useParams()
  const { user } = useAuth()
  const role = (user as { role?: string } | null | undefined)?.role
  const queryClient = useQueryClient()
  const [comment, setComment] = useState("")

  const appQuery = useQuery({
    queryKey: ["application", applicationId],
    queryFn: () => fetchApplication(applicationId),
  })
  const customerQuery = useQuery({
    queryKey: ["customer", appQuery.data?.customer_id],
    queryFn: () => fetchCustomer(appQuery.data!.customer_id),
    enabled: Boolean(appQuery.data?.customer_id),
  })
  const riskQuery = useQuery({
    queryKey: ["risk", applicationId],
    queryFn: () => fetchRisk(applicationId),
  })
  const recordsQuery = useQuery({
    queryKey: ["records", applicationId],
    queryFn: () => fetchRecords(applicationId),
  })
  const scheduleQuery = useQuery({
    queryKey: ["schedule", applicationId],
    queryFn: () => fetchSchedule(applicationId),
  })

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["application", applicationId] })
    void queryClient.invalidateQueries({ queryKey: ["applications"] })
    void queryClient.invalidateQueries({ queryKey: ["risk", applicationId] })
    void queryClient.invalidateQueries({ queryKey: ["records", applicationId] })
    void queryClient.invalidateQueries({ queryKey: ["schedule", applicationId] })
  }

  const submitMutation = useMutation({
    mutationFn: () => submitApplication(applicationId),
    onSuccess: () => {
      toast.success("已提交自动预审")
      refresh()
    },
    onError: () => toast.error("提交失败"),
  })
  const decideMutation = useMutation({
    mutationFn: (action: "approve" | "reject" | "escalate") =>
      decideApplication(applicationId, action, comment),
    onSuccess: () => {
      toast.success("审批结果已记录")
      setComment("")
      refresh()
    },
    onError: () => toast.error("审批操作失败"),
  })
  const disburseMutation = useMutation({
    mutationFn: () => disburseApplication(applicationId),
    onSuccess: () => {
      toast.success("已放款并生成还款计划")
      refresh()
    },
    onError: () => toast.error("放款失败"),
  })
  const settleMutation = useMutation({
    mutationFn: () => settleApplication(applicationId),
    onSuccess: () => {
      toast.success("申请已结清")
      refresh()
    },
    onError: () => toast.error("结清失败"),
  })

  const application = appQuery.data
  const risk = riskQuery.data?.data[0]
  const pending = application
    ? ["submitted", "pending_manual"].includes(application.status)
    : false

  if (appQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (appQuery.isError || !application) {
    return (
      <div className="space-y-4">
        <p className="text-destructive text-sm">申请详情加载失败，或你没有查看权限。</p>
        <Button asChild variant="outline">
          <Link to="/applications">返回列表</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`申请 #${shortId(application.id)}`}
        description={application.purpose}
        action={<StatusBadge status={application.status} />}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              申请金额
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            <NumberFlow
              value={Number(application.amount)}
              format={{ style: "currency", currency: "CNY" }}
              locales="zh-CN"
            />
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              期限
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {application.term_months} 个月
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              创建时间
            </CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-medium">
            {formatDateTime(application.created_at)}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>客户信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {customerQuery.isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : customerQuery.data ? (
              <>
                <div className="text-lg font-medium">{customerQuery.data.name}</div>
                <div>证件号 {customerQuery.data.id_card_masked}</div>
                <div>手机 {customerQuery.data.phone}</div>
                <div>
                  {customerQuery.data.city || "城市未填"} ·{" "}
                  {customerQuery.data.occupation || "职业未填"}
                </div>
                <div>
                  月收入{" "}
                  {customerQuery.data.monthly_income
                    ? formatMoney(customerQuery.data.monthly_income)
                    : "未提供"}
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">客户资料暂不可见。</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>规则引擎评估</CardTitle>
            {risk ? <RiskBadge level={risk.level} /> : null}
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {riskQuery.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : !risk ? (
              <p className="text-muted-foreground">提交预审后会生成可解释评分。</p>
            ) : (
              <>
                <div className="text-3xl font-semibold">
                  综合评分 {risk.score ?? "—"}
                  <span className="text-muted-foreground ml-2 text-sm font-normal">
                    引擎 {risk.engine_version}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <ScoreChip
                    label="月供收入比"
                    value={risk.reasons?.score_breakdown?.payment_ratio}
                  />
                  <ScoreChip
                    label="职业"
                    value={risk.reasons?.score_breakdown?.occupation}
                  />
                  <ScoreChip
                    label="历史申请"
                    value={risk.reasons?.score_breakdown?.history}
                  />
                </div>
                {risk.reasons?.hard_rules
                  ?.filter((rule) => rule.triggered && rule.detail)
                  .map((rule) => (
                    <p key={rule.rule} className="text-amber-700 dark:text-amber-300">
                      {rule.detail}
                    </p>
                  ))}
                {risk.reasons?.llm_advice ? (
                  <p className="bg-muted/60 rounded-lg p-3 leading-6">
                    审批意见摘要：{risk.reasons.llm_advice}
                  </p>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle>审批时间线</CardTitle>
        </CardHeader>
        <CardContent>
          {recordsQuery.isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (recordsQuery.data?.data.length ?? 0) === 0 ? (
            <p className="text-muted-foreground text-sm">还没有审批记录。</p>
          ) : (
            <ol className="space-y-4">
              {recordsQuery.data?.data.map((record) => (
                <li key={record.id} className="flex gap-3">
                  <div className="bg-primary mt-1 size-2.5 rounded-full" />
                  <div>
                    <div className="font-medium">
                      {ACTION_LABEL[record.action] ?? record.action}
                      <span className="text-muted-foreground ml-2 text-sm font-normal">
                        {record.operator_id ? "人工操作" : "系统自动"}
                      </span>
                    </div>
                    <div className="text-muted-foreground text-sm">
                      {formatDateTime(record.created_at)}
                      {record.comment ? ` · ${record.comment}` : ""}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      {(scheduleQuery.data?.count ?? 0) > 0 ? (
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>还款计划</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>期次</TableHead>
                  <TableHead>到期日</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scheduleQuery.data?.data.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>第 {plan.period_no} 期</TableCell>
                    <TableCell>{plan.due_date}</TableCell>
                    <TableCell>{formatMoney(plan.amount)}</TableCell>
                    <TableCell>{plan.status === "pending" ? "待还" : plan.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle>可执行操作</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {application.status === "draft" &&
          canManageCustomers(role, user?.is_superuser) ? (
            <Button
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending}
            >
              提交自动预审
            </Button>
          ) : null}

          {pending && canReview(role, user?.is_superuser) ? (
            <div className="space-y-3">
              <Input
                placeholder="审批意见（可选）"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => decideMutation.mutate("approve")}
                  disabled={decideMutation.isPending}
                >
                  批准
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => decideMutation.mutate("reject")}
                  disabled={decideMutation.isPending}
                >
                  驳回
                </Button>
                {application.status === "submitted" ? (
                  <Button
                    variant="outline"
                    onClick={() => decideMutation.mutate("escalate")}
                    disabled={decideMutation.isPending}
                  >
                    升级加签
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          {application.status === "approved" &&
          canReview(role, user?.is_superuser) ? (
            <Button
              onClick={() => disburseMutation.mutate()}
              disabled={disburseMutation.isPending}
            >
              放款并生成还款计划
            </Button>
          ) : null}

          {application.status === "disbursed" &&
          canReview(role, user?.is_superuser) ? (
            <Button
              onClick={() => settleMutation.mutate()}
              disabled={settleMutation.isPending}
            >
              标记结清
            </Button>
          ) : null}

          {!["draft", "submitted", "pending_manual", "approved", "disbursed"].includes(
            application.status,
          ) ? (
            <p className="text-muted-foreground text-sm">当前状态没有待执行操作。</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

function ScoreChip({ label, value }: { label: string; value?: number }) {
  return (
    <div className="bg-muted/60 rounded-lg p-3">
      <div className="text-muted-foreground text-xs">{label}</div>
      <div className="text-lg font-semibold">
        {value ?? "—"}
        {value !== undefined ? " 分" : ""}
      </div>
    </div>
  )
}
