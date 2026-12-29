export const ROLE_LABEL: Record<string, string> = {
  manager: "客户经理",
  approver: "审批人",
  admin: "管理员",
}

export const STATUS_LABEL: Record<string, string> = {
  draft: "草稿",
  submitted: "已提交",
  auto_review: "自动预审中",
  pending_manual: "待人工审批",
  approved: "已批准",
  rejected: "已驳回",
  disbursed: "已放款",
  settled: "已结清",
}

export const ACTION_LABEL: Record<string, string> = {
  submit: "提交预审",
  auto_reject: "规则引擎拒绝",
  escalate: "升级加签",
  approve: "批准",
  reject: "驳回",
  disburse: "放款",
  settle: "结清",
}

export const LEVEL_LABEL: Record<string, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
}

export function formatMoney(value: string | number | null | undefined) {
  const n = Number(value ?? 0)
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 2,
  }).format(n)
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function shortId(id: string) {
  return id.slice(0, 8)
}

export function canManageCustomers(role?: string, isSuperuser?: boolean) {
  return Boolean(isSuperuser || role === "manager" || role === "admin")
}

export function canReview(role?: string, isSuperuser?: boolean) {
  return Boolean(isSuperuser || role === "approver" || role === "admin")
}
