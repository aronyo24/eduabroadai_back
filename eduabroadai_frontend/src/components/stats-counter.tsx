

import { useEffect, useState, useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Users, GraduationCap, Globe, Award } from "lucide-react"

const stats = [
  { icon: Users, value: 50000, suffix: "+", label: "Students Matched" },
  { icon: GraduationCap, value: 2500, suffix: "+", label: "Universities" },
  { icon: Globe, value: 120, suffix: "+", label: "Countries" },
  { icon: Award, value: 98, suffix: "%", label: "Success Rate" },
]

function AnimatedNumber({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  useEffect(() => {
    if (isInView) {
      const duration = 2000
      const steps = 60
      const increment = value / steps
      let current = 0

      const timer = setInterval(() => {
        current += increment
        if (current >= value) {
          setCount(value)
          clearInterval(timer)
        } else {
          setCount(Math.floor(current))
        }
      }, duration / steps)

      return () => clearInterval(timer)
    }
  }, [isInView, value])

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  )
}

export function StatsCounter() {
  return (
    <section className="py-14 sm:py-16 border-y border-border/50 bg-muted/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map(({ icon: Icon, value, suffix, label }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/5 text-primary mb-3">
                <Icon className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="text-2xl sm:text-3xl font-semibold text-foreground">
                <AnimatedNumber value={value} suffix={suffix} />
              </div>
              <div className="text-sm text-muted-foreground mt-1">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
