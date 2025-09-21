"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trophy, Star, ArrowRight, RotateCcw } from "lucide-react"

interface PracticeCompleteProps {
  subject: string
  score: number
  totalQuestions: number
  xpEarned: number
  onContinue: () => void
  onRetry: () => void
}

export function PracticeComplete({
  subject,
  score,
  totalQuestions,
  xpEarned,
  onContinue,
  onRetry,
}: PracticeCompleteProps) {
  const percentage = Math.round((score / totalQuestions) * 100)
  const isExcellent = percentage >= 80
  const isGood = percentage >= 60

  const getPerformanceMessage = () => {
    if (isExcellent) return "Excellent work! You're mastering this topic! 🌟"
    if (isGood) return "Good job! You're making great progress! 👍"
    return "Keep practicing! You'll get there! 💪"
  }

  const getPerformanceColor = () => {
    if (isExcellent) return "text-green-400"
    if (isGood) return "text-accent"
    return "text-orange-400"
  }

  return (
    <div className="practice-complete-root min-h-screen p-6 flex items-center justify-center">
      <Card className="p-8 bg-card/90 backdrop-blur-sm max-w-md w-full text-center border border-accent">
        {/* Trophy Animation */}
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Trophy className={`w-16 h-16 ${getPerformanceColor()} glow-effect`} />
          </div>
          <h1 className="text-2xl font-bold text-accent mb-2">Practice Complete!</h1>
          <Badge variant="outline" className="border-accent text-accent">
            {subject}
          </Badge>
        </div>

        {/* Score Display */}
        <div className="mb-6">
          <div className="text-4xl font-bold text-accent mb-2">
            {score}/{totalQuestions}
          </div>
          <div className={`text-lg font-semibold ${getPerformanceColor()} mb-2`}>{percentage}% Correct</div>
          <p className="text-sm text-muted-foreground">{getPerformanceMessage()}</p>
        </div>

        {/* XP Earned */}
        <Card className="p-4 bg-accent/10 border border-accent/20 mb-6">
          <div className="flex items-center justify-center gap-2">
            <Star className="w-5 h-5 text-accent" />
            <span className="font-semibold">+{xpEarned} XP Earned!</span>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button onClick={onContinue} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            Continue Journey
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <Button
            onClick={onRetry}
            variant="outline"
            className="w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Practice Again
          </Button>
        </div>

        {/* Performance Breakdown */}
        <div className="mt-6 pt-6 border-t border-border">
          <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Performance Breakdown</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-green-400 font-semibold">{score}</div>
              <div className="text-muted-foreground">Correct</div>
            </div>
            <div>
              <div className="text-red-400 font-semibold">{totalQuestions - score}</div>
              <div className="text-muted-foreground">Incorrect</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
