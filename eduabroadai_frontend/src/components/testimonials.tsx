

import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Now at Stanford",
    image: "/asian-female-student-portrait-professional.jpg",
    content:
      "EduAbroad AI helped me discover universities I never knew existed. The personalized recommendations were spot-on!",
    rating: 5,
  },
  {
    name: "James Wilson",
    role: "Now at MIT",
    image: "/male-student-portrait-professional-headshot.jpg",
    content: "The AI advisor understood my budget constraints and found perfect matches. Saved me months of research!",
    rating: 5,
  },
  {
    name: "Priya Patel",
    role: "Now at Oxford",
    image: "/indian-female-student-portrait-professional.jpg",
    content:
      "As an international student, finding the right university was overwhelming. EduAbroad AI made it simple and stress-free.",
    rating: 5,
  },
]

export function Testimonials() {
  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">Loved by Students Worldwide</h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Join thousands of students who found their dream university
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -3 }}
              className="relative bg-card rounded-xl p-5 border border-border hover:border-primary/20 hover:shadow-md transition-all duration-300"
            >
              <Quote className="absolute top-4 right-4 w-6 h-6 text-primary/5" />
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={testimonial.image || "/placeholder.svg"}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover border border-border"
                />
                <div>
                  <h4 className="font-medium text-foreground text-sm">{testimonial.name}</h4>
                  <p className="text-xs text-primary">{testimonial.role}</p>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{testimonial.content}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
