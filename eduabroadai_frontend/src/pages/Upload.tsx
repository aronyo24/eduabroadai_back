import { useState, useCallback } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, FileText, X, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProgressIndicator } from "@/components/progress-indicator"
import { cn } from "@/lib/utils"
import { analyzeResume } from "@/lib/api"
import type { ResumeAnalysisResult } from "@/lib/types"

export default function UploadPage() {
    const navigate = useNavigate()
    const [file, setFile] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [editableProfile, setEditableProfile] = useState<ResumeAnalysisResult | null>(null)
    const [showAdvisor, setShowAdvisor] = useState(false)

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const droppedFile = e.dataTransfer.files[0]
        if (droppedFile && (droppedFile.type === "application/pdf" || droppedFile.name.endsWith(".docx"))) {
            setFile(droppedFile)
        }
    }, [])

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (selectedFile) {
            setFile(selectedFile)
        }
    }, [])

    const handleAnalyze = async () => {
        if (!file) return
        setIsAnalyzing(true)
        setError(null)
        setAnalysis(null)
        setEditableProfile(null)
        try {
            const result = await analyzeResume(file)
            setAnalysis(result)
            setEditableProfile(result)
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : "Analysis failed. Please try again."
            const isQuotaExceeded = errorMsg.includes('API Quota Exceeded') || errorMsg.includes('quota')
            const displayError = isQuotaExceeded 
                ? "The AI service quota has been exceeded for today. This is due to the free tier limit. Please upgrade your API plan or try again tomorrow when the quota resets."
                : errorMsg
            setError(displayError)
        } finally {
            setIsAnalyzing(false)
        }
    }

    const handleProfileChange = (field: keyof ResumeAnalysisResult, value: string) => {
        if (editableProfile) {
            setEditableProfile({
                ...editableProfile,
                [field]: value
            })
        }
    }

    const handleContinueToAdvisor = () => {
        navigate('/advisor', {
            state: { profile: editableProfile }
        })
    }

    return (
        <div className="min-h-screen pt-24">
            <ProgressIndicator currentStep={1} />

            <div className="pt-32 pb-32">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-2xl mx-auto px-4"
                >
                    <motion.div whileHover={{ x: -4 }} className="inline-block">
                        <Button variant="ghost" asChild className="mb-6">
                            <Link to="/">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Home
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
                            Upload Your Resume
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mt-2 text-muted-foreground"
                        >
                            We&apos;ll analyze your academic background to find the best universities for you
                        </motion.p>
                    </div>

                    <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{
                            opacity: 1,
                            scale: isDragging ? 1.02 : 1,
                            borderColor: isDragging || file ? "hsl(var(--primary))" : "hsl(var(--border))",
                            backgroundColor: isDragging ? "hsl(var(--primary) / 0.05)" : "transparent"
                        }}
                        transition={{ duration: 0.2 }}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                            "relative border-2 border-dashed rounded-xl p-12 text-center transition-none", // Remove default transition to let framer handle it
                            !file && !isDragging && "hover:border-primary/50 hover:bg-muted/50"
                        )}
                    >
                        <AnimatePresence mode="wait">
                            {!file ? (
                                <motion.div
                                    key="upload-prompt"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                        <Upload className="w-8 h-8 text-primary" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground mb-2">Drag and drop your resume</h3>
                                    <p className="text-muted-foreground mb-4">or click to browse files</p>
                                    <p className="text-sm text-muted-foreground">
                                        Supported formats: <span className="font-medium">PDF, DOCX</span>
                                    </p>
                                    <input
                                        type="file"
                                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        onChange={handleFileSelect}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="file-selected"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center justify-center gap-4"
                                >
                                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <FileText className="w-6 h-6 text-primary" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-foreground">{file.name}</p>
                                        <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setFile(null)} className="ml-4">
                                        <X className="w-4 h-4" />
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Button onClick={handleAnalyze} disabled={!file || isAnalyzing} className="w-full mt-6" size="lg">
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Analyzing Resume...
                                </>
                            ) : (
                                "Analyze Resume"
                            )}
                        </Button>
                    </motion.div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence>
                        {analysis && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="mt-8 space-y-6 rounded-xl border bg-card p-8 shadow-sm"
                            >
                                <div className="text-center border-b pb-6">
                                    <h2 className="text-2xl font-bold text-foreground mb-2">Profile Analysis Complete</h2>
                                    <p className="text-muted-foreground">We&apos;ve extracted the following information from your resume</p>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-foreground">Extracted Profile</h3>
                                    
                                    <div className="grid gap-4">
                                        <div className="flex flex-col gap-1">
                                            <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                            <input 
                                                type="text" 
                                                value={editableProfile?.full_name || ""} 
                                                onChange={(e) => handleProfileChange('full_name', e.target.value)}
                                                className="px-4 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                                placeholder="Enter your full name"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-sm font-medium text-muted-foreground">Previous Institute</label>
                                            <input 
                                                type="text" 
                                                value={editableProfile?.previous_institute || ""} 
                                                onChange={(e) => handleProfileChange('previous_institute', e.target.value)}
                                                className="px-4 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                                placeholder="Enter your previous institute"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-sm font-medium text-muted-foreground">Field of Study</label>
                                            <input 
                                                type="text" 
                                                value={editableProfile?.field_of_study || ""} 
                                                onChange={(e) => handleProfileChange('field_of_study', e.target.value)}
                                                className="px-4 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                                placeholder="Enter your field of study"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-sm font-medium text-muted-foreground">GPA / Grade</label>
                                            <input 
                                                type="text" 
                                                value={editableProfile?.gpa || ""} 
                                                onChange={(e) => handleProfileChange('gpa', e.target.value)}
                                                className="px-4 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                                placeholder="Enter your GPA or grade"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h4 className="text-md font-semibold text-foreground">Summary</h4>
                                    <p className="text-muted-foreground text-sm leading-relaxed">{editableProfile?.summary}</p>
                                </div>

                                <div className="space-y-3">
                                    <h4 className="text-md font-semibold text-foreground">Key Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {editableProfile?.key_skills.map((skill) => (
                                            <span key={skill} className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary font-medium">
                                                {skill}
                                            </span>
                                        ))}
                                        {editableProfile?.key_skills.length === 0 && (
                                            <span className="text-sm text-muted-foreground">No skills extracted.</span>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t">
                                    <Button onClick={handleContinueToAdvisor} className="w-full" size="lg">
                                        Continue to AI Advisor
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    )
}
