"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"

interface AstronautClimberProps {
  progress: number // 0-100
}

export function AstronautClimber({ progress }: AstronautClimberProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress)
    }, 300)
    return () => clearTimeout(timer)
  }, [progress])

  const astronautPosition = (animatedProgress / 100) * 80 // 80% of mountain height

  return (
    <Card className="p-6 bg-card/80 backdrop-blur-sm h-full">
      <h3 className="text-lg font-semibold mb-4 text-accent text-center">Climb to Success!</h3>

      <div className="relative h-96 bg-gradient-to-t from-muted/40 to-transparent rounded-lg overflow-hidden">
        {/* Mountain Background */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 400" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mountain" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4c6ef5" />
              <stop offset="50%" stopColor="#2d1b69" />
              <stop offset="100%" stopColor="#1a1a2e" />
            </linearGradient>
          </defs>
          <polygon points="0,400 100,50 200,400" fill="url(#mountain)" opacity="0.8" />
        </svg>

        {/* Mountain Path */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 400" preserveAspectRatio="none">
          <path
            d="M 20 380 Q 50 300 80 250 Q 110 200 140 150 Q 170 100 180 60"
            stroke="#ffcc00"
            strokeWidth="3"
            fill="none"
            strokeDasharray="5,5"
            className="twinkle-animation"
          />
        </svg>

        {/* Progress Markers */}
        {[20, 40, 60, 80, 100].map((marker, index) => (
          <div
            key={marker}
            className={`absolute w-3 h-3 rounded-full transition-all duration-500 ${
              animatedProgress >= marker ? "bg-accent glow-effect" : "bg-muted border border-muted-foreground"
            }`}
            style={{
              left: `${30 + index * 15}%`,
              bottom: `${15 + marker * 0.7}%`,
            }}
          />
        ))}

        {/* Astronaut */}
        <div
          className="absolute transition-all duration-1000 ease-out"
          style={{
            left: `${25 + (astronautPosition / 100) * 40}%`,
            bottom: `${15 + astronautPosition * 0.7}%`,
            transform: "translate(-50%, 50%)",
          }}
        >
          <div className="text-2xl animate-bounce">🧑‍🚀</div>
        </div>

        {/* Summit Star */}
        <div
          className={`absolute top-4 left-1/2 transform -translate-x-1/2 transition-all duration-500 ${
            animatedProgress >= 100 ? "text-4xl glow-effect animate-pulse" : "text-2xl opacity-50"
          }`}
        >
          ⭐
        </div>

        {/* Progress Text */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">{Math.round(animatedProgress)}%</div>
            <div className="text-xs text-muted-foreground">
              {animatedProgress >= 100 ? "Summit Reached!" : "Keep Climbing!"}
            </div>
          </div>
        </div>
      </div>

      {/* Motivational Messages */}
      <div className="mt-4 text-center">
        {animatedProgress === 0 && (
          <p className="text-sm text-muted-foreground">Start answering questions to begin your climb!</p>
        )}
        {animatedProgress > 0 && animatedProgress < 50 && (
          <p className="text-sm text-accent">Great start! Keep going! 🚀</p>
        )}
        {animatedProgress >= 50 && animatedProgress < 100 && (
          <p className="text-sm text-accent">You're halfway there! Almost at the summit! ⛰️</p>
        )}
        {animatedProgress >= 100 && (
          <p className="text-sm text-accent font-semibold">Congratulations! You've reached the summit! 🏆</p>
        )}
      </div>
    </Card>
  )
}
