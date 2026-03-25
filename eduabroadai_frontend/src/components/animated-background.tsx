
import { useEffect, useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { GraduationCap, Brain, Globe, Cpu, BookOpen, Lightbulb } from "lucide-react"

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 20, stiffness: 100 }
  const springX = useSpring(mouseX, springConfig)
  const springY = useSpring(mouseY, springConfig)

  // Floating Icons Parallax
  const iconX = useTransform(springX, [-1000, 1000], [60, -60])
  const iconY = useTransform(springY, [-1000, 1000], [60, -60])

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = dimensions.width
    canvas.height = dimensions.height

    const particles: Particle[] = []
    const particleCount = window.innerWidth < 768 ? 50 : 100 // Lower count for network style
    const connectionDistance = 150

    const isDark = document.documentElement.classList.contains("dark")
    const baseColor = isDark ? { r: 100, g: 200, b: 255 } : { r: 50, g: 100, b: 200 }

    class Particle {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      type: "node" | "data"

      constructor(type: "node" | "data" = "node") {
        this.type = type
        this.x = Math.random() * canvas!.width
        this.y = Math.random() * canvas!.height
        this.vx = (Math.random() - 0.5) * (type === "data" ? 2 : 0.5)
        this.vy = (Math.random() - 0.5) * (type === "data" ? 2 : 0.5)
        this.size = type === "data" ? Math.random() * 3 + 2 : Math.random() * 2 + 1
      }

      update() {
        this.x += this.vx
        this.y += this.vy

        // Wrap around screen
        if (this.x < 0) this.x = canvas!.width
        if (this.x > canvas!.width) this.x = 0
        if (this.y < 0) this.y = canvas!.height
        if (this.y > canvas!.height) this.y = 0
      }

      draw() {
        if (!ctx) return

        ctx.beginPath()
        if (this.type === "data") {
          ctx.rect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size)
          ctx.fillStyle = `rgba(255, 100, 100, 0.8)` // Red pulse for data
        } else {
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.5)`
        }
        ctx.fill()
      }
    }

    // Nodes
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle("node"))
    }
    // Data Packets
    for (let i = 0; i < 15; i++) {
      particles.push(new Particle("data"))
    }

    let animationFrameId: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)



      // Update and Draw Particles
      particles.forEach((particle) => {
        particle.update()
        particle.draw()
      })

      // Draw Connections (Neural Network)
      ctx.lineWidth = 0.5
      for (let i = 0; i < particles.length; i++) {
        if (particles[i].type === 'data') continue; // Don't connect data packets usually? Or do.. let's skip for cleaner look

        for (let j = i + 1; j < particles.length; j++) {
          if (particles[j].type === 'data') continue;

          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < connectionDistance) {
            const opacity = 1 - (dist / connectionDistance)
            ctx.beginPath()
            ctx.strokeStyle = `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, ${opacity * 0.2})`
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
          }
        }

        // Connect to mouse calculation was removed as it's not currently used

      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [dimensions, springX, springY])

  const handleMouseMove = (e: React.MouseEvent) => {
    // Center coordinate system (0,0 at center of screen is ideal, but here we track top-left relative to screen)
    // We update motion values for the spring
    mouseX.set(e.clientX - 250)
    mouseY.set(e.clientY - 250)
  }

  // Floating Icons Configuration
  const floatingIcons = [
    { Icon: GraduationCap, top: "15%", left: "15%", delay: 0 },
    { Icon: Brain, top: "25%", right: "20%", delay: 1.5 },
    { Icon: Globe, bottom: "20%", left: "20%", delay: 0.5 },
    { Icon: Cpu, bottom: "30%", right: "15%", delay: 2 },
    { Icon: BookOpen, top: "45%", left: "10%", delay: 1 },
    { Icon: Lightbulb, top: "10%", right: "35%", delay: 2.5 },
  ]

  return (
    <div
      className="fixed inset-0 overflow-hidden -z-10 bg-background transition-colors duration-500"
      onMouseMove={handleMouseMove}
    >
      {/* 1. Deep Background Gradient */}
      <div className="absolute inset-0 opacity-30 dark:opacity-20 bg-[radial-gradient(circle_at_50%_50%,_hsl(var(--primary))_0%,_transparent_50%)] animate-pulse" style={{ animationDuration: '4s' }} />

      {/* 2. Primary Follower Glow */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-30 dark:opacity-10 blur-[100px] pointer-events-none"
        style={{
          x: springX,
          y: springY,
          background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)",
        }}
      />

      {/* 3. Canvas Neural Field */}
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Floating Education/AI Icons Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingIcons.map(({ Icon, top, left, right, bottom, delay }, i) => (
          <motion.div
            key={i}
            className="absolute text-primary/50 dark:text-primary/40 drop-shadow-[0_0_15px_rgba(var(--primary),0.5)]"
            style={{ top, left, right, bottom, x: iconX, y: iconY }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 10, -10, 0],
              opacity: [0.6, 1, 0.6],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 6 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: delay
            }}
          >
            <Icon size={32 + (i % 3) * 12} strokeWidth={1.5} />
          </motion.div>
        ))}
      </div>

      {/* 4. Vignette for depth focus */}
      <div className="absolute inset-0 bg-[radial-gradient(transparent_0%,_hsl(var(--background))_100%)] opacity-80 pointer-events-none" />
    </div>
  )
}
