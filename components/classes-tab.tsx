"use client"

import { useState, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  BookOpen,
  Upload,
  FileText,
  Calendar,
  Brain,
  HelpCircle,
  Plus,
  Camera,
  Edit,
  X,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react"

export function ClassesTab() {
  const [selectedClass, setSelectedClass] = useState<string | null>(null)
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "ai">("overview")
  const [showGradeExplanation, setShowGradeExplanation] = useState<string | null>(null)
  const [showAllMaterials, setShowAllMaterials] = useState(false)
  const [revealedGrades, setRevealedGrades] = useState<string[]>([])
  const [showFlashcards, setShowFlashcards] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState<string | null>(null)
  const [uploadPreview, setUploadPreview] = useState<any[] | null>(null)
  const classes = [
    {
      id: "math",
      name: "Calculus",
      color: "bg-blue-500",
      predictedGrade: "A",
      currentGrade: 92,
      explanation: "Strong analytical skills and consistent homework completion.",
    },
    {
      id: "english",
      name: "English Literature",
      color: "bg-red-500",
      predictedGrade: "A-",
      currentGrade: 89,
      explanation: "Your essays show great analysis, but work on grammar and citation formatting.",
    },
    {
      id: "history",
      name: "World History",
      color: "bg-yellow-500",
      predictedGrade: "B",
      currentGrade: 81,
      explanation: "Participation is excellent, but study more for tests to improve your grade.",
    },
    {
      id: "biology",
      name: "Biology",
      color: "bg-teal-500",
      predictedGrade: "A",
      currentGrade: 94,
      explanation: "Outstanding work! Keep up the excellent lab work and test performance.",
    },
  ]

  const units = [
    { name: "Unit 1: Atomic Structure", completed: true },
    { name: "Unit 2: Chemical Bonds", completed: true },
    { name: "Unit 3: Reactions", completed: false, current: true },
    { name: "Unit 4: Thermodynamics", completed: false },
  ]

  const pastMaterials = [
    { name: "Chapter 3 Notes.pdf", type: "notes", date: "Dec 10" },
    { name: "Atomic Structure Slides.pptx", type: "slides", date: "Dec 8" },
    { name: "Lab Report Template.docx", type: "notes", date: "Dec 5" },
    { name: "Periodic Table Guide.pdf", type: "notes", date: "Dec 3" },
    { name: "Chemical Bonds Presentation.pptx", type: "slides", date: "Nov 28" },
    { name: "Molecular Geometry Notes.pdf", type: "notes", date: "Nov 25" },
  ]
  const [recentUploads, setRecentUploads] = useState(pastMaterials.slice(0,4))
  const [recentSyllabus, setRecentSyllabus] = useState<any[] | null>(null)
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/syllabus/recent')
        if (!res.ok) return
        const data = await res.json()
        if (mounted && Array.isArray(data.items)) setRecentSyllabus(data.items)
      } catch (e) {
        // ignore
      }
    })()
    return () => { mounted = false }
  }, [])

  const pastTests = [
    { name: "Derivatives", grade: 85, date: "Dec 12" },
    { name: "Limits", grade: 92, date: "Nov 28" },
    { name: "Functions", grade: 78, date: "Nov 15" },
  ]

  const pastAIGenerated = [
    { name: "Chemical Bonds Study Guide", type: "study-guide", date: "Dec 10" },
    { name: "Atomic Structure Quiz", type: "quiz", date: "Dec 8" },
    { name: "Periodic Table Flashcards", type: "flashcards", date: "Dec 5" },
    { name: "Reactions Practice Test", type: "test", date: "Dec 3" },
  ]

  const flashcardSet = [
    { front: "What is an atom?", back: "The smallest unit of matter that retains the properties of an element" },
    { front: "What is a molecule?", back: "Two or more atoms bonded together" },
    { front: "What is an ion?", back: "An atom or molecule with a net electric charge" },
  ]

  const [currentFlashcard, setCurrentFlashcard] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)

  const toggleGradeReveal = (testName: string) => {
    setRevealedGrades((prev) =>
      prev.includes(testName) ? prev.filter((name) => name !== testName) : [...prev, testName],
    )
  }

  if (showFlashcards) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Button
              variant="outline"
              onClick={() => setShowFlashcards(false)}
              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-glow">Periodic Table Flashcards</h1>
          </div>

          <div className="flex justify-center">
            <Card
              className="w-96 h-64 p-8 bg-card/80 backdrop-blur-sm cursor-pointer"
              onClick={() => setShowAnswer(!showAnswer)}
            >
              <div className="h-full flex items-center justify-center text-center">
                <p className="text-lg">
                  {showAnswer ? flashcardSet[currentFlashcard].back : flashcardSet[currentFlashcard].front}
                </p>
              </div>
            </Card>
          </div>

          <div className="flex justify-center gap-4 mt-8">
            <Button
              variant="outline"
              onClick={() => {
                setCurrentFlashcard(Math.max(0, currentFlashcard - 1))
                setShowAnswer(false)
              }}
              disabled={currentFlashcard === 0}
              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
            >
              Previous
            </Button>
            <span className="flex items-center text-muted-foreground">
              {currentFlashcard + 1} / {flashcardSet.length}
            </span>
            <Button
              variant="outline"
              onClick={() => {
                setCurrentFlashcard(Math.min(flashcardSet.length - 1, currentFlashcard + 1))
                setShowAnswer(false)
              }}
              disabled={currentFlashcard === flashcardSet.length - 1}
              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (selectedClass) {
    const classData = classes.find((c) => c.id === selectedClass)

    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Button
              variant="outline"
              onClick={() => setSelectedClass(null)}
              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
            >
              ← Back to Classes
            </Button>
            <div className={`w-4 h-4 rounded-full ${classData?.color}`} />
            <h1 className="text-3xl font-bold text-glow">{classData?.name}</h1>
          </div>

          <div className="flex gap-4 mb-6">
            <Button
              variant={activeSubTab === "overview" ? "default" : "outline"}
              onClick={() => setActiveSubTab("overview")}
              className={
                activeSubTab === "overview"
                  ? "bg-accent text-accent-foreground"
                  : "border-accent text-accent hover:bg-accent hover:text-accent-foreground"
              }
            >
              Overview
            </Button>
            <Button
              variant={activeSubTab === "ai" ? "default" : "outline"}
              onClick={() => setActiveSubTab("ai")}
              className={
                activeSubTab === "ai"
                  ? "bg-accent text-accent-foreground"
                  : "border-accent text-accent hover:bg-accent hover:text-accent-foreground"
              }
            >
              AI
            </Button>
          </div>

          {activeSubTab === "overview" ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6 bg-card/80 backdrop-blur-sm">
                  <h2 className="text-xl font-semibold mb-4">Course Materials</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <Button
                      variant="outline"
                      className="h-20 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                    >
                      <Upload className="w-6 h-6" />
                      Upload PPT Slides
                    </Button>
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.csv"
                        className="hidden"
                          onChange={async (e) => {
                          const input = e.currentTarget
                          const f = input?.files?.[0]
                          if (!f) return
                          setUploading(true)
                          setUploadMessage('Uploading...')
                          setUploadPreview(null)
                          try {
                            const array = await f.arrayBuffer()
                            const b64 = Buffer.from(array).toString('base64')
                            // use pages fallback endpoint which is reliable in dev
                            const res = await fetch('/api/syllabus/upload-fallback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: f.name, data: b64 }) })
                            const data = await res.json()
                            if (!res.ok) throw new Error(data.error || 'Upload failed')
                            setUploadMessage(`Saved ${data.count} items.`)
                            setUploadPreview(data.items || null)
                            // Map items to recentUploads entries and prepend
                            if (Array.isArray(data.items) && data.items.length) {
                              const mapped = data.items.map((it: any) => ({
                                name: it.assignment || 'Syllabus Item',
                                type: 'notes',
                                date: new Date().toLocaleDateString(),
                              }))
                              setRecentUploads((prev) => [...mapped, ...prev].slice(0, 6))
                            }
                          } catch (err: any) {
                            setUploadMessage(err.message || String(err))
                          } finally {
                            setUploading(false)
                            // reset input so same file can be selected again (guarded)
                            if (input) input.value = ''
                          }
                        }}
                      />

                      <Button
                        variant="outline"
                        className="h-20 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <FileText className="w-6 h-6" />
                        Upload Syllabus
                      </Button>

                      {uploadMessage && (
                        <div className="mt-3 text-sm text-muted-foreground">{uploadMessage}</div>
                      )}

                      {uploadPreview && uploadPreview.length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-sm font-medium mb-2 text-muted-foreground">Uploaded items (preview)</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {uploadPreview.slice(0,6).map((it: any, idx: number) => (
                              <div key={idx} className="p-3 bg-muted/10 border border-border rounded-md shadow-sm">
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-col">
                                      <div className="flex items-baseline gap-2">
                                        <strong className="truncate text-sm">{it.assignment}</strong>
                                        {it.course && <span className="text-xs text-muted-foreground">{it.course}</span>}
                                      </div>
                                      <div className="text-xs text-muted-foreground mt-1 line-clamp-3">{(it.description||'').slice(0,180)}</div>
                                    </div>
                                  </div>
                                  <div className="flex-shrink-0 text-right flex flex-col items-end justify-center">
                                    <div className="inline-flex items-center gap-2 px-2 py-1 text-xs font-semibold rounded bg-accent/20 text-accent ring-1 ring-accent/20">
                                      <Calendar className="w-3 h-3" />
                                      <span>{it.dueDateISO ? new Date(it.dueDateISO).toLocaleDateString() : (it.dueDate || 'No due')}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-2">{it.maxPoints ?? 'N/A'} pts</div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Recent syllabus items from DB */}
                      {recentSyllabus && (
                        <div className="mt-4 p-2 bg-muted/10 rounded">
                          <h4 className="text-sm font-medium mb-2">Syllabus items</h4>
                          {['assignment','quiz','exam','reading','other'].map((t) => {
                            const bucket = recentSyllabus!.filter((it:any)=>((it.itemType||'other').toLowerCase()===t)).slice(0,5)
                            if (!bucket.length) return null
                            return (
                              <div key={t} className="mb-3">
                                <div className="text-xs font-semibold mb-1 capitalize">{t}s</div>
                                <ul className="text-sm space-y-1">
                                  {bucket.map((it:any)=> (
                                    <li key={it.id} className="flex justify-between">
                                      <div>
                                        <strong>{it.assignment}</strong>
                                        <div className="text-xs text-muted-foreground">{it.course ? `${it.course} • ` : ''}{it.professor || ''}</div>
                                      </div>
                                      <div className="text-xs text-muted-foreground">{it.dueDateISO ? new Date(it.dueDateISO).toLocaleDateString() : (it.dueDate || '—')}</div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </>
                  </div>

                    <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">Recent Uploads</h3>
                    {recentUploads.map((material, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded">
                        <div className="flex items-center gap-2">
                          {material.type === "slides" ? (
                            <Upload className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                          <span className="text-sm">{material.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{material.date}</span>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAllMaterials(true)}
                      className="text-accent hover:text-accent-foreground"
                    >
                      See all
                    </Button>
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="p-6 bg-card/80 backdrop-blur-sm">
                  <h2 className="text-xl font-semibold mb-4">Submit Test/Quiz Scores</h2>
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <input
                        type="text"
                        placeholder="Test/Quiz name"
                        className="flex-1 px-3 py-2 bg-input rounded border border-border focus:border-accent text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Score %"
                        className="w-20 px-3 py-2 bg-input rounded border border-border focus:border-accent text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                      >
                        <Camera className="w-3 h-3 mr-1" />
                        Photo
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Note
                      </Button>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">Past Tests</h3>
                    {pastTests.map((test, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded">
                        <span className="text-sm">{test.name}</span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleGradeReveal(test.name)}
                            className="p-1 h-6 w-6"
                          >
                            {revealedGrades.includes(test.name) ? (
                              <EyeOff className="w-3 h-3" />
                            ) : (
                              <Eye className="w-3 h-3" />
                            )}
                          </Button>
                          {revealedGrades.includes(test.name) && (
                            <span className="text-sm font-medium">{test.grade}%</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            /* Added AI subtab with generation tools and past AI items */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6 bg-card/80 backdrop-blur-sm">
                  <h2 className="text-xl font-semibold mb-4">Generate Study Materials</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Button className="h-20 flex-col gap-2 bg-accent text-accent-foreground hover:bg-accent/80">
                      <FileText className="w-6 h-6" />
                      Study Guide
                    </Button>
                    <Button className="h-20 flex-col gap-2 bg-accent text-accent-foreground hover:bg-accent/80">
                      <Brain className="w-6 h-6" />
                      Practice Test
                    </Button>
                    <Button
                      className="h-20 flex-col gap-2 bg-accent text-accent-foreground hover:bg-accent/80"
                      onClick={() => setShowFlashcards(true)}
                    >
                      <Plus className="w-6 h-6" />
                      Flashcards
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Choose Materials</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Button
                        variant="outline"
                        className="h-16 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                      >
                        <Upload className="w-5 h-5" />
                        Upload New Material
                      </Button>
                      <Button
                        variant="outline"
                        className="h-16 flex-col gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                      >
                        <FileText className="w-5 h-5" />
                        Use Existing Materials
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="p-6 bg-card/80 backdrop-blur-sm">
                  <h2 className="text-xl font-semibold mb-4">Past AI Generated</h2>
                  <div className="space-y-3">
                    {pastAIGenerated.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-muted/20 rounded cursor-pointer hover:bg-muted/30"
                      >
                        <div className="flex items-center gap-2">
                          {item.type === "study-guide" && <FileText className="w-4 h-4" />}
                          {item.type === "quiz" && <Brain className="w-4 h-4" />}
                          {item.type === "test" && <Brain className="w-4 h-4" />}
                          {item.type === "flashcards" && <Plus className="w-4 h-4" />}
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{item.date}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>

        {showAllMaterials && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="p-6 bg-card/90 backdrop-blur-sm max-w-md w-full mx-4 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">All Course Materials</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAllMaterials(false)} className="p-1 h-6 w-6">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {pastMaterials.map((material, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded">
                    <div className="flex items-center gap-2">
                      {material.type === "slides" ? <Upload className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                      <span className="text-sm">{material.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{material.date}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <BookOpen className="w-8 h-8 text-accent" />
          <h1 className="text-3xl font-bold text-glow">Classes</h1>
        </div>

        <Card className="p-4 bg-card/80 backdrop-blur-sm mb-8">
          <h2 className="text-lg font-semibold mb-3">Grade Predictions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {classes.map((cls) => (
              <div key={cls.id} className="relative">
                <Card className="p-3 bg-muted/20 border border-accent/30">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${cls.color}`} />
                      <span className="font-medium text-xs truncate">{cls.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-accent hover:text-accent-foreground p-0 h-4 w-4"
                      onClick={() => setShowGradeExplanation(showGradeExplanation === cls.id ? null : cls.id)}
                    >
                      <HelpCircle className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="text-lg font-bold text-accent">{cls.predictedGrade}</div>
                  <Progress value={cls.currentGrade} className="mt-1 h-1" />
                  <div className="text-xs text-muted-foreground mt-1">{cls.currentGrade}%</div>
                </Card>

                {showGradeExplanation === cls.id && (
                  <div className="absolute top-full left-0 right-0 mt-2 z-10">
                    <Card className="p-3 bg-card/90 backdrop-blur-sm border border-accent/50">
                      <p className="text-xs">{cls.explanation}</p>
                    </Card>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <Card
              key={cls.id}
              className="p-8 cursor-pointer transition-all hover:scale-105 bg-card/80 backdrop-blur-sm border border-accent/30 hover:border-accent shadow-lg hover:shadow-yellow-500/20 hover:shadow-2xl"
              onClick={() => setSelectedClass(cls.id)}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-8 h-8 rounded-full ${cls.color} shadow-lg`} />
                <h3 className="text-2xl font-semibold">{cls.name}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Predicted Grade</span>
                  <Badge variant="outline" className="border-accent text-accent text-lg px-3 py-1">
                    {cls.predictedGrade}
                  </Badge>
                </div>
                <Progress value={cls.currentGrade} className="h-3" />
                <div className="text-right text-sm text-muted-foreground">{cls.currentGrade}%</div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
