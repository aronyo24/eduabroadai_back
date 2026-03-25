import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import {
    GraduationCap,
    Upload,
    Brain,
    MessageSquare,
    Award,
    Clock,
    DollarSign,
    Target,
    ArrowRight,
    CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { UniversitySlider } from "@/components/university-slider"
import { StatsCounter } from "@/components/stats-counter"
import { Testimonials } from "@/components/testimonials"

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
}

const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

export default function Home() {
    return (
        <div className="min-h-screen relative overflow-hidden">

            {/* Hero Section */}
            <section className="pt-24 pb-12 sm:pt-32 sm:pb-16 relative">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                        className="text-center max-w-3xl mx-auto"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <motion.div
                            variants={itemVariants}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6 border border-primary/10"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            AI-Powered University Matching
                        </motion.div>

                        <motion.h1
                            variants={itemVariants}
                            className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground text-balance leading-tight"
                        >
                            Find Your Perfect University <span className="text-primary">with AI</span>
                        </motion.h1>

                        <motion.p
                            variants={itemVariants}
                            className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto text-pretty leading-relaxed"
                        >
                            Upload your resume, analyze your profile, budget, and goals, and get personalized university
                            recommendations tailored just for you.
                        </motion.p>

                        <motion.div
                            variants={itemVariants}
                            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
                        >
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button asChild size="lg" className="text-sm px-6 shadow-sm" data-hover>
                                    <Link to="/upload">
                                        Get Started Free
                                        <ArrowRight className="ml-2 w-4 h-4" />
                                    </Link>
                                </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Button asChild variant="outline" size="lg" className="text-sm px-6 bg-transparent" data-hover>
                                    <a href="#how-it-works">Learn More</a>
                                </Button>
                            </motion.div>
                        </motion.div>

                        {/* Trust badges */}
                        <motion.div
                            variants={itemVariants}
                            className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground"
                        >
                            {["No credit card required", "5 min setup", "50,000+ students"].map((text) => (
                                <span key={text} className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                                    {text}
                                </span>
                            ))}
                        </motion.div>
                    </motion.div>

                    <motion.div
                        className="mt-14 flex justify-center gap-6 sm:gap-10"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {[
                            { icon: GraduationCap, label: "2500+ Universities" },
                            { icon: Brain, label: "AI Analysis" },
                            { icon: Upload, label: "Easy Upload", to: "/upload" },
                        ].map(({ icon: Icon, label, to }, index) =>
                            to ? (
                                <Link
                                    key={label}
                                    to={to}
                                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-xl"
                                >
                                    <motion.div
                                        variants={itemVariants}
                                        className="flex flex-col items-center gap-2 group"
                                    >
                                        <motion.div
                                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-300"
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{
                                                duration: 4,
                                                delay: index * 0.5,
                                                repeat: Number.POSITIVE_INFINITY,
                                                ease: "easeInOut",
                                            }}
                                        >
                                            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" strokeWidth={1.5} />
                                        </motion.div>
                                        <span className="text-xs text-muted-foreground font-medium">{label}</span>
                                    </motion.div>
                                </Link>
                            ) : (
                                <motion.div
                                    key={label}
                                    variants={itemVariants}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <motion.div
                                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-300"
                                        animate={{ y: [0, -4, 0] }}
                                        transition={{
                                            duration: 4,
                                            delay: index * 0.5,
                                            repeat: Number.POSITIVE_INFINITY,
                                            ease: "easeInOut",
                                        }}
                                    >
                                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" strokeWidth={1.5} />
                                    </motion.div>
                                    <span className="text-xs text-muted-foreground font-medium">{label}</span>
                                </motion.div>
                            ),
                        )}
                    </motion.div>
                </div>
            </section>

            {/* University Slider */}
            <UniversitySlider />

            {/* Stats Counter */}
            <StatsCounter />

            {/* How It Works */}
            <section id="how-it-works" className="py-16 sm:py-20 relative">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-10"
                    >
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-4 border border-primary/10">
                            Simple Process
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">How It Works</h2>
                        <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                            Four simple steps to find your perfect university match
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { step: 1, icon: Upload, title: "Upload Resume", description: "Upload your CV in PDF or DOCX format" },
                            { step: 2, icon: Brain, title: "AI Analysis", description: "Our AI extracts and analyzes your profile" },
                            {
                                step: 3,
                                icon: MessageSquare,
                                title: "AI Questions",
                                description: "Answer questions about your preferences",
                            },
                            { step: 4, icon: Award, title: "Get Results", description: "Receive tailored recommendations" },
                        ].map(({ step, icon: Icon, title, description }, index) => (
                            <motion.div
                                key={step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                whileHover={{ y: -3 }}
                                className="relative group bg-card rounded-xl p-5 border border-border hover:border-primary/20 hover:shadow-md transition-all duration-300"
                            >
                                <div className="absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                                    {step}
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center mb-3">
                                    <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
                                </div>
                                <h3 className="font-medium text-foreground mb-1">{title}</h3>
                                <p className="text-sm text-muted-foreground">{description}</p>

                                {index < 3 && <div className="hidden lg:block absolute top-1/2 -right-2.5 w-5 h-px bg-border" />}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <Testimonials />

            {/* Benefits */}
            <section className="py-16 sm:py-20 bg-muted/20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="text-center mb-10"
                    >
                        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">Why Choose EduAbroad AI?</h2>
                        <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                            Experience the smartest way to find your dream university
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {[
                            {
                                icon: Clock,
                                title: "Save Time",
                                description: "Skip hours of research. Get instant, AI-powered recommendations.",
                            },
                            {
                                icon: DollarSign,
                                title: "Budget Aware",
                                description: "We factor in your budget to recommend universities that fit.",
                            },
                            {
                                icon: Target,
                                title: "Personalized",
                                description: "Every recommendation is tailored to your background and goals.",
                            },
                        ].map(({ icon: Icon, title, description }, index) => (
                            <motion.div
                                key={title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                whileHover={{ y: -3 }}
                                className="text-center p-6 rounded-xl bg-card border border-border hover:border-primary/20 hover:shadow-md transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mx-auto mb-4">
                                    <Icon className="w-6 h-6 text-primary" strokeWidth={1.5} />
                                </div>
                                <h3 className="font-medium text-foreground mb-2">{title}</h3>
                                <p className="text-sm text-muted-foreground">{description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 sm:py-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary" />
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 mb-5">
                            <GraduationCap className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-semibold text-primary-foreground">
                            Ready to Find Your Perfect University?
                        </h2>
                        <p className="mt-3 text-primary-foreground/80 max-w-lg mx-auto">
                            Join thousands of students who have found their dream university with our AI-powered platform.
                        </p>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-6 inline-block">
                            <Button asChild size="lg" variant="secondary" className="text-sm px-6 font-medium" data-hover>
                                <Link to="/upload">
                                    Start Your Journey
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                </Link>
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

        </div>
    )
}
