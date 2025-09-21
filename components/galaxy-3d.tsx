"use client"

import { useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Text, Html, Environment, Stars } from "@react-three/drei"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Assignment {
  id: number
  subject: string
  task: string
  completed: boolean
  day: string
  position: [number, number, number]
}

function AssignmentStar({
  assignment,
  onHover,
  onLeave,
  onClick,
}: {
  assignment: Assignment
  onHover: (id: number) => void
  onLeave: () => void
  onClick: (assignment: Assignment) => void
}) {
  const meshRef = useRef<any>()
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime + assignment.id) * 0.01
    }
  })

  return (
    <group position={assignment.position}>
      <mesh
        ref={meshRef}
        onPointerEnter={() => {
          setHovered(true)
          onHover(assignment.id)
        }}
        onPointerLeave={() => {
          setHovered(false)
          onLeave()
        }}
        onClick={() => onClick(assignment)}
        scale={hovered ? 1.2 : 1}
      >
        <sphereGeometry args={[assignment.completed ? 0.3 : 0.5, 16, 16]} />
        <meshStandardMaterial
          color={assignment.completed ? "#4ade80" : "#ffcc00"}
          emissive={assignment.completed ? "#22c55e" : "#fbbf24"}
          emissiveIntensity={hovered ? 0.5 : 0.2}
        />
      </mesh>

      {/* Trail effect */}
      <mesh position={[-0.5, 0, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ffcc00" emissive="#fbbf24" emissiveIntensity={0.1} transparent opacity={0.6} />
      </mesh>

      {hovered && (
        <Html distanceFactor={10}>
          <Card className="p-3 bg-card/90 backdrop-blur-sm border border-accent">
            <p className="text-sm font-medium text-foreground">{assignment.subject}</p>
            <p className="text-xs text-muted-foreground">{assignment.task}</p>
            <p className="text-xs text-accent mt-1">{assignment.day}</p>
          </Card>
        </Html>
      )}
    </group>
  )
}

function Avatar({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<any>()

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1
    }
  })

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#4c6ef5" emissive="#3b82f6" emissiveIntensity={0.3} />
      </mesh>
      <Text
        position={[0, -0.5, 0]}
        fontSize={0.2}
        color="#ffcc00"
        anchorX="center"
        anchorY="middle"
        font="/fonts/Geist-Bold.ttf"
      >
        You
      </Text>
    </group>
  )
}

function Galaxy3DScene({
  assignments,
  onAssignmentClick,
}: {
  assignments: Assignment[]
  onAssignmentClick: (assignment: Assignment) => void
}) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)

  return (
    <>
      <Environment preset="night" />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffcc00" />

      {assignments.map((assignment) => (
        <AssignmentStar
          key={assignment.id}
          assignment={assignment}
          onHover={setHoveredStar}
          onLeave={() => setHoveredStar(null)}
          onClick={onAssignmentClick}
        />
      ))}

      <Avatar position={assignments[2]?.position || [0, 0, 0]} />

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={20}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  )
}

export function Galaxy3D() {
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)

  const assignments: Assignment[] = [
    {
      id: 1,
      subject: "Chemistry",
      task: "Atomic Structure Review",
      completed: true,
      day: "Mon",
      position: [-4, 0, 0],
    },
    {
      id: 2,
      subject: "Math",
      task: "Calculus Practice",
      completed: true,
      day: "Tue",
      position: [-2, 1, -1],
    },
    {
      id: 3,
      subject: "Physics",
      task: "Motion Problems",
      completed: false,
      day: "Wed",
      position: [0, 0, 0],
    },
    {
      id: 4,
      subject: "Chemistry",
      task: "Chemical Bonds",
      completed: false,
      day: "Thu",
      position: [2, -1, 1],
    },
    {
      id: 5,
      subject: "Math",
      task: "Integration",
      completed: false,
      day: "Fri",
      position: [4, 0, 0],
    },
  ]

  const handleAssignmentClick = (assignment: Assignment) => {
    setSelectedAssignment(assignment)
  }

  return (
    <div className="relative w-full h-full min-h-screen">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 75 }}
        style={{ width: "100%", height: "100%" }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <Galaxy3DScene assignments={assignments} onAssignmentClick={handleAssignmentClick} />
      </Canvas>

      {selectedAssignment && (
        <div className="absolute top-4 left-4 z-10">
          <Card className="p-4 bg-card/90 backdrop-blur-sm border border-accent">
            <h3 className="font-semibold text-accent">{selectedAssignment.subject}</h3>
            <p className="text-sm text-foreground mt-1">{selectedAssignment.task}</p>
            <p className="text-xs text-muted-foreground mt-2">Due: {selectedAssignment.day}</p>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                className="bg-accent text-accent-foreground"
                onClick={() => setSelectedAssignment(null)}
              >
                Start Practice
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSelectedAssignment(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
