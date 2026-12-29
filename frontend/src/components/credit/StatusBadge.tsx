import { Badge } from "@/components/ui/badge"
import { LEVEL_LABEL, STATUS_LABEL } from "@/lib/labels"
import { cn } from "@/lib/utils"

const STATUS_CLASS: Record<string, string> = {
  draft: "border-transparent bg-muted text-muted-foreground",
  submitted: "border-transparent bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  auto_review:
    "border-transparent bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  pending_manual:
    "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  approved:
    "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  rejected:
    "border-transparent bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  disbursed:
    "border-transparent bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  settled:
    "border-transparent bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100",
}

const LEVEL_CLASS: Record<string, string> = {
  low: "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  medium:
    "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  high: "border-transparent bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={cn(STATUS_CLASS[status] ?? "")}>
      {STATUS_LABEL[status] ?? status}
    </Badge>
  )
}

export function RiskBadge({ level }: { level: string }) {
  return (
    <Badge className={cn(LEVEL_CLASS[level] ?? "")}>
      {LEVEL_LABEL[level] ?? level}
    </Badge>
  )
}
