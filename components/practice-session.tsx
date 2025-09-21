"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, ArrowRight, Trophy, Star } from "lucide-react"
import { AstronautClimber } from "./astronaut-climber"

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  subject: string
}

interface PracticeSessionProps {
  subject: string
  onComplete: (score: number) => void
  onExit: () => void
}

export function PracticeSession({ subject, onComplete, onExit }: PracticeSessionProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])

  // Mock questions - in real app, these would come from API
  const questions: Question[] = [
    {
      id: 1,
      question: "What is the atomic number of Carbon?",
      options: ["4", "6", "8", "12"],
      correctAnswer: 1,
      explanation: "Carbon has 6 protons, which determines its atomic number.",
      subject: "Chemistry",
    },
    {
      id: 2,
      question: "Which of the following is a noble gas?",
      options: ["Oxygen", "Nitrogen", "Helium", "Hydrogen"],
      correctAnswer: 2,
      explanation: "Helium is a noble gas with a complete outer electron shell.",
      subject: "Chemistry",
    },
    {
      id: 3,
      question: "What is the chemical formula for water?",
      options: ["H2O", "CO2", "NaCl", "CH4"],
      correctAnswer: 0,
      explanation: "Water consists of two hydrogen atoms and one oxygen atom.",
      subject: "Chemistry",
    },
    {
      id: 4,
      question: "What type of bond forms between metals and non-metals?",
      options: ["Covalent", "Ionic", "Metallic", "Hydrogen"],
      correctAnswer: 1,
      explanation: "Ionic bonds form when electrons are transferred from metals to non-metals.",
      subject: "Chemistry",
    },
    {
      id: 5,
      question: "Which element has the symbol 'Au'?",
      options: ["Silver", "Gold", "Aluminum", "Argon"],
      correctAnswer: 1,
      explanation: "Au comes from the Latin word 'aurum' meaning gold.",
      subject: "Chemistry",
    },
  ]

  const progress = ((currentQuestion + 1) / questions.length) * 100
  const climbProgress = (answers.filter(Boolean).length / questions.length) * 100

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleSubmit = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === questions[currentQuestion].correctAnswer
    const newAnswers = [...answers, isCorrect]
    setAnswers(newAnswers)

    if (isCorrect) {
      setScore(score + 1)
    }

    setShowResult(true)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      // Session complete
      onComplete(score)
    }
  }

  const currentQ = questions[currentQuestion]
  const isCorrect = selectedAnswer === currentQ.correctAnswer

  return (
    <div className="practice-root min-h-screen p-6 flex">
      {/* Question Side */}
      <div className="flex-1 max-w-2xl">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Badge variant="outline" className="border-accent text-accent">
              {subject}
            </Badge>
            <Button variant="ghost" onClick={onExit} className="text-muted-foreground hover:text-foreground">
              Exit Practice
            </Button>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <Progress value={progress} className="flex-1 h-2" />
          </div>
        </div>

        <Card className="p-6 bg-card/80 backdrop-blur-sm">
          <h2 className="text-xl font-semibold mb-6">{currentQ.question}</h2>

          <div className="space-y-3 mb-6">
            {currentQ.options.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswer === index ? "default" : "outline"}
                className={`btn-option w-full text-left justify-start p-4 h-auto ${
                  selectedAnswer === index ? "bg-accent text-accent-foreground" : "hover:bg-muted/50"
                } ${
                  showResult && index === currentQ.correctAnswer
                    ? "correct"
                    : showResult && selectedAnswer === index && !isCorrect
                      ? "incorrect"
                      : ""
                }`}
                onClick={() => !showResult && handleAnswerSelect(index)}
                disabled={showResult}
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold">
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span>{option}</span>
                  {showResult && index === currentQ.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                  )}
                  {showResult && selectedAnswer === index && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                  )}
                </div>
              </Button>
            ))}
          </div>

          {showResult && (
            <Card className="p-4 bg-muted/20 mb-6">
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                )}
                <div>
                  <p className="font-medium mb-2">{isCorrect ? "Correct!" : "Incorrect"}</p>
                  <p className="text-sm text-muted-foreground">{currentQ.explanation}</p>
                </div>
              </div>
            </Card>
          )}

          <div className="flex justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="w-4 h-4 text-accent" />
              Score: {score}/{questions.length}
            </div>

            {!showResult ? (
              <Button
                onClick={handleSubmit}
                disabled={selectedAnswer === null}
                className="bg-accent text-accent-foreground"
              >
                Submit Answer
              </Button>
            ) : (
              <Button onClick={handleNext} className="bg-accent text-accent-foreground">
                {currentQuestion < questions.length - 1 ? (
                  <>
                    Next Question
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  <>
                    Complete Session
                    <Trophy className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Astronaut Climber Side */}
      <div className="w-80 ml-6">
        <AstronautClimber progress={climbProgress} />
      </div>
    </div>
  )
}
