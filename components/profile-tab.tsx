"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { User, BookOpen, TrendingUp, Trophy, Edit } from "lucide-react"

export function ProfileTab() {
  const [selectedAvatar, setSelectedAvatar] = useState("human")
  const [showAvatarEditor, setShowAvatarEditor] = useState(false)

  const avatarOptions = [
    { id: "human", name: "Human", emoji: "👨‍🚀" },
    { id: "alien", name: "Alien", emoji: "👽" },
    { id: "robot", name: "Robot", emoji: "🤖" },
    { id: "astronaut", name: "Astronaut", emoji: "👩‍🚀" },
  ]

  const stats = [
    { label: "Total XP", value: "2,450", icon: Trophy },
    { label: "Study Streak", value: "12 days", icon: TrendingUp },
    { label: "Completed Lessons", value: "47", icon: BookOpen },
    { label: "Average Score", value: "87%", icon: User },
  ]

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <User className="w-8 h-8 text-accent" />
          <h1 className="text-3xl font-bold text-glow">Profile</h1>
        </div>

        <Card className="p-6 bg-card/80 backdrop-blur-sm">
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-accent">
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                {avatarOptions.find((a) => a.id === selectedAvatar)?.emoji}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">Michelle Rodriguez</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAvatarEditor(true)}
                  className="text-accent hover:text-accent-foreground p-2"
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-muted-foreground">Space Explorer • Level 15</p>
              <div className="flex items-center gap-4 mt-3">
                <Badge variant="secondary" className="bg-accent text-accent-foreground">
                  2,450 XP
                </Badge>
                <Badge variant="outline" className="border-accent text-accent">
                  Visual Learner
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Avatar Editor Popup */}
        {showAvatarEditor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="p-6 bg-card/90 backdrop-blur-sm max-w-md w-full mx-4">
              <h3 className="text-xl font-semibold mb-4">Edit Avatar</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {avatarOptions.map((avatar) => (
                  <Button
                    key={avatar.id}
                    variant={selectedAvatar === avatar.id ? "default" : "outline"}
                    className={`h-20 flex-col gap-2 ${
                      selectedAvatar === avatar.id
                        ? "bg-accent text-accent-foreground"
                        : "border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                    }`}
                    onClick={() => setSelectedAvatar(avatar.id)}
                  >
                    <span className="text-2xl">{avatar.emoji}</span>
                    <span className="text-sm">{avatar.name}</span>
                  </Button>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowAvatarEditor(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={() => setShowAvatarEditor(false)} className="flex-1 bg-accent text-accent-foreground">
                  Save
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-4 bg-card/80 backdrop-blur-sm text-center">
                <Icon className="w-6 h-6 text-accent mx-auto mb-2" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </Card>
            )
          })}
        </div>

        {/* Learning Style */}
        <Card className="p-6 bg-card/80 backdrop-blur-sm">
          <h3 className="text-xl font-semibold mb-4">Learning Style Analysis</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>Visual Learning</span>
              <div className="flex items-center gap-2">
                <Progress value={85} className="w-24 h-2" />
                <span className="text-sm text-muted-foreground">85%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>Kinesthetic Learning</span>
              <div className="flex items-center gap-2">
                <Progress value={65} className="w-24 h-2" />
                <span className="text-sm text-muted-foreground">65%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>Auditory Learning</span>
              <div className="flex items-center gap-2">
                <Progress value={45} className="w-24 h-2" />
                <span className="text-sm text-muted-foreground">45%</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
