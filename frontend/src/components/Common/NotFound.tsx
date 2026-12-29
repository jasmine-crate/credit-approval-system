import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"

const NotFound = () => {
  return (
    <div
      className="flex min-h-screen items-center justify-center flex-col p-4"
      data-testid="not-found"
    >
      <span className="text-6xl md:text-8xl font-semibold leading-none mb-4">
        404
      </span>
      <p className="text-lg text-muted-foreground mb-4 text-center">
        没有找到这个页面。
      </p>
      <Link to="/">
        <Button className="mt-4">返回工作台</Button>
      </Link>
    </div>
  )
}

export default NotFound
