import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, User, GraduationCap, BookOpen, Trophy, CheckCircle, Mail, Phone } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProgressIndicator } from "@/components/progress-indicator"
import { cn } from "@/lib/utils"

const mockProfile = {
    fullName: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phoneNumber: "+1 (555) 123-4567",
    previousInstitute: "Stanford University",
    fieldOfStudy: "Computer Science",
    gpa: "3.85 / 4.0",
}

type ProfileData = typeof mockProfile

export default function ProfilePage() {
    const navigate = useNavigate()
    const [verified, setVerified] = useState(false)
    const [profile, setProfile] = useState<ProfileData>(mockProfile)
    const [draftProfile, setDraftProfile] = useState<ProfileData>(mockProfile)
    const [isEditing, setIsEditing] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => setVerified(true), 1500)
        return () => clearTimeout(timer)
    }, [])

    const profileItems: Array<{ icon: LucideIcon; label: string; field: keyof ProfileData }> = [
        { icon: User, label: "Full Name", field: "fullName" },
        { icon: Mail, label: "Email", field: "email" },
        { icon: Phone, label: "Phone Number", field: "phoneNumber" },
        {
            icon: GraduationCap,
            label: "Previous Institute",
            field: "previousInstitute",
        },
        { icon: BookOpen, label: "Field of Study", field: "fieldOfStudy" },
        { icon: Trophy, label: "GPA / Grade", field: "gpa" },
    ]

    const startEditing = () => {
        setDraftProfile(profile)
        setIsEditing(true)
    }

    const cancelEditing = () => {
        setDraftProfile(profile)
        setIsEditing(false)
    }

    const confirmChanges = () => {
        setProfile(draftProfile)
        setIsEditing(false)
    }

    const handleInputChange = (field: keyof ProfileData, value: string) => {
        setDraftProfile((prev) => ({ ...prev, [field]: value }))
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    }

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        show: { opacity: 1, x: 0 },
    }

    return (
        <div className="min-h-screen">
            <ProgressIndicator currentStep={2} />

            <div className="pt-42 pb-32">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-2xl mx-auto px-4"
                >
                    <motion.div whileHover={{ x: -4 }} className="inline-block">
                        <Button variant="ghost" asChild className="mb-6">
                            <Link to="/upload">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Upload
                            </Link>
                        </Button>
                    </motion.div>

                    <div className="text-center mb-8">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-3xl font-bold text-foreground"
                        >
                            Profile Analysis Complete
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mt-2 text-muted-foreground"
                        >
                            We&apos;ve extracted the following information from your resume
                        </motion.p>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4, duration: 0.4 }}
                        className="bg-card border border-border rounded-xl p-6 shadow-sm"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                            <h2 className="text-lg font-semibold text-foreground">Extracted Profile</h2>
                            <div className="flex items-center gap-3">
                                <motion.div
                                    layout
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-500",
                                        verified
                                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                            : "bg-muted text-muted-foreground",
                                    )}
                                >
                                    <AnimatePresence mode="wait">
                                        {verified ? (
                                            <motion.div
                                                key="checked"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="loading"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                            >
                                                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse" />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                    <span className="ml-1">{verified ? "Verified" : "Analyzing..."}</span>
                                </motion.div>
                                {isEditing ? (
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={cancelEditing}>
                                            Cancel
                                        </Button>
                                        <Button size="sm" onClick={confirmChanges}>
                                            Confirm Changes
                                        </Button>
                                    </div>
                                ) : (
                                    <Button variant="outline" size="sm" onClick={startEditing} disabled={!verified}>
                                        Edit Details
                                    </Button>
                                )}
                            </div>
                        </div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className="space-y-4"
                        >
                            {profileItems.map(({ icon: Icon, label, field }) => (
                                <motion.div
                                    key={label}
                                    variants={itemVariants}
                                    className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors duration-200"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <Icon className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-muted-foreground">{label}</p>
                                        {isEditing ? (
                                            <Input
                                                value={draftProfile[field]}
                                                onChange={(event) => handleInputChange(field, event.target.value)}
                                                aria-label={label}
                                                type={field === "email" ? "email" : field === "phoneNumber" ? "tel" : "text"}
                                            />
                                        ) : (
                                            <p className="font-medium text-foreground truncate">{profile[field]}</p>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.5 }}
                    >
                        <Button
                            onClick={() => navigate("/advisor")}
                            disabled={!verified || isEditing}
                            className="w-full mt-6"
                            size="lg"
                        >
                            <motion.span
                                animate={verified ? { scale: [1, 1.02, 1] } : {}}
                                transition={{ repeat: Infinity, duration: 2 }}
                            >
                                Confirm & Continue
                            </motion.span>
                        </Button>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    )
}
