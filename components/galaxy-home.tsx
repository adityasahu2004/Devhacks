"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, ChevronRight, ChevronLeft, Rocket, X } from "lucide-react"
import Portal from "./portal"
import { useSearchParams, useRouter } from "next/navigation"
import { PracticeSession } from "./practice-session"
import { PracticeComplete } from "./practice-complete"

export function GalaxyHome() {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)
  const [showChatbot, setShowChatbot] = useState(false)
  const [testNotificationsCollapsed, setTestNotificationsCollapsed] = useState(false)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [hoveredDay, setHoveredDay] = useState<number | null>(null)
  const [openAssignmentId, setOpenAssignmentId] = useState<number | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const [popupAnchor, setPopupAnchor] = useState<{ left: number; top: number } | null>(null)
  const [galaxyZoomed, setGalaxyZoomed] = useState(false)
  const [galaxyAnimating, setGalaxyAnimating] = useState(false)
  const [practiceMode, setPracticeMode] = useState<{
    active: boolean
    subject: string
    completed: boolean
    score?: number
  }>({
    active: false,
    subject: "",
    completed: false,
  })

  const assignments = [
    { id: 1, subject: "Chemistry", task: "Atomic Structure Review", completed: true, day: "Mon", date: "Dec 16" },
    { id: 2, subject: "Math", task: "Calculus Practice", completed: true, day: "Tue", date: "Dec 17" },
    { id: 3, subject: "Physics", task: "Motion Problems", completed: false, day: "Wed", date: "Dec 18", current: true },
    { id: 4, subject: "Chemistry", task: "Chemical Bonds", completed: false, day: "Thu", date: "Dec 19" },
    { id: 5, subject: "Math", task: "Integration", completed: false, day: "Fri", date: "Dec 20" },
    { id: 6, subject: "Physics", task: "Wave Properties", completed: false, day: "Sat", date: "Dec 21" },
    { id: 7, subject: "Chemistry", task: "Organic Compounds", completed: false, day: "Sun", date: "Dec 22" },
    { id: 8, subject: "Math", task: "Derivatives", completed: false, day: "Mon", date: "Dec 23" },
    { id: 9, subject: "Physics", task: "Energy Conservation", completed: false, day: "Tue", date: "Dec 24" },
    { id: 10, subject: "Chemistry", task: "Reaction Rates", completed: false, day: "Wed", date: "Dec 25" },
    { id: 11, subject: "Math", task: "Limits", completed: false, day: "Thu", date: "Dec 26" },
    { id: 12, subject: "Physics", task: "Thermodynamics", completed: false, day: "Fri", date: "Dec 27" },
    { id: 13, subject: "Chemistry", task: "Equilibrium", completed: false, day: "Sat", date: "Dec 28" },
    { id: 14, subject: "Math", task: "Series", completed: false, day: "Sun", date: "Dec 29" },
    { id: 15, subject: "Physics", task: "Optics", completed: false, day: "Mon", date: "Dec 30" },
  ]

  const upcomingTests = [
    { subject: "Chemistry", daysLeft: 14 },
    { subject: "Math", daysLeft: 5 },
    { subject: "Physics", daysLeft: 21 },
  ]

  const todaysPractices = [
    { subject: "Chemistry", task: "Atomic Structure Review", color: "bg-green-500", minutes: 15 },
    { subject: "Math", task: "Calculus Practice", color: "bg-blue-500", minutes: 20 },
    { subject: "Physics", task: "Motion Problems", color: "bg-purple-500", minutes: 12 },
  ]

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Escape" && galaxyZoomed) {
        setGalaxyZoomed(false)
        setGalaxyAnimating(false)
      }
    }
    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [galaxyZoomed])

  // Close assignment popup on outside click or Escape
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (!popupRef.current) return
      const target = e.target as Node
      if (popupRef.current && !popupRef.current.contains(target)) {
        setOpenAssignmentId(null)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAssignmentId(null)
    }
    window.addEventListener("mousedown", handleOutside)
    window.addEventListener("keydown", handleEsc)
    return () => {
      window.removeEventListener("mousedown", handleOutside)
      window.removeEventListener("keydown", handleEsc)
    }
  }, [popupRef])

  const handleGalaxyClick = () => {
    setGalaxyAnimating(true)
    setTimeout(() => {
      setGalaxyZoomed(true)
    }, 300)
  }

  const handleGalaxyClose = () => {
    setGalaxyZoomed(false)
    setGalaxyAnimating(false)
  }

  // Router + URL sync for practice mode so Back/Forward works
  const searchParams = useSearchParams()
  const router = useRouter()

  const handleExitPractice = () => {
    setPracticeMode({
      active: false,
      subject: "",
      completed: false,
    })
    // remove the practice param without adding a new history entry
    try {
      router.replace(`/?tab=home`)
    } catch (e) {
      /* ignore during SSR or test contexts */
    }
  }

  const handlePracticeComplete = (score: number) => {
    setPracticeMode({
      active: true,
      subject: practiceMode.subject,
      completed: true,
      score: score,
    })
  }

  // Start practice and push a URL so Back returns here
  const handleStartPractice = (subject: string) => {
    try {
      router.push(`/?tab=home&practice=${encodeURIComponent(subject)}`)
    } catch (e) {
      /* ignore during SSR/test */
    }
    setPracticeMode({
      active: true,
      subject: subject,
      completed: false,
    })
  }

  // Sync practice mode with URL param
  useEffect(() => {
    const practiceParam = searchParams?.get("practice")
    if (practiceParam) {
      setPracticeMode({ active: true, subject: practiceParam, completed: false })
    } else {
      setPracticeMode((prev) => ({ active: false, subject: "", completed: false }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams?.toString()])

  if (practiceMode.active && practiceMode.completed) {
    return (
      <PracticeComplete
        subject={practiceMode.subject}
        score={practiceMode.score || 0}
        totalQuestions={5}
        xpEarned={practiceMode.score ? practiceMode.score * 10 : 0}
        onContinue={handleExitPractice}
        onRetry={() =>
          setPracticeMode({
            active: true,
            subject: practiceMode.subject,
            completed: false,
          })
        }
      />
    )
  }

  if (practiceMode.active) {
    return (
      <PracticeSession subject={practiceMode.subject} onComplete={handlePracticeComplete} onExit={handleExitPractice} />
    )
  }

  return (
  <div className="fixed inset-0 bg-gradient-to-b from-space-dark via-space-medium to-space-dark overflow-visible">
      <div className="fixed top-24 right-6 z-10 flex flex-col items-center">
        <div className="w-32 h-32">
          <div
            className={`relative w-full h-full cursor-pointer group transition-all duration-500 ${
              galaxyAnimating ? "scale-150 opacity-80" : ""
            }`}
            onClick={handleGalaxyClick}
          >
            <div className="main-galaxy w-full h-full bg-gradient-radial from-accent/30 via-accent/20 to-transparent rounded-full animate-spin-slow group-hover:scale-110 transition-transform duration-300">
              <div className="absolute inset-2 border border-accent/30 rounded-full animate-spin-reverse">
                <div className="absolute inset-2 border border-accent/20 rounded-full animate-spin-slow">
                  <div className="absolute inset-2 bg-gradient-radial from-accent/50 to-transparent rounded-full animate-pulse">
                    <div className="absolute inset-2 bg-accent/20 rounded-full flex items-center justify-center">
                      <div className="w-4 h-4 bg-accent rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-2 right-4 w-2 h-2 bg-green-400 rounded-full animate-orbit"></div>
              <div className="absolute bottom-3 left-3 w-1.5 h-1.5 bg-blue-400 rounded-full animate-orbit-reverse"></div>
              <div className="absolute top-1/2 right-1 w-1 h-1 bg-purple-400 rounded-full animate-orbit"></div>
            </div>
            <div className="absolute -inset-2 border border-accent/30 rounded-full group-hover:border-accent/60 transition-colors"></div>
          </div>
        </div>
        <span className="text-xs text-accent/80 mt-2">your galaxy</span>
      </div>

      {galaxyZoomed && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 animate-zoom-in">
          <div className="relative w-64 h-64 animate-galaxy-expand">
            <div className="w-full h-full bg-gradient-radial from-accent/40 via-accent/20 to-transparent rounded-full animate-spin-slow">
              <div className="absolute inset-4 border border-accent/40 rounded-full animate-spin-reverse">
                <div className="absolute inset-4 border border-accent/30 rounded-full animate-spin-slow">
                  <div className="absolute inset-4 bg-gradient-radial from-accent/60 to-transparent rounded-full animate-pulse">
                    <div className="absolute inset-8 bg-accent/30 rounded-full flex items-center justify-center">
                      <div className="w-8 h-8 bg-accent rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-8 right-16 w-6 h-6 bg-green-400 rounded-full animate-orbit shadow-lg"></div>
              <div className="absolute bottom-12 left-12 w-4 h-4 bg-blue-400 rounded-full animate-orbit-reverse shadow-lg"></div>
              <div className="absolute top-1/2 right-4 w-3 h-3 bg-purple-400 rounded-full animate-orbit shadow-lg"></div>
              <div className="absolute top-1/4 left-8 w-2 h-2 bg-red-400 rounded-full animate-orbit-reverse shadow-lg"></div>
              <div className="absolute bottom-1/4 right-1/3 w-2 h-2 bg-yellow-400 rounded-full animate-orbit shadow-lg"></div>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleGalaxyClose}
            className="absolute top-8 right-8 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
            size="sm"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      <div className="fixed top-6 left-44 z-10">
        <Badge className="bg-accent/20 text-accent border-accent text-lg px-4 py-2">2,450 XP</Badge>
      </div>

      <div className="fixed inset-0 flex items-center justify-center z-5">
        <div
          className="relative w-full max-w-7xl h-40 overflow-x-auto scrollbar-hide"
          style={{ transform: `translateX(${scrollPosition}px)` }}
        >
          <div className="flex items-center h-full px-8 min-w-max">
            {assignments.map((assignment, index) => (
              <div key={assignment.id} className="relative flex items-center">
                <div
                  className={`relative w-12 h-12 cursor-pointer transition-all duration-300 ${
                    assignment.current ? "scale-125" : "hover:scale-110"
                  }`}
                  onClick={(e) => {
                    const el = e.currentTarget as HTMLElement
                    const rect = el.getBoundingClientRect()
                    // anchor to center-top of the clicked element
                    setPopupAnchor({ left: rect.left + rect.width / 2, top: rect.top })
                    setOpenAssignmentId(openAssignmentId === assignment.id ? null : assignment.id)
                  }}
                  style={{
                    transform: `translateY(${Math.sin(index * 0.8) * 30}px) translateZ(${Math.cos(index * 0.5) * 10}px)`,
                    filter: `brightness(${1 + Math.sin(index * 0.3) * 0.2})`,
                  }}
                >
                  <div
                    className={`w-full h-full rounded-full ${
                      assignment.completed ? "bg-green-500" : assignment.current ? "bg-accent" : "bg-gray-500"
                    } animate-pulse shadow-lg`}
                  >
                    <div className="absolute inset-1 rounded-full bg-white/20"></div>
                  </div>

                  {assignment.current && (
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                      <div className="relative">
                        <Rocket className="w-8 h-8 text-accent animate-bounce" />
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  )}

                  {openAssignmentId === assignment.id && (
                    <Portal>
                      <div
                        ref={popupRef}
                        className="fixed z-50"
                        style={{
                          // position above the clicked element; use transform to align center and sit above
                          left: popupAnchor ? `${popupAnchor.left}px` : "50%",
                          top: popupAnchor ? `${popupAnchor.top}px` : `calc(6.5rem + var(--safe-area-inset-top, 0px))`,
                          maxWidth: `calc(100% - 2rem)`,
                          transform: popupAnchor ? `translate(-50%, calc(-100% - 8px))` : `translate(-50%, 0)`,
                        }}
                      >
                        <div>
                          <Card className="p-4 bg-card/95 backdrop-blur-sm border border-accent/50 w-full max-w-xl mx-auto">
                            <div className="text-sm font-semibold text-accent mb-3">{assignment.date}</div>
                            {assignment.current ? (
                              <div className="space-y-3">
                                <div className="text-sm font-semibold text-accent border-b border-accent/30 pb-2">
                                  Daily Assignments
                                </div>
                                {todaysPractices.map((practice, idx) => (
                                  <Button
                                    key={idx}
                                    size="sm"
                                    variant="outline"
                                    className="w-full text-xs border-accent/50 hover:bg-accent hover:text-accent-foreground bg-transparent justify-between"
                                    onClick={() => {
                                      handleStartPractice(practice.subject)
                                      setOpenAssignmentId(null)
                                    }}
                                  >
                                    <div className="flex items-center">
                                      <div className={`w-2 h-2 rounded-full ${practice.color} mr-2`}></div>
                                      {practice.subject}
                                    </div>
                                    <span className="text-xs text-muted-foreground">{practice.minutes} min</span>
                                  </Button>
                                ))}
                              </div>
                            ) : (
                              <div className="text-xs">
                                <div className="font-medium">{assignment.subject}</div>
                                <div className="text-muted-foreground">{assignment.task}</div>
                              </div>
                            )}
                          </Card>
                        </div>
                      </div>
                    </Portal>
                  )}
                </div>

                {index < assignments.length - 1 && (
                  <div className="relative w-20 mx-6">
                    <svg
                      width="80"
                      height="60"
                      viewBox="0 0 80 60"
                      className="absolute top-1/2 transform -translate-y-1/2"
                    >
                      <path
                        d={`M 0 30 Q 20 ${10 + Math.sin(index) * 15} 40 30 T 80 ${30 + Math.cos(index) * 10}`}
                        stroke="#facc15"
                        strokeWidth="2"
                        strokeDasharray="4,4"
                        fill="none"
                        className="animate-pulse"
                        style={{
                          filter: `drop-shadow(0 0 4px #facc15)`,
                        }}
                      />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-6 z-10">
        <div
          className={`transition-all duration-300 ease-in-out ${
            testNotificationsCollapsed ? "transform -translate-x-full" : "transform translate-x-0"
          }`}
        >
          <Card className="p-4 bg-card/80 backdrop-blur-sm glow-effect relative border-2 border-yellow-500">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-yellow-400">Upcoming Tests</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTestNotificationsCollapsed(true)}
                className="text-yellow-400 hover:text-yellow-300 p-1 h-6 w-6"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {upcomingTests.map((test) => (
                <div key={test.subject} className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-medium text-yellow-100">
                    {test.subject} test in {test.daysLeft} days!
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {testNotificationsCollapsed && (
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTestNotificationsCollapsed(false)}
              className="bg-card/80 backdrop-blur-sm border-2 border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-yellow-50 p-2 h-10 w-6 rounded-r-lg rounded-l-none"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="fixed bottom-6 right-6 z-10">
        {!showChatbot && (
          <Button
            onClick={() => setShowChatbot(true)}
            className="bg-accent/20 hover:bg-accent/30 text-accent border border-accent/50 backdrop-blur-sm px-6 py-3 h-auto"
            size="lg"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Something come up?</span>
              <div className="text-lg">🤔</div>
            </div>
          </Button>
        )}

        {showChatbot && (
          <Card className="w-80 h-96 bg-card/90 backdrop-blur-sm border border-accent/50 glow-effect">
            <div className="flex items-center justify-between p-4 border-b border-accent/30">
              <h3 className="text-sm font-semibold text-accent">AI Schedule Assistant</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowChatbot(false)}
                className="text-accent hover:text-accent-foreground p-1 h-6 w-6"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 h-full flex flex-col">
              <div className="flex-1 space-y-3 mb-4">
                <div className="text-xs text-muted-foreground">
                  Hi! I can help you reschedule assignments if something comes up. What do you need help with?
                </div>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full text-xs justify-start bg-transparent">
                    Reschedule today's practice
                  </Button>
                  <Button variant="outline" size="sm" className="w-full text-xs justify-start bg-transparent">
                    I have a family emergency
                  </Button>
                  <Button variant="outline" size="sm" className="w-full text-xs justify-start bg-transparent">
                    Move assignments to tomorrow
                  </Button>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 px-3 py-2 text-xs bg-background/50 border border-accent/30 rounded-md focus:outline-none focus:border-accent"
                />
                <Button size="sm" className="bg-accent text-accent-foreground">
                  Send
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
