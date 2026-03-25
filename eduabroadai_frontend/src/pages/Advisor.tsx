import { useState, useRef, useEffect } from "react"
import { useNavigate, Link, useLocation } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Send, Bot, User, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProgressIndicator } from "@/components/progress-indicator"
import { cn } from "@/lib/utils"
import { sendAdvisorMessage, getRecommendations } from "@/lib/api"
import type { ResumeAnalysisResult } from "@/lib/types"

interface Message {
    id: number
    role: "ai" | "user"
    content: string
    quickReplies?: string[]
}

export default function AdvisorPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const profile = (location.state as { profile?: ResumeAnalysisResult })?.profile
    
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isTyping, setIsTyping] = useState(false)
    const [readyToRecommend, setReadyToRecommend] = useState(false)
    const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        if (!profile) {
            // Redirect back if no profile
            navigate('/upload')
            return
        }
        
        // Initial AI greeting with simple questions
        const timer = setTimeout(() => {
            setIsTyping(true)
            setTimeout(() => {
                setMessages([
                    {
                        id: 1,
                        role: "ai",
                        content: `Hello ${profile.full_name || 'there'}! 👋 I'll help you find the perfect university.\n\nWhich country would you like to study in?`,
                        quickReplies: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 'Any Country']
                    },
                ])
                setIsTyping(false)
            }, 1000)
        }, 500)

        return () => clearTimeout(timer)
    }, [profile, navigate])

    const handleSend = async (text: string) => {
        if (!text.trim() || isTyping) return

        const userMessage: Message = {
            id: messages.length + 1,
            role: "user",
            content: text,
        }

        setMessages((prev) => [...prev, userMessage])
        setInput("")
        setIsTyping(true)

        try {
            // Build chat history for API
            const chatHistory = messages.map(msg => ({
                role: msg.role === "ai" ? "assistant" : "user",
                content: msg.content
            }))
            
            const response = await sendAdvisorMessage(profile, chatHistory, text)
            
            // Determine quick replies based on AI response
            let quickReplies: string[] | undefined = undefined
            const aiContent = response.message.toLowerCase()
            
            if (aiContent.includes('country') || aiContent.includes('where')) {
                quickReplies = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 'Any Country']
            } else if (aiContent.includes('subject') || aiContent.includes('specialization') || aiContent.includes('area') || aiContent.includes('specific')) {
                // Subject-specific options based on field
                const field = profile?.field_of_study?.toLowerCase() || ''
                if (field.includes('computer') || field.includes('it') || field.includes('software')) {
                    quickReplies = ['Artificial Intelligence', 'Cybersecurity', 'Data Science', 'Software Engineering', 'General CS', 'Let me type']
                } else if (field.includes('business') || field.includes('management')) {
                    quickReplies = ['Finance', 'Marketing', 'International Business', 'Entrepreneurship', 'General Business', 'Let me type']
                } else if (field.includes('engineer')) {
                    quickReplies = ['Mechanical', 'Electrical', 'Civil', 'Chemical', 'General Engineering', 'Let me type']
                } else {
                    quickReplies = ['General field', 'Let me type']
                }
            } else if (aiContent.includes('budget') || aiContent.includes('afford') || aiContent.includes('cost') || aiContent.includes('per year')) {
                quickReplies = ['Under $20,000', '$20,000 - $40,000', '$40,000 - $60,000', 'Above $60,000', 'Flexible/Scholarships']
            } else if (aiContent.includes('degree') || aiContent.includes('level') || aiContent.includes('bachelor') || aiContent.includes('master') || aiContent.includes('phd')) {
                quickReplies = ['Bachelor', 'Master', 'PhD', 'Not sure yet']
            } else if (aiContent.includes('english') || aiContent.includes('ielts') || aiContent.includes('toefl') || aiContent.includes('duolingo') || aiContent.includes('proficiency') || aiContent.includes('language')) {
                quickReplies = ['IELTS', 'TOEFL', 'Duolingo', 'Flexible/No Test']
            }
            
            const aiMessage: Message = {
                id: messages.length + 2,
                role: "ai",
                content: response.message,
                quickReplies: quickReplies
            }
            
            setMessages((prev) => [...prev, aiMessage])
            setReadyToRecommend(response.ready_to_recommend)
            
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error'
            const isQuotaExceeded = errorMsg.includes('API Quota Exceeded') || errorMsg.includes('quota')
            
            const errorMessage: Message = {
                id: messages.length + 2,
                role: "ai",
                content: isQuotaExceeded 
                    ? "The AI service quota has been exceeded for today. This is due to the free tier limit. Please upgrade your API plan or try again tomorrow when the quota resets."
                    : `Sorry, I'm having trouble connecting. ${errorMsg}. Please try again.`,
            }
            setMessages((prev) => [...prev, errorMessage])
        } finally {
            setIsTyping(false)
        }
    }

    const handleGetRecommendations = async () => {
        setIsLoadingRecommendations(true)
        
        try {
            // Extract preferences from conversation
            const preferences = extractPreferences(messages)
            
            console.log('Calling getRecommendations with:', { profile, preferences })
            
            const result = await getRecommendations(profile, preferences)
            
            console.log('Recommendations received:', result)
            
            // Navigate to results with recommendations
            navigate('/results', {
                state: {
                    recommendations: result.recommendations,
                    profile: profile
                }
            })
        } catch (error) {
            console.error('Recommendation error:', error)
            const errorMsg = error instanceof Error ? error.message : 'Unknown error'
            const isQuotaExceeded = errorMsg.includes('API Quota Exceeded') || errorMsg.includes('quota')
            
            const errorMessage: Message = {
                id: messages.length + 1,
                role: "ai",
                content: isQuotaExceeded 
                    ? "The AI service quota has been exceeded for today. This is due to the free tier limit. Please upgrade your API plan or try again tomorrow when the quota resets."
                    : `I had trouble generating recommendations. ${errorMsg}. Please try again or adjust your preferences.`,
            }
            setMessages((prev) => [...prev, errorMessage])
        } finally {
            setIsLoadingRecommendations(false)
        }
    }
    
    const extractPreferences = (messages: Message[]) => {
        // Simple extraction of preferences from conversation
        const preferences: any = {}
        const conversationText = messages.map(m => m.content).join(' ').toLowerCase()
        
        // Extract country mentions with variations
        const countryMap: Record<string, string> = {
            'usa': 'United States',
            'united states': 'United States',
            'america': 'United States',
            'uk': 'United Kingdom',
            'united kingdom': 'United Kingdom',
            'britain': 'United Kingdom',
            'england': 'United Kingdom',
            'canada': 'Canada',
            'germany': 'Germany',
            'australia': 'Australia',
            'france': 'France',
            'netherlands': 'Netherlands',
            'any country': '' // Clear filter if "any country" selected
        }
        
        for (const [key, value] of Object.entries(countryMap)) {
            if (conversationText.includes(key)) {
                if (value) preferences.country = value
                break
            }
        }
        
        // Extract subject/specialization preferences
        const specializations = [
            'artificial intelligence', 'ai', 'machine learning',
            'cybersecurity', 'cyber security', 'data science',
            'software engineering', 'software development',
            'finance', 'marketing', 'business analytics',
            'international business', 'entrepreneurship',
            'mechanical', 'electrical', 'civil', 'chemical'
        ]
        
        for (const spec of specializations) {
            if (conversationText.includes(spec)) {
                preferences.specialization = spec
                break
            }
        }
        
        // Extract budget preferences
        if (conversationText.includes('under') && conversationText.includes('20')) {
            preferences.budget_max = 20000
        } else if (conversationText.includes('20,000') && conversationText.includes('40,000')) {
            preferences.budget_min = 20000
            preferences.budget_max = 40000
        } else if (conversationText.includes('40,000') && conversationText.includes('60,000')) {
            preferences.budget_min = 40000
            preferences.budget_max = 60000
        } else if (conversationText.includes('above') && conversationText.includes('60,000')) {
            preferences.budget_min = 60000
        } else if (conversationText.includes('flexible') || conversationText.includes('scholarship')) {
            // No budget filter for flexible/scholarship seekers
        }
        
        // Extract degree mentions
        if (conversationText.includes('master') || conversationText.includes("master's")) {
            preferences.degree = 'Master'
        } else if (conversationText.includes('bachelor') || conversationText.includes("bachelor's")) {
            preferences.degree = 'Bachelor'
        } else if (conversationText.includes('phd') || conversationText.includes('doctorate')) {
            preferences.degree = 'PhD'
        }
        
        console.log('Extracted preferences:', preferences)
        return preferences
    }

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] pt-42 pb-6">
            <ProgressIndicator currentStep={2} />

            <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 overflow-hidden">
                <div className="mb-4">
                    <Button variant="ghost" asChild size="sm">
                        <Link to="/upload">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Upload
                        </Link>
                    </Button>
                </div>

                {/* Main Chat Box Container */}
                <div className="flex-1 flex flex-col bg-card border border-border rounded-2xl shadow-sm overflow-hidden mb-4">
                    {/* Chat Header */}
                    <div className="px-6 py-4 border-b border-border bg-muted/30 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-sm">
                            <Bot className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-foreground">AI University Advisor</h2>
                            <p className="text-xs text-muted-foreground">Always active • Guided Matching</p>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4 custom-scrollbar">
                        <AnimatePresence initial={false}>
                            {messages.map((message, index) => (
                                <motion.div
                                    key={message.id}
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-2"
                                >
                                    <div className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}>
                                        {message.role === "ai" && (
                                            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                                                <Bot className="w-4 h-4 text-primary" />
                                            </div>
                                        )}
                                        <div
                                            className={cn(
                                                "max-w-[80%] rounded-2xl px-4 py-3 shadow-sm",
                                                message.role === "user"
                                                    ? "bg-primary text-primary-foreground rounded-tr-none"
                                                    : "bg-muted/50 text-foreground border border-border/50 rounded-tl-none",
                                            )}
                                        >
                                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                                        </div>
                                        {message.role === "user" && (
                                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 mt-1">
                                                <User className="w-4 h-4 text-secondary-foreground" />
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Quick Reply Buttons */}
                                    {message.role === "ai" && message.quickReplies && index === messages.length - 1 && !isTyping && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }}
                                            className="flex flex-wrap gap-2 ml-11"
                                        >
                                            {message.quickReplies.map((reply, idx) => (
                                                <Button
                                                    key={idx}
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleSend(reply)}
                                                    disabled={isTyping || isLoadingRecommendations}
                                                    className="rounded-full text-xs hover:bg-primary hover:text-primary-foreground transition-all"
                                                >
                                                    {reply}
                                                </Button>
                                            ))}
                                        </motion.div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {isTyping && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex gap-3"
                            >
                                <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                                    <Bot className="w-4 h-4 text-primary" />
                                </div>
                                <div className="bg-muted/50 border border-border/50 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                                    <div className="flex gap-1 h-5 items-center">
                                        <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                                        <span
                                            className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.1s" }}
                                        />
                                        <span
                                            className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.2s" }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input Area */}
                    <div className="px-6 py-6 border-t border-border bg-muted/10">
                        {readyToRecommend && !isLoadingRecommendations && (
                            <div className="mb-4">
                                <Button 
                                    onClick={handleGetRecommendations} 
                                    className="w-full mb-2" 
                                    size="lg"
                                >
                                    Get University Recommendations
                                </Button>
                                <p className="text-xs text-center text-muted-foreground">
                                    Based on our conversation, I'm ready to recommend universities
                                </p>
                            </div>
                        )}
                        
                        {isLoadingRecommendations && (
                            <div className="mb-4 text-center">
                                <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                                <p className="text-sm text-muted-foreground mt-2">
                                    Analyzing universities and generating personalized recommendations...
                                </p>
                            </div>
                        )}
                        
                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                handleSend(input)
                            }}
                            className="flex gap-2"
                        >
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your answer..."
                                disabled={isTyping || isLoadingRecommendations}
                                className="flex-1 bg-background border-border/60 focus:ring-primary/20 h-11"
                            />
                            <Button 
                                type="submit" 
                                size="icon" 
                                disabled={!input.trim() || isTyping || isLoadingRecommendations} 
                                className="h-11 w-11 shrink-0 shadow-sm"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
