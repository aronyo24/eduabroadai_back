import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getCourseById } from '../lib/api';
import type { Course } from '../lib/api';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, DollarSign, GraduationCap, Calendar, Globe, BookOpen, ChevronRight, Home, CheckCircle, Loader2 } from 'lucide-react';

export default function CourseDetail() {
    const { id } = useParams<{ id: string }>();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        const fetchCourse = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getCourseById(id);
                setCourse(data);
            } catch (err) {
                console.error('Error fetching course details:', err);
                setError('Failed to load course details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">Loading course details...</p>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
                <h2 className="text-2xl font-bold text-foreground mb-2">Course Not Found</h2>
                <p className="text-muted-foreground mb-6">{error || 'The course you are looking for does not exist or has been removed.'}</p>
                <Button asChild>
                    <Link to="/courses">Browse Courses</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 pb-20 font-sans">
            {/* Breadcrumb */}
            <div className="bg-background border-b border-border">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center text-sm text-muted-foreground overflow-x-auto whitespace-nowrap">
                        <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
                            <Home className="w-4 h-4" />
                            Home
                        </Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground/50" />
                        <Link to="/courses" className="hover:text-primary transition-colors">
                            Programmes
                        </Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground/50" />
                        <span className="text-foreground font-medium truncate">{course.program_name}</span>
                    </div>
                </div>
            </div>

            {/* Top Section */}
            <div className="bg-background border-b border-border">
                <div className="container mx-auto px-4 py-8 md:py-12">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-xl shadow-sm border border-border p-4 flex-shrink-0 flex items-center justify-center">
                            <img
                                src={course.logo}
                                alt={`${course.university_name} logo`}
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="flex-grow space-y-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{course.program_name}</h1>
                                <Link to={`/university/${course.university_id}`} className="text-xl text-primary hover:text-primary/80 font-semibold flex items-center gap-2 transition-colors">
                                    {course.university_name}
                                </Link>
                            </div>

                            <div className="flex flex-wrap gap-4 text-muted-foreground">
                                {course.city && course.country && (
                                    <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full text-sm">
                                        <MapPin className="w-4 h-4 text-primary" />
                                        <span>{course.city}, {course.country}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full text-sm">
                                    <GraduationCap className="w-4 h-4 text-primary" />
                                    <span>{course.degree}</span>
                                </div>
                            </div>
                        </div>
                        <div className="hidden md:block self-center shrink-0">
                            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg px-8 h-12 text-base">
                                Apply Now
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="bg-card p-6 rounded-xl shadow-sm border border-border">
                            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2 border-b border-border pb-4">
                                <BookOpen className="w-6 h-6 text-primary" />
                                Program Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-4 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/20 transition-colors">
                                    <span className="block text-sm text-muted-foreground mb-1.5">Duration</span>
                                    <div className="flex items-center gap-2.5 font-semibold text-foreground text-lg">
                                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                            <Clock className="w-5 h-5" />
                                        </div>
                                        {course.duration}
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/20 transition-colors">
                                    <span className="block text-sm text-muted-foreground mb-1.5">Tuition Fee</span>
                                    <div className="flex items-center gap-2.5 font-semibold text-foreground text-lg">
                                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                                            <DollarSign className="w-5 h-5" />
                                        </div>
                                        ${course.tuition_usd.toLocaleString()} / year
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/20 transition-colors">
                                    <span className="block text-sm text-muted-foreground mb-1.5">Application Deadline</span>
                                    <div className="flex items-center gap-2.5 font-semibold text-foreground text-lg">
                                        <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                                            <Calendar className="w-5 h-5" />
                                        </div>
                                        {'Rolling Admissions'}
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/20 transition-colors">
                                    <span className="block text-sm text-muted-foreground mb-1.5">Language</span>
                                    <div className="flex items-center gap-2.5 font-semibold text-foreground text-lg">
                                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                            <Globe className="w-5 h-5" />
                                        </div>
                                        English
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-card p-6 rounded-xl shadow-sm border border-border">
                            <h2 className="text-2xl font-bold text-foreground mb-6 border-b border-border pb-4">Entry Requirements</h2>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                                    <span className="text-foreground font-medium flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-primary" />
                                        IELTS Score
                                    </span>
                                    <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full font-bold text-sm tracking-wide">{course.ielts}</span>
                                </div>
                                {course.toefl && (
                                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                                        <span className="text-foreground font-medium flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-primary" />
                                            TOEFL Score
                                        </span>
                                        <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full font-bold text-sm tracking-wide">{course.toefl}</span>
                                    </div>
                                )}
                                {course.duolingo && (
                                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                                        <span className="text-foreground font-medium flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-primary" />
                                            Duolingo Score
                                        </span>
                                        <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full font-bold text-sm tracking-wide">{course.duolingo}</span>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-card p-6 rounded-xl shadow-sm border border-border sticky top-24">
                            <div className="mb-6 pb-6 border-b border-border">
                                <h3 className="text-lg font-bold text-foreground mb-2">Interested in this program?</h3>
                                <p className="text-muted-foreground text-sm">Start your application today to secure your spot at <span className="text-primary font-medium">{course.university_name}</span>.</p>
                            </div>

                            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground mb-3 h-12 text-lg font-semibold shadow-md transition-all">
                                Apply Now
                            </Button>
                            <Button variant="outline" className="w-full border-border text-foreground hover:bg-muted hover:text-primary transition-colors">
                                Visit Official Website
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Sticky Button */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border md:hidden z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg font-semibold shadow-lg">
                    Apply Now
                </Button>
            </div>
        </div>
    );
}
