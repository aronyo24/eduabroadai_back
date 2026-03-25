import { GraduationCap } from "lucide-react"

export function Footer() {
    return (
        <footer className="py-8 border-t border-border mt-auto bg-background/50 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <GraduationCap className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <span className="font-semibold">EduAbroad AI</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <a href="#" className="hover:text-foreground transition-colors">
                            Privacy
                        </a>
                        <a href="#" className="hover:text-foreground transition-colors">
                            Terms
                        </a>
                        <a href="#" className="hover:text-foreground transition-colors">
                            Contact
                        </a>
                    </div>
                    <p className="text-xs text-muted-foreground">© 2026 EduAbroad AI</p>
                </div>
            </div>
        </footer>
    )
}
