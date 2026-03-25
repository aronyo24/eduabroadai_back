

import { useState } from "react"
import { motion } from "framer-motion"
import { MapPin, Users, Trophy, Star } from "lucide-react"

const universities = [
  {
    name: "Harvard University",
    location: "Cambridge, MA",
    ranking: "#1",
    students: "23,000+",
    rating: 4.9,
    image: "/harvard-university-campus.png",
  },
  {
    name: "MIT",
    location: "Cambridge, MA",
    ranking: "#2",
    students: "11,500+",
    rating: 4.9,
    image: "/mit-campus-building.jpg",
  },
  {
    name: "Stanford University",
    location: "Stanford, CA",
    ranking: "#3",
    students: "17,000+",
    rating: 4.8,
    image: "/stanford-university-campus.png",
  },
  {
    name: "Oxford University",
    location: "Oxford, UK",
    ranking: "#4",
    students: "26,000+",
    rating: 4.8,
    image: "/oxford-university-campus.png",
  },
  {
    name: "Cambridge University",
    location: "Cambridge, UK",
    ranking: "#5",
    students: "24,000+",
    rating: 4.8,
    image: "/cambridge-university-campus.jpg",
  },
  {
    name: "Caltech",
    location: "Pasadena, CA",
    ranking: "#6",
    students: "2,400+",
    rating: 4.7,
    image: "/caltech-campus.jpg",
  },
  {
    name: "Princeton University",
    location: "Princeton, NJ",
    ranking: "#7",
    students: "8,500+",
    rating: 4.7,
    image: "/princeton-university-campus.jpg",
  },
  {
    name: "Yale University",
    location: "New Haven, CT",
    ranking: "#8",
    students: "14,000+",
    rating: 4.7,
    image: "/yale-university-campus.jpg",
  },
]

export function UniversitySlider() {
  const [isPaused, setIsPaused] = useState(false)
  const duplicatedUniversities = [...universities, ...universities]

  return (
    <section className="py-16 sm:py-20 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-4 border border-primary/10">
            <Trophy className="w-3.5 h-3.5" />
            Top Ranked Universities
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground text-balance">
            Discover World-Class Institutions
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Our AI matches you with top universities worldwide based on your unique profile
          </p>
        </motion.div>
      </div>

      <div className="relative" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
        <motion.div
          className="flex gap-5"
          animate={{ x: isPaused ? 0 : "-50%" }}
          transition={{
            x: {
              duration: 40,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
              repeatType: "loop",
            },
          }}
          style={{ width: "fit-content" }}
        >
          {duplicatedUniversities.map((uni, index) => (
            <motion.div
              key={`${uni.name}-${index}`}
              className="flex-shrink-0 w-[280px] group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative bg-card rounded-xl border border-border overflow-hidden hover:border-primary/20 hover:shadow-lg transition-all duration-300">
                <div className="relative h-36 overflow-hidden bg-muted">
                  <img
                    src={uni.image || "/placeholder.svg"}
                    alt={uni.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute top-2.5 right-2.5 bg-background/95 backdrop-blur-sm px-2 py-0.5 rounded-md text-xs font-semibold text-foreground">
                    {uni.ranking}
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 bg-background/95 backdrop-blur-sm px-2 py-0.5 rounded-md">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-medium">{uni.rating}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {uni.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {uni.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {uni.students}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Gradient overlays */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
    </section>
  )
}
