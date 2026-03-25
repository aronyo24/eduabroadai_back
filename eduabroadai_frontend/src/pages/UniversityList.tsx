import { useState, useEffect } from 'react';
import { getUniversities } from '../lib/api';
import type { University } from '../lib/api';
import { UniversityCard } from '@/components/UniversityCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Loader2 } from 'lucide-react';

export default function UniversityList() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('');
    const [universities, setUniversities] = useState<University[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchUniversities();
    }, []);

    const fetchUniversities = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getUniversities();
            setUniversities(data);
        } catch (err) {
            console.error('Error fetching universities:', err);
            setError('Failed to load universities. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const filteredUniversities = universities.filter(university => {
        const matchesSearch = university.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCountry = selectedCountry === '' || university.country.toLowerCase().includes(selectedCountry.toLowerCase());
        return matchesSearch && matchesCountry;
    });

    return (
        <div className="min-h-screen bg-muted/30 font-sans">
            {/* Hero / Search Section */}
            <div className="bg-background border-b border-border py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto text-center mb-8">
                        <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
                            Find Your <span className="text-primary">Dream University</span>
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Explore top-ranked institutions worldwide and take the first step towards your global education.
                        </p>
                    </div>

                    <div className="bg-card p-2 rounded-xl border border-border flex flex-col sm:flex-row gap-2 max-w-4xl mx-auto shadow-sm">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                            <Input
                                type="text"
                                placeholder="Search by university name..."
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
                                placeholder="Filter by country (e.g., UK, USA)..."
                                className="pl-10 h-12 border-0 bg-transparent focus-visible:ring-0 text-base"
                                value={selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value)}
                            />
                        </div>
                        <Button className="h-12 px-8 text-base font-semibold shadow-md shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground">
                            Search
                        </Button>
                    </div>
                </div>
            </div>

            {/* University Grid */}
            <div className="container mx-auto px-4 py-12">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                        <p className="text-muted-foreground">Loading universities...</p>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-foreground">
                                Showing {filteredUniversities.length} Universities
                            </h2>
                        </div>

                        {filteredUniversities.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {filteredUniversities.map(university => (
                                    <UniversityCard key={university.id} university={university} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-card rounded-xl border border-border dashed border-2">
                                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-8 h-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-semibold text-foreground">No universities found</h3>
                                <p className="text-muted-foreground mt-2">
                                    We couldn't find any universities matching your criteria.
                                </p>
                                <Button
                                    variant="link"
                                    onClick={() => { setSearchTerm(''); setSelectedCountry(''); }}
                                    className="mt-4 text-primary"
                                >
                                    Clear filters
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
