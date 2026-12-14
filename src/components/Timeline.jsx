import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { Briefcase } from "lucide-react";

const Timeline = () => {
    const [experiences, setExperiences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    useEffect(() => {
        fetchExperiences();
    }, []);

    const fetchExperiences = async () => {
        const { data, error } = await supabase
            .from("experiences")
            .select("*")
            .order("sort_order", { ascending: true });

        if (error) {
            console.error("Error fetching experiences:", error);
            setFetchError("Gagal memuat riwayat pengalaman.");
        } else {
            setExperiences(data || []);
        }
        setLoading(false);
    };

    if (loading) {
        return (
            <section className="py-16 relative" id="Timeline">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-block w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-300">Loading experiences...</p>
                </div>
            </section>
        );
    }

    if (fetchError) {
        return (
            <section className="py-16 relative" id="Timeline">
                <p className="text-center text-amber-300 text-sm" role="status">{fetchError}</p>
            </section>
        );
    }

    if (experiences.length === 0) return null;

    return (
        <section className="py-16 relative" id="Timeline">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                        Experience
                    </h2>
                    <p className="text-slate-300">Perjalanan karir dan pengalaman profesional.</p>
                </div>

                {/* Timeline */}
                <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-indigo-500/40"></div>

                    {experiences.map((exp, index) => {
                        const isLeft = index % 2 === 0;
                        return (
                            <div
                                key={exp.id}
                                className={`relative flex items-start mb-4 ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
                            >
                                {/* Dot */}
                                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-indigo-500 border-4 border-[#030014] z-10 mt-1.5"></div>

                                {/* Content */}
                                <div className={`ml-12 md:ml-0 md:w-[calc(50%-2rem)] ${isLeft ? "md:pr-8 md:text-right" : "md:pl-8 md:text-left"}`}>
                                    <div className="bg-[#0b0a1c] border border-white/15 rounded-xl p-6 hover:border-indigo-400/40 transition-colors duration-200">
                                        {/* Year badge */}
                                        <span className="inline-block px-3 py-1 rounded-md bg-indigo-500/20 text-indigo-200 text-xs font-semibold mb-3">
                                            {exp.year}
                                        </span>

                                        <h3 className="text-lg font-bold text-white mb-1">
                                            {exp.title}
                                        </h3>

                                        {exp.company && (
                                            <div className={`flex items-center gap-2 text-slate-300 text-sm mb-3 ${isLeft ? "md:justify-end" : ""}`}>
                                                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                                                {exp.company}
                                            </div>
                                        )}

                                        {exp.description && (
                                            <p className="text-slate-300 text-sm leading-relaxed">
                                                {exp.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Timeline;
