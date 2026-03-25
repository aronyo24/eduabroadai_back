import { useState, useEffect } from 'react';
import { getCourses } from '../lib/api';
import type { Course } from '../lib/api';
import { CourseCard } from '@/components/CourseCard';
import { LayoutGrid, MapPin, Wallet, Clock, FileText, Calendar, GraduationCap, Sparkles, ChevronDown, ChevronRight, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CourseList() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('All');
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Simple state for sidebar toggle demonstration
    const [openSection, setOpenSection] = useState<string | null>('Discipline');

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getCourses();
            setCourses(data);
        } catch (err) {
            console.error('Error fetching courses:', err);
            setError('Failed to load courses. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.program_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.university_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCountry = selectedCountry === 'All' || (course.country && course.country === selectedCountry);
        return matchesSearch && matchesCountry;
    });

    return (
        <div className="bg-muted/30 min-h-screen font-sans">
            {/* Header / Search Area */}
            <div className="bg-background border-b border-border py-12">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Discover Your Perfect <span className="text-primary">Master's Platform</span>
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Search through thousands of accredited courses from top universities.
                        </p>
                    </div>

                    <div className="bg-card p-2 rounded-xl border border-border flex flex-col sm:flex-row gap-2 max-w-4xl mx-auto shadow-sm">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                            <Input
                                type="text"
                                placeholder="What do you want to study?"
                                className="pl-10 h-12 border-0 bg-transparent focus-visible:ring-0 text-base"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="h-px sm:h-auto sm:w-px bg-border mx-2" />
                        <div className="relative flex-1">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                            <Input
                                type="text"
                                placeholder="Where?"
                                className="pl-10 h-12 border-0 bg-transparent focus-visible:ring-0 text-base"
                                value={selectedCountry === 'All' ? '' : selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value || 'All')}
                            />
                        </div>
                        <Button className="h-12 px-8 text-base font-semibold shadow-md shrink-0">
                            Search
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-8">
                {/* Mobile Filter Toggle */}
                <div className="lg:hidden mb-6">
                    <Button
                        variant="outline"
                        className="w-full flex items-center justify-between h-12 border-primary/20 text-primary bg-primary/5 hover:bg-primary/10"
                        onClick={() => document.getElementById('filters-sidebar')?.classList.toggle('hidden')}
                    >
                        <span className="flex items-center gap-2 font-semibold">
                            <Search className="w-4 h-4" />
                            Filters
                        </span>
                        <ChevronDown className="w-4 h-4" />
                    </Button>
                </div>

                {/* Sidebar */}
                <aside id="filters-sidebar" className="hidden lg:block w-full lg:w-1/4 space-y-6 animate-in slide-in-from-top-5 duration-300 lg:animate-none">
                    <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden lg:sticky lg:top-24">
                        <div className="p-4 border-b border-border bg-muted/30">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <Search className="w-4 h-4 text-primary" />
                                Filter By
                            </h3>
                        </div>
                        <div>
                            {[
                                { icon: LayoutGrid, label: 'Discipline' },
                                { icon: MapPin, label: 'Location' },
                                { icon: Wallet, label: 'Tuition Fee' },
                                { icon: Clock, label: 'Duration' },
                                { icon: FileText, label: 'Format' },
                                { icon: Calendar, label: 'Attendance' },
                                { icon: GraduationCap, label: 'Degree Type' },
                                { icon: Sparkles, label: 'Special Programmes' },
                            ].map((item, index) => (
                                <div key={index} className="border-b last:border-b-0 border-border/50">
                                    <button
                                        onClick={() => setOpenSection(openSection === item.label ? null : item.label)}
                                        className={`w-full flex items-center justify-between p-4 transition-colors text-left group
                                        ${openSection === item.label ? 'bg-primary/5' : 'hover:bg-muted/50'}
                                    `}
                                    >
                                        <div className="flex items-center gap-3 font-medium text-foreground group-hover:text-primary transition-colors">
                                            <item.icon className={`w-5 h-5 ${openSection === item.label ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'} transition-colors`} />
                                            {item.label}
                                        </div>
                                        {openSection === item.label ?
                                            <ChevronDown className="w-4 h-4 text-primary" /> :
                                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                        }
                                    </button>
                                    {openSection === item.label && (
                                        <div className="p-4 pt-0 bg-primary/5">
                                            <div className="text-sm text-muted-foreground py-2">
                                                Select {item.label} options...
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="w-full lg:w-3/4">
                    <div className="mb-6">
                        <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground mb-4">
                            <span className="hover:text-primary cursor-pointer transition-colors">Home</span>
                            <span>&gt;</span>
                            <span className="text-foreground font-medium">Programmes</span>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
                            <div className="flex gap-1 bg-muted p-1 rounded-lg self-start md:self-auto">
                                <button className="bg-background text-primary shadow-sm px-4 py-1.5 rounded-md text-sm font-medium transition-all">Programmes</button>
                                <button className="text-muted-foreground hover:text-foreground px-4 py-1.5 rounded-md text-sm font-medium transition-colors">Universities</button>
                            </div>

                            <div className="flex flex-wrap justify-between items-center gap-4">
                                {!loading && (
                                    <span className="text-sm text-muted-foreground font-medium">
                                        Showing <span className="text-foreground font-bold">{filteredCourses.length}</span> programmes
                                    </span>
                                )}
                                <Button variant="outline" size="sm" className="gap-2 h-9">
                                    Sort By <ChevronDown className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                            <p className="text-muted-foreground">Loading courses...</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredCourses.map(course => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                    )}

                    {!loading && filteredCourses.length === 0 && (
                        <div className="text-center py-16 bg-card rounded-xl border border-border shadow-sm">
                            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                <Search className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold text-foreground">No matches found</h3>
                            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                                We couldn't find any courses matching your criteria. Try adjusting your search or filters.
                            </p>
                            <Button
                                variant="link"
                                onClick={() => { setSearchTerm(''); setSelectedCountry('All'); }}
                                className="mt-4 text-primary"
                            >
                                Clear all filters
                            </Button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
