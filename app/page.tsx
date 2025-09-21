"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { SpaceBackground } from "@/components/space-background"
import { GalaxyHome } from "@/components/galaxy-home"
import { FriendsTab } from "@/components/friends-tab"
import { ClassesTab } from "@/components/classes-tab"
import { ProfileTab } from "@/components/profile-tab"

export default function LuneraApp() {
  const searchParams = useSearchParams()
  const tabParam = searchParams?.get("tab")
  const [activeTab, setActiveTab] = useState(tabParam || "home")

  useEffect(() => {
    // update state when URL changes (back/forward)
    const t = searchParams?.get("tab") || "home"
    setActiveTab(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams?.toString()])

  const renderActiveTab = () => {
    switch (activeTab) {
      case "home":
        return <GalaxyHome />
      case "friends":
        return <FriendsTab />
      case "classes":
        return <ClassesTab />
      case "profile":
        return <ProfileTab />
      default:
        return <GalaxyHome />
    }
  }

  return (
    <div className="min-h-screen relative">
      <SpaceBackground />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="pt-20">{renderActiveTab()}</main>
    </div>
  )
}
