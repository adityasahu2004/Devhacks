"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Calendar, FileText, Upload, Plus } from "lucide-react"

export function AITab() {
  const [selectedClass, setSelectedClass] = useState<string | null>(null)

  const classes = [
    { id: "chem", name: "Chemistry", color: "bg-green-500" },
    { id: "math", name: "Mathematics", color: "bg-blue-500" },
    { id: "physics", name: "Physics", color: "bg-purple-500" },
  ]

  const upcomingEvents = [
    { date: "Dec 15", event: "Chemistry Test", type: "test" },
    { date: "Dec 18", event: "Math Quiz", type: "quiz" },
    { date: "Dec 22", event: "Physics Lab", type: "lab" },
  ]

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Brain className="w-8 h-8 text-accent" />
          <h1 className="text-3xl font-bold text-glow">AI Assistant</h1>
        </div>

        <Tabs defaultValue="calendar" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-card/50">
            <TabsTrigger
              value="calendar"
              className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendar & Schedule
            </TabsTrigger>
            <TabsTrigger
              value="generate"
              className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate Materials
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="space-y-6">
            {/* Calendar View */}
            <Card className="p-6 bg-card/80 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4">Upcoming Events</h2>
              <div className="grid gap-4">
                {upcomingEvents.map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="border-accent text-accent">
                        {event.date}
                      </Badge>
                      <span className="font-medium">{event.event}</span>
                    </div>
                    <Badge variant="secondary">{event.type}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* AI Chat for Schedule */}
            <Card className="p-6 bg-card/80 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4">Schedule Assistant</h2>
              <div className="space-y-4">
                <div className="p-4 bg-muted/20 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">AI Assistant:</p>
                  <p>
                    I can help you reschedule assignments, plan study sessions, or handle conflicts. What would you like
                    to adjust?
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask me to reschedule something..."
                    className="flex-1 px-4 py-2 bg-input rounded-lg"
                  />
                  <Button className="bg-accent text-accent-foreground">Send</Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="generate" className="space-y-6">
            {/* Class Selection */}
            <Card className="p-6 bg-card/80 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4">Your Classes</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {classes.map((cls) => (
                  <Card
                    key={cls.id}
                    className={`p-4 cursor-pointer transition-all hover:scale-105 ${
                      selectedClass === cls.id ? "ring-2 ring-accent" : ""
                    }`}
                    onClick={() => setSelectedClass(cls.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full ${cls.color}`} />
                      <span className="font-medium">{cls.name}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Upload className="w-3 h-3 mr-1" />
                        Upload Materials
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            {/* Generation Options */}
            <Card className="p-6 bg-card/80 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4">Generate Study Materials</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                  disabled={!selectedClass}
                >
                  <FileText className="w-6 h-6" />
                  Study Guide
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                  disabled={!selectedClass}
                >
                  <Plus className="w-6 h-6" />
                  Practice Quiz
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                  disabled={!selectedClass}
                >
                  <Brain className="w-6 h-6" />
                  Practice Test
                </Button>
              </div>
              {!selectedClass && (
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Select a class above to generate materials
                </p>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
