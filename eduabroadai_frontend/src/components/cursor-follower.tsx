

import { useEffect, useState } from "react"
import { motion, AnimatePresence, useSpring, useMotionValue } from "framer-motion"

export function CursorFollower() {
  const [isVisible, setIsVisible] = useState(false)
  const [isHovering, setIsHovering] = useState(false)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Smoother spring configuration for magnetic feel
  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 }
  const cursorX = useSpring(mouseX, springConfig)
  const cursorY = useSpring(mouseY, springConfig)

  useEffect(() => {
    const isTouchDevice = "ontouchstart" in window
    if (isTouchDevice) return

    const handleMouseMove = (e: MouseEvent) => {
      // Offset by 16px to center the 32px cursor
      mouseX.set(e.clientX - 16)
      mouseY.set(e.clientY - 16)
      setIsVisible(true)
    }

    const handleMouseLeave = () => setIsVisible(false)
    const handleMouseEnter = () => setIsVisible(true)

    const handleHoverStart = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("button, a, input, [data-hover]")) {
        setIsHovering(true)
      }
    }

    const handleHoverEnd = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest("button, a, input, [data-hover]")) {
        setIsHovering(false)
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseover", handleHoverStart)
    window.addEventListener("mouseout", handleHoverEnd)
    document.body.addEventListener("mouseleave", handleMouseLeave)
    document.body.addEventListener("mouseenter", handleMouseEnter)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseover", handleHoverStart)
      window.removeEventListener("mouseout", handleHoverEnd)
      document.body.removeEventListener("mouseleave", handleMouseLeave)
      document.body.removeEventListener("mouseenter", handleMouseEnter)
    }
  }, [mouseX, mouseY])

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Main Cursor Dot */}
          <motion.div
            className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999] hidden md:flex items-center justify-center mix-blend-difference"
            style={{
              x: cursorX,
              y: cursorY,
            }}
          >
            <motion.div
              className="w-full h-full rounded-full border border-white"
              animate={{
                scale: isHovering ? 1.5 : 1,
                opacity: isHovering ? 1 : 0.5,
                borderColor: isHovering ? "white" : "rgba(255,255,255,0.5)",
                backgroundColor: isHovering ? "rgba(255,255,255,0.1)" : "transparent"
              }}
              transition={{ duration: 0.2 }}
            />

            {/* Inner Dot */}
            <motion.div
              className="absolute w-1 h-1 bg-white rounded-full"
              animate={{
                scale: isHovering ? 0 : 1
              }}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
