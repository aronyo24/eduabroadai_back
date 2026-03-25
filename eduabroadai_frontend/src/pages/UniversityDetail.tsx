import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getUniversityById, getCoursesByUniversity } from '../lib/api';
import type { University, Course } from '../lib/api';
import { Button } from '@/components/ui/button';
import { MapPin, Globe,BookOpen,ChevronRight, Home, CheckCircle, Loader2 } from 'lucide-react';
import { CourseCard } from '@/components/CourseCard';

export default function UniversityDetail() {
    const { id } = useParams<{ id: string }>();
    const [university, setUniversity] = useState<University | null>(null);
    const [universityCourses, setUniversityCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'campus'>('overview');

    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const univData = await getUniversityById(id);
                setUniversity(univData);
                const coursesData = await getCoursesByUniversity(id);
                setUniversityCourses(coursesData);
            } catch (err) {
                console.error('Error fetching university details:', err);
                setError('Failed to load university details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">Loading university details...</p>
            </div>
        );
    }

    if (error || !university) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
                <h2 className="text-2xl font-bold text-foreground mb-2">University Not Found</h2>
                <p className="text-muted-foreground mb-6">{error || 'The university you are looking for does not exist or has been removed.'}</p>
                <Button asChild>
                    <Link to="/universities">Browse Universities</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 pb-20 font-sans">
            {/* Breadcrumb */}
            <div className="bg-background border-b border-border">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                        <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
                            <Home className="w-4 h-4" />
                            Home
                        </Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground/50" />
                        <Link to="/universities" className="hover:text-primary transition-colors">
                            Universities
                        </Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground/50" />
                        <span className="text-foreground font-medium truncate">{university.name}</span>
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-background border-b border-border relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 -z-10" />
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/10 to-transparent -z-10" />

                <div className="container mx-auto px-4 py-12 md:py-16">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-2xl shadow-lg border border-border p-6 flex-shrink-0 flex items-center justify-center relative z-10">
                            <img
                                src={university.logo}
                                alt={`${university.name} logo`}
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="flex-grow space-y-4">
                            <div>
                                <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-3">{university.name}</h1>
                                <div className="flex items-center gap-2 text-lg text-muted-foreground">
                                    <MapPin className="w-5 h-5 text-primary" />
                                    <span>{university.city}, {university.country}</span>
                                </div>
                            </div>

                           
                        </div>
                        <div className="hidden md:flex flex-col gap-3 shrink-0">
                            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg px-8 h-12 text-base">
                                Apply Now
                            </Button>
                            <Button variant="outline" className="border-primary/20 hover:bg-primary/5 text-primary h-12">
                                <Globe className="w-4 h-4 mr-2" />
                                Official Website
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="container mx-auto px-4 -mt-px relative z-20">
                <div className="flex gap-1 border-b border-border overflow-x-auto">
                    {[
                        { id: 'overview', label: 'Overview' },
                        { id: 'courses', label: 'Programmes' },
                        { id: 'campus', label: 'Campus Life' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {activeTab === 'overview' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <section className="bg-card p-6 md:p-8 rounded-2xl shadow-sm border border-border">
                                    <h2 className="text-2xl font-bold text-foreground mb-4">About {university.name}</h2>
                                    <p className="text-muted-foreground leading-relaxed mb-6">
                                        Founded with a vision of excellence, {university.name} stands as a beacon of higher education in {university.city}.
                                        Known for its rigorous academic programs and vibrant campus culture, it attracts students from over 100 countries.
                                        The university emphasizes research, innovation, and community engagement, preparing graduates to be global leaders.
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
                                            <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                                            <div>
                                                <h4 className="font-semibold text-foreground">World-Class Faculty</h4>
                                                <p className="text-sm text-muted-foreground">Learn from Nobel laureates and industry experts.</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
                                            <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                                            <div>
                                                <h4 className="font-semibold text-foreground">Modern Facilities</h4>
                                                <p className="text-sm text-muted-foreground">State-of-the-art labs, libraries, and sports centers.</p>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'courses' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-bold text-foreground">Available Programmes</h2>
                                    <span className="text-sm text-muted-foreground">{universityCourses.length} courses found</span>
                                </div>
                                {universityCourses.length > 0 ? (
                                    universityCourses.map(course => (
                                        <CourseCard key={course.id} course={course} />
                                    ))
                                ) : (
                                    <div className="text-center py-12 bg-card rounded-2xl border border-dashed">
                                        <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                                        <h3 className="text-lg font-medium text-foreground">No courses listed yet</h3>
                                        <p className="text-muted-foreground">Check back later for updates.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'campus' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <section className="bg-card p-6 md:p-8 rounded-2xl shadow-sm border border-border text-center py-20">
                                    <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Globe className="w-8 h-8" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-foreground mb-2">Campus Life Gallery</h2>
                                    <p className="text-muted-foreground">Photos and videos of the campus experience coming soon.</p>
                                </section>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-card p-6 rounded-2xl shadow-sm border border-border sticky top-24">
                            <h3 className="text-lg font-bold text-foreground mb-4">Admissions</h3>
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                                    <span className="text-muted-foreground text-sm">Acceptance Rate</span>
                                    <span className="font-semibold text-foreground">15%</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                                    <span className="text-muted-foreground text-sm">Avg. Tuition</span>
                                    <span className="font-semibold text-foreground">$15k - $45k</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                                    <span className="text-muted-foreground text-sm">Intake</span>
                                    <span className="font-semibold text-foreground">Sep, Jan</span>
                                </div>
                            </div>

                            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground mb-3 h-12 text-lg font-semibold shadow-md">
                                Apply Now
                            </Button>
                            <Button variant="outline" className="w-full border-border text-foreground hover:bg-muted">
                                Contact Advisor
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
