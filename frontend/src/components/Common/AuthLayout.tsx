import { Appearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import { Footer } from "./Footer"

interface AuthLayoutProps {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="from-primary/15 via-background to-background relative hidden overflow-hidden bg-linear-to-br lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Logo variant="full" asLink={false} />
        <div className="max-w-md space-y-4">
          <p className="text-primary text-sm font-medium">信贷审批工作台</p>
          <h2 className="text-4xl font-semibold tracking-tight">
            从建档、预审到放款，一条链路看清楚。
          </h2>
          <p className="text-muted-foreground leading-7">
            规则引擎给出可解释评分，人工审批保留最终决定权。登录后按角色进入对应工作台。
          </p>
        </div>
        <p className="text-muted-foreground text-sm">演示环境 · 数据均为虚构</p>
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-end">
          <Appearance />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <Footer />
      </div>
    </div>
  )
}
