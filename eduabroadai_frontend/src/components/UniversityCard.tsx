import type { University } from '@/lib/api';
import { MapPin, BookOpen, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';

interface UniversityCardProps {
    university: University;
}

export function UniversityCard({ university }: UniversityCardProps) {
    return (
        <div className="group relative bg-card hover:bg-card/50 rounded-2xl border border-border/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-primary/20 hover:-translate-y-1 h-full flex flex-col">
            {/* Top Pattern/Image Placeholder - using a gradient for now as we don't have cover images */}
            <div className="h-24 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent relative">
            </div>

            <div className="px-6 flex-grow flex flex-col relative">
                {/* Logo - overlapping the top section */}
                <div className="w-20 h-20 -mt-10 bg-background rounded-xl border border-border shadow-sm p-3 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                    <img
                        src={university.logo}
                        alt={`${university.name} logo`}
                        className="w-full h-full object-contain"
                    />
                </div>

                {/* Content */}
                <div className="mb-6">
                    <Link to={`/university/${university.id}`} className="block">
                        <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                            {university.name}
                        </h3>
                    </Link>

                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
                        <MapPin className="w-4 h-4 text-primary/60" />
                        <span>{university.city}, {university.country}</span>
                    </div>

                    <div className="bg-secondary/30 rounded-lg p-2.5 flex flex-col items-center justify-center text-center mb-4">
                        <BookOpen className="w-4 h-4 text-primary mb-1" />
                        <span className="text-lg font-bold text-foreground leading-none">{university.total_courses || university.totalCourses || 0}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Courses</span>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-auto pb-6 flex items-center gap-3">
                    <Button asChild className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md group-hover:shadow-lg transition-all" size="sm">
                        <Link to={`/university/${university.id}`}>
                            View Details <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </Button>
                    {university.website_url && (
                        <Button asChild variant="outline" className="flex-1 border-border hover:bg-secondary hover:text-primary">
                            <a href={university.website_url} target="_blank" rel="noopener noreferrer">
                                Apply <ExternalLink className="w-4 h-4 ml-1" />
                            </a>
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
