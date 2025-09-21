"use client"

import { useState, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Html } from "@react-three/drei"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users, Trophy, Zap, UserPlus } from "lucide-react"

type Friend = {
  id: number
  name: string
  xp: number
  planets: string[]
  streak: number
  avatar: string
}

function FriendGalaxy({
  friend,
  position,
  onClick,
  onHover,
  isHovered,
  isZoomed,
}: {
  friend: Friend
  position: [number, number, number]
  onClick: () => void
  onHover: (id: number | null) => void
  isHovered: boolean
  isZoomed: boolean
}) {
  const meshRef = useRef<any>(null)
  const planetsRef = useRef<any[]>([])

  useFrame((state) => {
    if (meshRef.current && !isZoomed) {
      meshRef.current.rotation.y += 0.005
      // Gentle floating motion
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2
    }

    // Animate planets orbiting around the galaxy center
    planetsRef.current.forEach((planet, index) => {
      if (planet) {
        const time = state.clock.elapsedTime
        const radius = 1.5 + index * 0.3
        const speed = 0.5 + index * 0.2
        planet.position.x = Math.cos(time * speed + index) * radius
        planet.position.z = Math.sin(time * speed + index) * radius
        planet.position.y = Math.sin(time * speed * 2 + index) * 0.2
      }
    })
  })

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={onClick}
      onPointerOver={() => onHover(friend.id)}
      onPointerOut={() => onHover(null)}
      scale={isZoomed ? 3 : 1}
    >
      {/* Galaxy core */}
      <mesh>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial
          color={isHovered ? "#60a5fa" : "#3b82f6"}
          emissive={isHovered ? "#1e40af" : "#1e3a8a"}
          emissiveIntensity={isHovered ? 0.3 : 0.1}
        />
      </mesh>

      {/* Orbital ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2, 0.05, 8, 32]} />
        <meshStandardMaterial color="#60a5fa" emissive="#1e40af" emissiveIntensity={0.2} transparent opacity={0.6} />
      </mesh>

      {/* Planets */}
  {friend.planets.map((planet, index) => (
  <mesh key={index} ref={(el) => { planetsRef.current[index] = el; return undefined }} position={[1.5 + index * 0.3, 0, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color={index === 0 ? "#10b981" : index === 1 ? "#f59e0b" : "#ef4444"}
            emissive={index === 0 ? "#065f46" : index === 1 ? "#92400e" : "#7f1d1d"}
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      {/* Friend info overlay */}
      <Html position={[0, -2, 0]} center>
        <div className="text-center pointer-events-none">
          <Avatar className="w-8 h-8 border border-accent mx-auto mb-1">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
              {friend.avatar}
            </AvatarFallback>
          </Avatar>
          <div className="text-xs text-white font-medium mb-1">{friend.name}</div>
          <div className="flex gap-1 justify-center">
            <Badge variant="secondary" className="bg-accent/80 text-accent-foreground text-xs px-1 py-0">
              {friend.xp.toLocaleString()}
            </Badge>
            <Badge
              variant="secondary"
              className="bg-yellow-500/80 text-yellow-900 text-xs px-1 py-0 flex items-center gap-1"
            >
              <Zap className="w-2 h-2" />
              {friend.streak}
            </Badge>
          </div>
        </div>
      </Html>

      {/* Hover stats */}
      {isHovered && (
        <Html position={[3, 1, 0]} center>
          <div className="bg-card/90 backdrop-blur-sm border border-accent/50 rounded-lg p-3 text-sm pointer-events-none">
            <div className="text-accent font-medium mb-2">{friend.name}'s Galaxy</div>
            <div className="space-y-1 text-xs">
              <div>XP: {friend.xp.toLocaleString()}</div>
              <div>Streak: {friend.streak} days</div>
              <div>Planets: {friend.planets.length}</div>
            </div>
          </div>
        </Html>
      )}

      {/* Zoomed view challenge button */}
      {isZoomed && (
        <Html position={[0, -4, 0]} center>
          <Button
            className="bg-accent hover:bg-accent/80 text-accent-foreground pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation()
              // Handle challenge logic
            }}
          >
            <Trophy className="w-4 h-4 mr-2" />
            Challenge {friend.name}
          </Button>
        </Html>
      )}
    </group>
  )
}

function SpaceBackground() {
  const starsRef = useRef<any>(null)

  useFrame(() => {
    if (starsRef.current) {
      starsRef.current.rotation.y += 0.0005
    }
  })

  // Generate random star positions
  const starPositions = new Float32Array(1000 * 3)
  for (let i = 0; i < 1000; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 200
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 200
    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 200
  }

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={1000} array={starPositions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.5} />
    </points>
  )
}

export function FriendsTab() {
  const [hoveredFriend, setHoveredFriend] = useState<number | null>(null)
  const [zoomedFriend, setZoomedFriend] = useState<number | null>(null)

  const friends = [
    {
      id: 1,
      name: "Alex Chen",
      xp: 3200,
      planets: ["Earth-like", "Desert", "Ice"],
      streak: 15,
      avatar: "AC",
    },
    {
      id: 2,
      name: "Sarah Kim",
      xp: 2800,
      planets: ["Forest", "Ocean", "Volcanic"],
      streak: 12,
      avatar: "SK",
    },
    {
      id: 3,
      name: "Marcus Johnson",
      xp: 4100,
      planets: ["Crystal", "Gas Giant", "Rocky"],
      streak: 23,
      avatar: "MJ",
    },
    {
      id: 4,
      name: "Emma Davis",
      xp: 2400,
      planets: ["Jungle", "Arctic"],
      streak: 8,
      avatar: "ED",
    },
    {
      id: 5,
      name: "Ryan Park",
      xp: 3800,
      planets: ["Lava", "Cloud", "Metal", "Water"],
      streak: 19,
      avatar: "RP",
    },
  ]

  // Position galaxies in a scattered formation
  const galaxyPositions: [number, number, number][] = [
    [-8, 2, -5],
    [6, -1, -8],
    [-3, 4, 3],
    [9, -3, 2],
    [-6, -2, 8],
  ]

  return (
    <div className="min-h-screen w-full bg-space relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-6 left-6 z-10">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-accent" />
          <h1 className="text-3xl font-bold text-glow">Friends' Universe</h1>
        </div>
      </div>

      <div className="absolute top-6 right-6 z-10">
        <Button className="bg-accent text-accent-foreground glow-effect hover:scale-105 transition-transform">
          <UserPlus className="w-4 h-4 mr-2" />
          Add Friends
        </Button>
      </div>

      {/* Back button when zoomed */}
      {zoomedFriend && (
        <div className="absolute top-20 right-6 z-10">
          <Button
            variant="outline"
            className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
            onClick={() => setZoomedFriend(null)}
          >
            Back to Universe
          </Button>
        </div>
      )}

      {/* 3D Universe */}
      <Canvas camera={{ position: [0, 5, 15], fov: 60 }} style={{ width: "100vw", height: "100vh" }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <pointLight position={[-10, -10, -10]} intensity={0.4} color="#3b82f6" />

        <SpaceBackground />

        {friends.map((friend, index) => (
          <FriendGalaxy
            key={friend.id}
            friend={friend}
            position={galaxyPositions[index]}
            onClick={() => setZoomedFriend(zoomedFriend === friend.id ? null : friend.id)}
            onHover={setHoveredFriend}
            isHovered={hoveredFriend === friend.id}
            isZoomed={zoomedFriend === friend.id}
          />
        ))}

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} maxDistance={30} minDistance={5} />
      </Canvas>
    </div>
  )
}
