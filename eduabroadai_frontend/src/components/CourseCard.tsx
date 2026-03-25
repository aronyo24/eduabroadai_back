import type { Course } from '@/lib/api';
import { Heart, MapPin, Star, GraduationCap, Clock, Trophy, ArrowRight, ExternalLink, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';

interface CourseCardProps {
    course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
    const [isLiked, setIsLiked] = useState(false);

    return (
        <div className="bg-card text-card-foreground rounded-xl shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 relative grid grid-cols-1 md:grid-cols-12 gap-6 p-6 group overflow-hidden">
            {/* Top Accent Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/80 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />

            {/* Main Content - Left Side */}
            <div className="md:col-span-8 flex flex-col gap-4">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <Link to={`/course/${course.id}`} className="block group/title">
                            <h3 className="text-xl font-bold text-foreground group-hover/title:text-primary transition-colors">{course.programName}</h3>
                        </Link>
                        <div className="text-sm text-muted-foreground mt-2 flex items-center gap-3 flex-wrap">
                            <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-xs font-medium">
                                <GraduationCap className="w-3.5 h-3.5 text-primary" />
                                {course.degree}
                            </span>
                            <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-xs font-medium">
                                <Clock className="w-3.5 h-3.5 text-primary" />
                                {course.attendance || 'Full-time'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* University Info */}
                <div className="flex gap-4 items-start mt-1">
                    <div className="w-14 h-14 rounded-lg border border-border bg-white p-2 flex items-center justify-center shrink-0">
                        <img
                            src={course.logo}
                            alt={`${course.universityName} logo`}
                            className="w-full h-full object-contain"
                        />
                    </div>
                    <div>
                        <Link to={`/university/${course.universityId}`} className="block group/uni">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-foreground text-lg group-hover/uni:text-primary transition-colors">{course.universityName}</span>
                                {course.rating && (
                                    <div className="flex items-center gap-1 text-sm bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100">
                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                        <span className="font-semibold text-yellow-700">{course.rating}</span>
                                        <span className="text-yellow-600/80 text-xs">({course.reviewCount})</span>
                                    </div>
                                )}
                            </div>
                        </Link>
                        <div className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1.5">
                            <MapPin className="w-4 h-4 text-primary/60" />
                            <span className="font-medium text-foreground">{course.city || 'Location'}{course.city && course.country ? ', ' : ''}{course.country || ''}</span>
                        </div>
                        {course.ranking && (
                            <div className="flex items-center gap-1.5 mt-3 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-100 w-fit">
                                <Trophy className="w-3.5 h-3.5" />
                                {course.ranking}
                            </div>
                        )}
                        {/* English Requirements Section */}
                        {(course.ielts || course.toefl || course.duolingo) && (
                            <div className="mt-4 pt-4 border-t border-border/30">
                                <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-foreground">
                                    <BookOpen className="w-4 h-4 text-primary" />
                                    English Requirements
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {course.ielts > 0 && (
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-900/20 dark:to-blue-900/10 px-3 py-2 rounded-lg border border-blue-200/60 dark:border-blue-800/40">
                                            <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide">IELTS</div>
                                            <div className="text-sm font-bold text-blue-900 dark:text-blue-200 mt-0.5">{course.ielts.toFixed(1)}</div>
                                        </div>
                                    )}
                                    {course.toefl && course.toefl > 0 && (
                                        <div className="bg-gradient-to-br from-purple-50 to-purple-50/50 dark:from-purple-900/20 dark:to-purple-900/10 px-3 py-2 rounded-lg border border-purple-200/60 dark:border-purple-800/40">
                                            <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 uppercase tracking-wide">TOEFL</div>
                                            <div className="text-sm font-bold text-purple-900 dark:text-purple-200 mt-0.5">{course.toefl.toFixed(0)}</div>
                                        </div>
                                    )}
                                    {course.duolingo && course.duolingo > 0 && (
                                        <div className="bg-gradient-to-br from-green-50 to-green-50/50 dark:from-green-900/20 dark:to-green-900/10 px-3 py-2 rounded-lg border border-green-200/60 dark:border-green-800/40">
                                            <div className="text-[11px] font-semibold text-green-700 dark:text-green-400 uppercase tracking-wide">Duolingo</div>
                                            <div className="text-sm font-bold text-green-900 dark:text-green-200 mt-0.5">{course.duolingo.toFixed(0)}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Side - Price & Actions */}
            <div className="md:col-span-4 flex flex-col justify-between items-end text-right border-l md:border-l-border/50 border-t md:border-t-0 pt-4 md:pt-0 pl-0 md:pl-6">
                <div className="w-full flex justify-between md:flex-col md:items-end md:gap-1">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            setIsLiked(!isLiked);
                        }}
                        className={`transition-colors p-2 rounded-full hover:bg-secondary ${isLiked ? 'text-red-500 fill-current' : 'text-muted-foreground hover:text-red-500'}`}
                    >
                        <Heart className={`w-6 h-6 ${isLiked ? 'fill-red-500' : ''}`} />
                    </button>

                    <div className="text-right mt-2">
                        <div className="text-xl font-bold text-primary">
                            ${course.tuitionUSD.toLocaleString()}
                            <span className="text-sm font-normal text-muted-foreground ml-1">/year</span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1 flex items-center justify-end gap-1.5">
                            <Clock className="w-4 h-4" />
                            {course.duration}
                        </div>
                    </div>
                </div>

                <div className="w-full flex flex-col items-end gap-3 mt-4 md:mt-0">
                    <div className="w-full flex flex-col gap-2">
                        <Button className="w-full text-sm gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm group-hover:shadow transition-all" size="sm" asChild>
                            <Link to={`/course/${course.id}`}>
                                View Details
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </Button>
                        
                        {course.website_url && (
                            <Button variant="outline" className="w-full text-sm gap-2 border-border hover:bg-secondary hover:text-primary" size="sm" asChild>
                                <a href={course.website_url} target="_blank" rel="noopener noreferrer">
                                    Apply Now
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            </Button>
                        )}
                    </div>

                    {course.featured && (
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded tracking-wide uppercase">Featured</span>
                    )}
                </div>
            </div>
        </div>
    );
}
