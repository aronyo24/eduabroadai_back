import { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
    ArrowLeft,
    MapPin,
    DollarSign,
    Star,
    Bookmark,
    ExternalLink,
    GraduationCap,
    CheckCircle,
    AlertCircle,
    Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProgressIndicator } from "@/components/progress-indicator"
import { cn } from "@/lib/utils"
import { getRecommendations } from "@/lib/api"

interface Recommendation {
    id: number
    program_name: string
    university_name: string
    country: string
    city: string
    degree: string
    duration: string
    tuition_usd: number
    ielts: number
    toefl: number
    duolingo: number
    logo: string
    website_url: string
    university_id?: number
}

export default function ResultsPage() {
    const location = useLocation()
    const navigate = useNavigate()
    const [savedCourses, setSavedCourses] = useState<number[]>([])
    const [recommendations, setRecommendations] = useState<Recommendation[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    
    // Get recommendations from navigation state
    useEffect(() => {
        const state = location.state as { recommendations?: Recommendation[]; profile?: any }
        
        if (state && state.recommendations && state.recommendations.length > 0) {
            // Recommendations provided from Advisor
            console.log('Received recommendations:', state.recommendations)
            setRecommendations(state.recommendations)
        } else if (state && state.profile) {
            // No recommendations but profile exists, fetch recommendations
            console.log('No recommendations found, fetching automatically...')
            fetchRecommendations(state.profile)
        } else {
            // No profile at all, show empty state
            console.log('No profile found')
        }
    }, [location.state])
    
    const fetchRecommendations = async (profile: any) => {
        setIsLoading(true)
        setError(null)
        
        try {
            // Fetch recommendations with minimal preferences (will return diverse results)
            const result = await getRecommendations(profile, {})
            
            if (result.recommendations && result.recommendations.length > 0) {
                // Transform Course type to Recommendation type
                const recs = result.recommendations.map((course: any) => ({
                    id: typeof course.id === 'string' ? parseInt(course.id) : course.id,
                    program_name: course.program_name,
                    university_name: course.university_name,
                    country: course.country,
                    city: course.city,
                    degree: course.degree,
                    duration: course.duration,
                    tuition_usd: course.tuition_usd,
                    ielts: course.ielts || 0,
                    toefl: course.toefl || 0,
                    duolingo: course.duolingo || 0,
                    logo: course.logo,
                    website_url: course.website_url,
                    university_id: course.university_id
                }))
                setRecommendations(recs)
            } else {
                setError("No courses found. Please try adjusting your profile or preferences.")
            }
        } catch (err) {
            console.error('Failed to fetch recommendations:', err)
            setError(err instanceof Error ? err.message : 'Failed to load recommendations')
        } finally {
            setIsLoading(false)
        }
    }

    const toggleSave = (id: number) => {
        setSavedCourses((prev) => (prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]))
    }
    
    const formatTuition = (tuition: number) => {
        if (!tuition || tuition === 0) return "Contact University"
        return `$${tuition.toLocaleString()} / year`
    }
    
    const calculateMatchScore = (index: number) => {
        // Calculate match score based on position (higher for first results)
        return Math.max(95 - (index * 5), 70)
    }
    
    const generateReason = (course: Recommendation, profile: any) => {
        const reasons = []
        
        if (course.degree) {
            reasons.push(`${course.degree} program`)
        }
        
        if (course.tuition_usd && course.tuition_usd < 20000) {
            reasons.push("affordable tuition")
        } else if (course.tuition_usd && course.tuition_usd < 40000) {
            reasons.push("competitive tuition")
        }
        
        if (course.ielts && course.ielts <= 6.5) {
            reasons.push("moderate English requirement")
        }
        
        if (course.duration) {
            reasons.push(`${course.duration} duration`)
        }
        
        const reasonText = reasons.length > 0 
            ? `Great match with ${reasons.join(", ")}. `
            : "Good match for your profile. "
        
        return reasonText + `This program aligns well with your background in ${profile?.field_of_study || 'your field'}.`
    }

    const profile = (location.state as any)?.profile

    return (
        <div className="min-h-screen">
            <ProgressIndicator currentStep={4} />

            <div className="pt-42 pb-32">
                <div className="max-w-4xl mx-auto px-4">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-6 inline-block"
                    >
                        <Button variant="ghost" asChild>
                            <Link to="/advisor">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Advisor
                            </Link>
                        </Button>
                    </motion.div>

                    {isLoading ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-12"
                        >
                            <Loader2 className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" />
                            <h2 className="text-2xl font-bold text-foreground mb-2">Finding Your Perfect Matches</h2>
                            <p className="text-muted-foreground mb-6">
                                Analyzing thousands of courses to find the best fit for you...
                            </p>
                        </motion.div>
                    ) : error ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-12"
                        >
                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
                            <h2 className="text-2xl font-bold text-foreground mb-2">Unable to Load Recommendations</h2>
                            <p className="text-muted-foreground mb-6">{error}</p>
                            <div className="flex gap-3 justify-center">
                                <Button asChild variant="outline">
                                    <Link to="/upload">Upload Resume Again</Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/advisor">Try AI Advisor</Link>
                                </Button>
                            </div>
                        </motion.div>
                    ) : recommendations.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-12"
                        >
                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                            <h2 className="text-2xl font-bold text-foreground mb-2">No Recommendations Yet</h2>
                            <p className="text-muted-foreground mb-6">
                                Upload your resume and chat with our AI advisor to get personalized course recommendations.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <Button asChild variant="outline">
                                    <Link to="/upload">Upload Resume</Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/advisor">Go to AI Advisor</Link>
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            <div className="text-center mb-8">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.2, type: "spring" }}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium mb-4"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    Analysis Complete - {recommendations.length} Courses Found
                                </motion.div>
                                <motion.h1
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="text-3xl font-bold text-foreground"
                                >
                                    Your Top Course Matches
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="mt-2 text-muted-foreground"
                                >
                                    Based on your profile and preferences, here are the best programs for you
                                </motion.p>
                            </div>

                            <motion.div
                                variants={{
                                    hidden: { opacity: 0 },
                                    show: {
                                        opacity: 1,
                                        transition: {
                                            staggerChildren: 0.1
                                        }
                                    }
                                }}
                                initial="hidden"
                                animate="show"
                                className="space-y-6"
                            >
                                {recommendations.map((course, index) => (
                                    <motion.div
                                        key={course.id}
                                        variants={{
                                            hidden: { opacity: 0, y: 20 },
                                            show: { opacity: 1, y: 0 }
                                        }}
                                        whileHover={{ y: -8, transition: { duration: 0.2 } }}
                                        onClick={() => {
                                            if (course.university_id) {
                                                navigate(`/university/${course.university_id}`)
                                            }
                                        }}
                                        className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:border-primary/60 transition-all duration-300 backdrop-blur-sm cursor-pointer"
                                    >
                                        <div className="flex flex-col lg:flex-row">
                                            {/* Logo Section - Left Side */}
                                            <div className="lg:w-56 h-40 lg:h-auto bg-gradient-to-br from-slate-900/10 via-primary/5 to-slate-900/5 dark:from-slate-700/20 dark:via-primary/10 dark:to-slate-700/20 flex-shrink-0 relative overflow-hidden group border-b lg:border-b-0 lg:border-r border-border/30">
                                                <div className="w-full h-full flex items-center justify-center p-6">
                                                    {course.logo ? (
                                                        <motion.img
                                                            whileHover={{ scale: 1.08 }}
                                                            transition={{ duration: 0.3 }}
                                                            src={course.logo}
                                                            alt={course.university_name}
                                                            className="max-w-full max-h-full object-contain drop-shadow-lg"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).style.display = 'none'
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center gap-2">
                                                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg">
                                                                <GraduationCap className="w-8 h-8 text-primary-foreground" />
                                                            </div>
                                                            <p className="text-xs font-medium text-muted-foreground text-center">{course.university_name.split(' ')[0]}</p>
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Decorative accent */}
                                                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                            </div>

                                            {/* Content Section - Right Side */}
                                            <div className="flex-1 p-6 lg:p-8 flex flex-col justify-between">
                                                {/* Header with badges */}
                                                <div>
                                                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                                                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-primary/20 to-primary/10 text-primary text-xs font-semibold border border-primary/30">
                                                            #{index + 1} Match {calculateMatchScore(index)}%
                                                        </span>
                                                        <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-medium border border-blue-200/50 dark:border-blue-800/50">
                                                            {course.degree}
                                                        </span>
                                                    </div>

                                                    {/* Title and University */}
                                                    <div className="mb-4">
                                                        <h3 className="text-2xl font-bold text-foreground mb-2 leading-tight">
                                                            {course.program_name}
                                                        </h3>
                                                        <p className="text-base text-primary font-semibold hover:underline cursor-pointer transition-colors">
                                                            {course.university_name}
                                                        </p>
                                                    </div>

                                                    {/* Key Info Grid */}
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 py-4 border-t border-b border-border/30">
                                                        <div className="flex items-start gap-2">
                                                            <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs text-muted-foreground font-medium">Location</p>
                                                                <p className="text-sm font-semibold text-foreground truncate">{course.city}</p>
                                                                <p className="text-xs text-muted-foreground">{course.country}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs text-muted-foreground font-medium">Tuition/Year</p>
                                                                <p className="text-sm font-semibold text-foreground">{formatTuition(course.tuition_usd).split(' ')[0]}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <ExternalLink className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs text-muted-foreground font-medium">Duration</p>
                                                                <p className="text-sm font-semibold text-foreground">{course.duration}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <Star className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs text-muted-foreground font-medium">English Requirements</p>
                                                                <div className="text-xs space-y-0.5 mt-1">
                                                                    {course.ielts > 0 && <p className="text-sm font-semibold text-foreground">IELTS: {course.ielts}</p>}
                                                                    {course.toefl > 0 && <p className="text-sm font-semibold text-foreground">TOEFL: {course.toefl}</p>}
                                                                    {course.duolingo > 0 && <p className="text-sm font-semibold text-foreground">Duolingo: {course.duolingo}</p>}
                                                                    {!course.ielts && !course.toefl && !course.duolingo && <p className="text-sm text-muted-foreground">Contact</p>}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Description */}
                                                    <div className="bg-muted/40 dark:bg-muted/20 rounded-lg p-4 mb-4 border border-border/30">
                                                        <p className="text-sm leading-relaxed text-foreground">
                                                            <strong>Why this program:</strong> {generateReason(course, profile)}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="flex items-center gap-3 pt-4 border-t border-border/30">
                                                    {course.website_url && (
                                                        <Button 
                                                            className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all"
                                                            asChild
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <a href={course.website_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                                                                Visit Program
                                                                <ExternalLink className="w-4 h-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            toggleSave(course.id)
                                                        }}
                                                        className={cn(
                                                            "rounded-lg transition-all",
                                                            savedCourses.includes(course.id) &&
                                                            "bg-primary text-primary-foreground hover:bg-primary/90 border-primary",
                                                        )}
                                                    >
                                                        <Bookmark className={cn("w-5 h-5", savedCourses.includes(course.id) && "fill-current")} />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="mt-8 p-6 bg-muted/50 rounded-xl text-center"
                            >
                                <h3 className="text-lg font-semibold text-foreground mb-2">Not satisfied with these results?</h3>
                                <p className="text-muted-foreground mb-4">You can refine your preferences and get new recommendations</p>
                                <Button variant="outline" asChild>
                                    <Link to="/advisor">Refine Preferences</Link>
                                </Button>
                            </motion.div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
