"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Home, Users, BookOpen, User, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"

interface NavigationProps {
  activeTab: string
  onTabChange?: (tab: string) => void
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const router = useRouter()
  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "friends", label: "Friends", icon: Users },
    { id: "classes", label: "Classes", icon: BookOpen },
    { id: "profile", label: "Profile", icon: User },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Logo and XP */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent glow-effect" />
            <span className="text-xl font-bold text-glow">lunera</span>
          </div>
          <Badge variant="secondary" className="bg-accent text-accent-foreground font-bold">
            2,450 XP
          </Badge>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                onClick={() => {
                  // push URL so browser history updates and back/forward works
                  router.push(`/?tab=${tab.id}`)
                  onTabChange?.(tab.id)
                }}
                className={`flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "bg-accent text-accent-foreground glow-effect"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </Button>
            )
          })}
        </div>

        {/* Galaxy Button */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => router.push('/add-syllabus')}
            variant="outline"
            className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
          >
            Add Syllabus
          </Button>
          <Button
            variant="outline"
            className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
          >
            Michelle's Galaxy
          </Button>
        </div>
      </div>
    </nav>
  )
}
