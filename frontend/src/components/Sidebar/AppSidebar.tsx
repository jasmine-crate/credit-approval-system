import {
  ClipboardList,
  Home,
  Users,
  UserRoundSearch,
} from "lucide-react"

import { SidebarAppearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { canManageCustomers, canReview } from "@/lib/labels"
import { type Item, Main } from "./Main"
import { User } from "./User"

export function AppSidebar() {
  const { user: currentUser } = useAuth()
  const role = (currentUser as { role?: string } | null | undefined)?.role

  const items: Item[] = [{ icon: Home, title: "工作台", path: "/" }]

  items.push({ icon: ClipboardList, title: "贷款申请", path: "/applications" })

  if (canManageCustomers(role, currentUser?.is_superuser)) {
    items.push({ icon: UserRoundSearch, title: "客户档案", path: "/customers" })
  }

  if (currentUser?.is_superuser || role === "admin") {
    items.push({ icon: Users, title: "用户管理", path: "/admin" })
  }

  if (canReview(role, currentUser?.is_superuser) && !items.some((i) => i.path === "/applications")) {
    items.push({ icon: ClipboardList, title: "贷款申请", path: "/applications" })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center">
        <Logo variant="responsive" />
      </SidebarHeader>
      <SidebarContent>
        <Main items={items} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarAppearance />
        <User user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
