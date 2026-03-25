

import { motion } from "framer-motion"
import { GraduationCap, BookOpen, Award, Globe2, Lightbulb, PenTool } from "lucide-react"

const icons = [
  { Icon: GraduationCap, x: "8%", y: "25%", size: 20, delay: 0 },
  { Icon: BookOpen, x: "88%", y: "18%", size: 18, delay: 0.8 },
  { Icon: Award, x: "82%", y: "65%", size: 22, delay: 1.6 },
  { Icon: Globe2, x: "12%", y: "70%", size: 20, delay: 2.4 },
  { Icon: Lightbulb, x: "92%", y: "42%", size: 16, delay: 3.2 },
  { Icon: PenTool, x: "6%", y: "48%", size: 18, delay: 4 },
]

export function FloatingIcons() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {icons.map(({ Icon, x, y, size, delay }, index) => (
        <motion.div
          key={index}
          className="absolute text-primary/[0.08] dark:text-primary/[0.12]"
          style={{ left: x, top: y }}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.08, 0.15, 0.08],
            y: [0, -8, 0],
          }}
          transition={{
            duration: 8,
            delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          <Icon size={size} strokeWidth={1.5} />
        </motion.div>
      ))}
    </div>
  )
}
