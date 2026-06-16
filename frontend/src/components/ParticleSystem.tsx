import React, { useEffect, useState } from 'react'

interface Particle {
  id: number
  left: number
  delay: number
  duration: number
  drift: number
  size: number
}

export default function ParticleSystem() {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    const newParticles = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 4 + Math.random() * 3,
      drift: (Math.random() - 0.5) * 80,
      size: Math.random() > 0.6 ? 2 : 1,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-orange-400 opacity-0"
          style={{
            left: `${particle.left}%`,
            bottom: '-8px',
            width: `${particle.size * 3}px`,
            height: `${particle.size * 3}px`,
            animation: `particleRise ${particle.duration}s ease-in ${particle.delay}s infinite`,
            '--drift': `${particle.drift}px`,
          } as React.CSSProperties & { '--drift': string }}
        />
      ))}
    </div>
  )
}
