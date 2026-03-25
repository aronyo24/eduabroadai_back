
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"
import { motion } from "framer-motion"

interface ProgressIndicatorProps {
  currentStep: number
  steps?: string[]
}

export function ProgressIndicator({
  currentStep,
  steps = ["Upload", "Analyze", "AI Chat", "Results", "Apply"],
}: ProgressIndicatorProps) {
  return (
    <div className="fixed top-20 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="bg-background/80 backdrop-blur-xl border border-border/50 shadow-lg rounded-full px-6 py-3 flex items-center gap-2 sm:gap-4 pointer-events-auto">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep

          return (
            <div key={step} className="flex items-center gap-2">
              <div className="flex flex-col items-center relative">
                <motion.div
                  initial={false}
                  animate={{
                    backgroundColor: isCompleted || isCurrent ? "hsl(var(--primary))" : "transparent",
                    borderColor: isCompleted || isCurrent ? "hsl(var(--primary))" : "hsl(var(--muted-foreground)/0.3)",
                    color: isCompleted || isCurrent ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))",
                  }}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors duration-300",
                    isCurrent && "ring-4 ring-primary/20"
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" strokeWidth={3} /> : stepNumber}
                </motion.div>

                {/* Active Step Label Indicator (Small Dot below) - optional polish */}
                {isCurrent && (
                  <motion.div layoutId="activeStep" className="absolute -bottom-4 w-1 h-1 bg-primary rounded-full" />
                )}
              </div>

              <div className="hidden sm:block">
                <span className={cn(
                  "text-sm font-medium transition-colors duration-300",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step}
                </span>
              </div>

              {/* Connector Chevron or simple spacer instead of line */}
              {index < steps.length - 1 && (
                <div className="hidden sm:block w-4 h-0.5 bg-muted mx-1" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
