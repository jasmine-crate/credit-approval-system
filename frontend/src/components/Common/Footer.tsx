export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t py-4 px-6">
      <p className="text-muted-foreground text-sm">
        智能审批管理系统 · {currentYear} · 演示数据，不构成真实金融业务
      </p>
    </footer>
  )
}
