import { Link } from "@tanstack/react-router"
import { Landmark } from "lucide-react"

import { cn } from "@/lib/utils"

interface LogoProps {
  variant?: "full" | "icon" | "responsive"
  className?: string
  asLink?: boolean
}

export function Logo({
  variant = "full",
  className,
  asLink = true,
}: LogoProps) {
  const content =
    variant === "icon" ? (
      <span
        className={cn(
          "bg-primary text-primary-foreground inline-flex size-8 items-center justify-center rounded-lg",
          className,
        )}
      >
        <Landmark className="size-4" />
      </span>
    ) : (
      <span className={cn("inline-flex items-center gap-2", className)}>
        <span className="bg-primary text-primary-foreground inline-flex size-8 items-center justify-center rounded-lg">
          <Landmark className="size-4" />
        </span>
        <span
          className={cn(
            "text-sm font-semibold tracking-tight",
            variant === "responsive" &&
              "group-data-[collapsible=icon]:hidden",
          )}
        >
          智能审批
        </span>
      </span>
    )

  if (!asLink) {
    return content
  }

  return <Link to="/">{content}</Link>
}
