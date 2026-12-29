import { Badge } from "@/components/ui/badge"
import { Sparkles } from "lucide-react"

export default function HomeBadge() {
  return (
    <Badge
      variant="secondary"
      className="bg-danger/12 text-danger border-danger/30 dark:bg-danger dark:text-danger dark:border-danger/30"
    >
      <Sparkles className="w-3 h-3 mr-1" />
      New UI Library
    </Badge>
  )
}
