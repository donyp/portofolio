import { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabase";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const Testimonials = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [photoError, setPhotoError] = useState(false);
    const [fetchError, setFetchError] = useState("");

    useEffect(() => {
        setPhotoError(false);
    }, [currentIndex]);

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const fetchTestimonials = async () => {
        const { data, error } = await supabase
            .from("testimonials")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching testimonials:", error);
            setFetchError("Gagal memuat ulasan klien.");
        } else {
            setTestimonials(data || []);
        }
        setLoading(false);
    };

    const nextSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, [testimonials.length]);

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    useEffect(() => {
        if (testimonials.length <= 1) return;
        const interval = setInterval(nextSlide, 6000);
        return () => clearInterval(interval);
    }, [testimonials.length, nextSlide]);

    if (loading) {
        return (
            <section className="py-20 px-[5%] md:px-[10%] bg-transparent relative overflow-hidden" id="Testimonials">
                <div className="max-w-5xl mx-auto text-center">
                    <div className="inline-block w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-500">Loading reviews...</p>
                </div>
            </section>
        );
    }

    if (fetchError) {
        return (
            <section className="py-16 px-[5%] md:px-[10%]" id="Testimonials">
                <p className="text-center text-amber-300 text-sm" role="status">{fetchError}</p>
            </section>
        );
    }

    if (testimonials.length === 0) return null;

    const current = testimonials[currentIndex];

    return (
        <section className="py-20 px-[5%] md:px-[10%] bg-transparent relative overflow-hidden" id="Testimonials">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16" data-aos="fade-up">
                    <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#6366f1] to-[#a855f7] bg-clip-text text-transparent mb-3">
                        Client Reviews
                    </h2>
                    <p className="text-gray-400">Apa kata mereka tentang hasil kerjasama kita.</p>
                </div>

                {/* Testimonial Card */}
                <div className="relative">
                    <div className="bg-[#0b0a1c] border border-white/15 rounded-2xl p-8 md:p-12 relative overflow-hidden">
                        {/* Quote icon */}
                        <Quote className="absolute top-6 right-6 w-12 h-12 text-indigo-400/15" aria-hidden="true" />

                        <div className="flex flex-col md:flex-row items-center gap-8">
                            {/* Photo */}
                            <div className="shrink-0">
                                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-indigo-400/30 bg-white/5">
                                    {current.client_photo && !photoError ? (
                                        <img
                                            src={current.client_photo}
                                            alt={current.client_name}
                                            width={96}
                                            height={96}
                                            onError={() => setPhotoError(true)}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-purple-400">
                                            {current.client_name?.charAt(0) || "?"}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 text-center md:text-left">
                                {/* Stars */}
                                <div className="flex items-center justify-center md:justify-start gap-1 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${i < (current.rating || 5)
                                                ? "text-yellow-400 fill-yellow-400"
                                                : "text-gray-600"
                                                }`}
                                        />
                                    ))}
                                </div>

                                {/* Review */}
                                <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-6 italic">
                                    &ldquo;{current.review_text}&rdquo;
                                </p>

                                {/* Name */}
                                <div>
                                    <h4 className="text-white font-semibold text-lg">{current.client_name}</h4>
                                    {current.client_role && (
                                        <p className="text-purple-400 text-sm">{current.client_role}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    {testimonials.length > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-8">
                            <button
                                type="button"
                                onClick={prevSlide}
                                aria-label="Previous testimonial"
                                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#0b0a1c] border border-white/15 hover:bg-white/10 transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 text-slate-200" aria-hidden="true" />
                            </button>

                            {/* Dots */}
                            <div className="flex items-center">
                                {testimonials.map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setCurrentIndex(i)}
                                        aria-label={`Go to testimonial ${i + 1}`}
                                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
                                    >
                                        <span
                                            className={`h-2 rounded-full transition-all duration-300 ${i === currentIndex
                                                ? "w-6 bg-indigo-400"
                                                : "w-2 bg-white/25 hover:bg-white/50"
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={nextSlide}
                                aria-label="Next testimonial"
                                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#0b0a1c] border border-white/15 hover:bg-white/10 transition-colors"
                            >
                                <ChevronRight className="w-5 h-5 text-slate-200" aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
