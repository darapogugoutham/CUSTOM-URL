import { useEffect, useRef } from 'react'

export default function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const blobs = [
      { x: 0.25, y: 0.35, vx: 0.00008, vy: 0.00006, color: 'rgba(255, 90, 31, 0.55)', size: 220 },
      { x: 0.72, y: 0.2,  vx: -0.00007, vy: 0.0001, color: 'rgba(239, 68, 68, 0.4)',  size: 260 },
      { x: 0.18, y: 0.78, vx: 0.0001,  vy: -0.00008, color: 'rgba(249, 115, 22, 0.45)', size: 200 },
      { x: 0.82, y: 0.65, vx: -0.00009, vy: -0.00007, color: 'rgba(255, 90, 31, 0.3)', size: 180 },
    ]

    let t = 0
    let raf: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      t += 1

      blobs.forEach((blob) => {
        blob.x += Math.sin(t * blob.vx) * 0.0008
        blob.y += Math.cos(t * blob.vy) * 0.0008
        blob.x = ((blob.x % 1) + 1) % 1
        blob.y = ((blob.y % 1) + 1) % 1

        const cx = blob.x * canvas.width
        const cy = blob.y * canvas.height
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, blob.size)
        grad.addColorStop(0, blob.color)
        grad.addColorStop(1, 'rgba(255, 90, 31, 0)')

        ctx.fillStyle = grad
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      })

      raf = requestAnimationFrame(animate)
    }

    animate()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ mixBlendMode: 'screen' }}
    />
  )
}
