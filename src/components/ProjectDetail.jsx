import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Code2, Star, Share2,
  ChevronRight, Layout, Globe, Package, Cpu, Code, Heart, Stars, Eye
} from "lucide-react";
import { supabase } from "../supabase";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const TECH_ICONS = {
  React: Globe,
  Tailwind: Layout,
  Express: Cpu,
  Python: Code,
  Javascript: Code,
  HTML: Code,
  CSS: Code,
  default: Package,
};

const TechBadge = ({ tech }) => {
  const Icon = TECH_ICONS[tech] || TECH_ICONS["default"];

  return (
    <div className="group relative overflow-hidden px-3 py-2 md:px-4 md:py-2.5 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-xl border border-blue-500/10 hover:border-blue-500/30 transition-all duration-300 cursor-default">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-500" />
      <div className="relative flex items-center gap-1.5 md:gap-2">
        <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-400 group-hover:text-blue-300 transition-colors" />
        <span className="text-xs md:text-sm font-medium text-blue-300/90 group-hover:text-blue-200 transition-colors">
          {tech}
        </span>
      </div>
    </div>
  );
};

const ProjectStats = ({ project }) => {
  const techStack = project?.TechStack || [];

  return (
    <div className="p-3 md:p-4 bg-[#0a0a1a] rounded-xl overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20 opacity-50 blur-2xl z-0" />

      <div className="relative z-10 flex items-center space-x-2 md:space-x-3 bg-white/5 p-2 md:p-3 rounded-lg border border-blue-500/20 transition-all duration-300 hover:scale-105 hover:border-blue-500/50 hover:shadow-lg">
        <div className="bg-blue-500/20 p-1.5 md:p-2 rounded-full">
          <Code2 className="text-blue-300 w-4 h-4 md:w-6 md:h-6" strokeWidth={1.5} />
        </div>
        <div className="flex-grow">
          <div className="text-sm md:text-base font-semibold text-blue-200">
            {techStack.length > 0 ? techStack.join(", ") : "-"}
          </div>
          <div className="text-[10px] md:text-xs text-gray-400">Software</div>
        </div>
      </div>
    </div>
  );
};

import toast from "react-hot-toast";

const safeJsonParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [views, setViews] = useState(0);
  const [prevProject, setPrevProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    if (!project?.Title) return;
    const previousTitle = document.title;
    document.title = `${project.Title} | Doni Sugiharto`;
    return () => {
      document.title = previousTitle;
    };
  }, [project?.Title]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setImgError(false);
    setIsLoading(true);
    setNotFound(false);
    const fetchProjectData = async () => {
      try {
        // Try to get from localStorage first
        const storedProjects = safeJsonParse(localStorage.getItem("projects"), []);
        const currentIndex = storedProjects.findIndex((p) => String(p.id) === id);
        let selectedProject = storedProjects[currentIndex];

        // FALLBACK: Fetch from Supabase if not found in local cache
        if (!selectedProject) {
          const { data } = await supabase.from("projects").select("*").eq("id", id).single();
          if (data) selectedProject = data;
        }

        if (!selectedProject) {
          setNotFound(true);
          return;
        }

        const enhancedProject = {
          ...selectedProject,
          Features: selectedProject.Features || [],
          TechStack: selectedProject.TechStack || [],
          Github: selectedProject.Github || '',
        };
        setProject(enhancedProject);
        // Reset states
        setUserRating(0);
        setIsLiked(false);
        setLikes(enhancedProject.likes || 0);
        setAvgRating(enhancedProject.average_rating || 0);
        setTotalRatings(enhancedProject.total_ratings || 0);

        const likedProjects = safeJsonParse(localStorage.getItem('likedProjects'), []);
        if (likedProjects.includes(enhancedProject.id)) {
          setIsLiked(true);
        }

        // Check if user already rated
        const ratedProjects = safeJsonParse(localStorage.getItem('ratedProjects'), {});
        if (ratedProjects[enhancedProject.id]) {
          setUserRating(ratedProjects[enhancedProject.id]);
        }

        // Next / Prev navigation logic
        if (storedProjects.length > 0) {
          setPrevProject(currentIndex > 0 ? storedProjects[currentIndex - 1] : null);
          setNextProject(currentIndex < storedProjects.length - 1 ? storedProjects[currentIndex + 1] : null);
        }

        // Views logic
        const handleView = async () => {
          const viewedProjects = safeJsonParse(localStorage.getItem('viewedProjects'), []);
          let currentViews = enhancedProject.views || 0;

          if (!viewedProjects.includes(enhancedProject.id)) {
            currentViews += 1;
            localStorage.setItem('viewedProjects', JSON.stringify([...viewedProjects, enhancedProject.id]));

            // Update cache safely
            const cachedProjects = safeJsonParse(localStorage.getItem('projects'), []);
            if (cachedProjects.length > 0) {
              const updatedProjects = cachedProjects.map(p =>
                p.id === enhancedProject.id ? { ...p, views: currentViews } : p
              );
              localStorage.setItem('projects', JSON.stringify(updatedProjects));
            }

            await supabase.rpc('increment_project_views', { p_id: String(enhancedProject.id) });
          }
          setViews(currentViews);
        };
        handleView();
      } catch (err) {
        console.error("Error loading project:", err);
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [id]);

  const handleRating = async (rating) => {
    if (userRating > 0) {
      toast("Terimakasih! Kakak sudah memberikan rating sebelumnya.");
      return;
    }

    try {
      const newTotalRatings = totalRatings + 1;
      const newAvgRating = ((avgRating * totalRatings) + rating) / newTotalRatings;

      setAvgRating(newAvgRating.toFixed(1));
      setTotalRatings(newTotalRatings);
      setUserRating(rating);

      const ratedProjects = safeJsonParse(localStorage.getItem('ratedProjects'), {});
      ratedProjects[project.id] = rating;
      localStorage.setItem('ratedProjects', JSON.stringify(ratedProjects));

      // Update Supabase via secure RPC
      const { error } = await supabase.rpc('add_project_rating', {
        p_id: String(project.id),
        p_rating: rating
      });

      if (error) throw error;

      toast.success("Rating anda sangat berarti untuk saya!");
    } catch (err) {
      console.error("Error updating rating:", err);
    }
  };

  const handleLike = async () => {
    if (isLiked || !project) return;
    try {
      const newLikes = likes + 1;
      setLikes(newLikes);
      setIsLiked(true);

      const likedProjects = JSON.parse(localStorage.getItem('likedProjects') || '[]');
      localStorage.setItem('likedProjects', JSON.stringify([...likedProjects, project.id]));

      // Update projects array in localStorage to prevent flashing old data
      const cachedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
      const updatedProjects = cachedProjects.map(p =>
        p.id === project.id ? { ...p, likes: newLikes } : p
      );
      localStorage.setItem('projects', JSON.stringify(updatedProjects));

      const { error } = await supabase.rpc('increment_project_likes', { p_id: String(project.id) });
      if (error) console.error("Supabase update error:", error);
    } catch (err) {
      console.error("Error updating likes:", err);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#030014] flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 md:w-20 md:h-20 mx-auto border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <h2 className="text-xl md:text-2xl font-bold text-white">Loading Project...</h2>
        </div>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <main className="min-h-screen bg-[#030014] flex items-center justify-center px-4">
        <div className="text-center space-y-5 max-w-md">
          <h1 className="text-2xl md:text-3xl font-bold text-white">Proyek Tidak Ditemukan</h1>
          <p className="text-slate-300 text-sm md:text-base">
            Data proyek tidak tersedia atau gagal dimuat.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Beranda
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030014] px-[2%] sm:px-0 relative overflow-hidden">
      <div className="relative" key={id}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-8 md:py-16">
          <div className="flex items-center space-x-2 md:space-x-4 mb-8 md:mb-12">
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setTimeout(() => window.scrollTo(0, 0), 100);
              }}
              className="group inline-flex items-center space-x-2 min-h-[44px] px-4 md:px-5 py-2 bg-[#0b0a1c] rounded-lg text-white hover:bg-white/10 transition-colors border border-white/15 text-sm md:text-base"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-1 md:space-x-2 text-sm md:text-base text-slate-300">
              <span>Projects</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
              <span className="text-white truncate">{project.Title}</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 md:gap-16">
            <div className="space-y-6 md:space-y-10 animate-slideInLeft">
              <div className="space-y-4 md:space-y-6">
                <h1 className="text-3xl md:text-6xl font-bold bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight">
                  {project.Title}
                </h1>
                <div className="relative h-1 w-16 md:w-24">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-sm" />
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <p className="text-base md:text-lg text-gray-300/90 leading-relaxed">
                  {project.Description}
                </p>
              </div>

              <ProjectStats project={project} />

              <div className="flex flex-wrap gap-3 md:gap-4">
                {/* Action buttons */}
                <button
                  onClick={handleLike}
                  disabled={isLiked}
                  className={`group relative inline-flex items-center space-x-1.5 md:space-x-2 px-4 md:px-8 py-2.5 md:py-4 rounded-xl transition-all duration-300 border backdrop-blur-xl overflow-hidden text-sm md:text-base ${isLiked
                    ? 'bg-pink-500/10 border-pink-500/40 text-pink-400 cursor-default'
                    : 'bg-white/5 border-white/10 hover:bg-pink-500/10 hover:border-pink-500/40 text-gray-300 hover:text-pink-400'}`}
                >
                  <div className="absolute inset-0 translate-y-[100%] bg-pink-500/10 transition-transform duration-300 group-hover:translate-y-[0%]" />
                  <Heart className={`relative w-4 h-4 md:w-5 md:h-5 transition-all duration-300 ${isLiked ? 'fill-pink-400' : 'group-hover:block'}`} />
                  <span className="relative font-medium">{formatNumber(likes)} {likes === 1 ? 'Like' : 'Likes'}</span>
                </button>

                {/* View Counter Badge */}
                <div className="group relative inline-flex items-center space-x-1.5 md:space-x-2 px-4 md:px-8 py-2.5 md:py-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xl text-gray-300 text-sm md:text-base">
                  <Eye className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                  <span className="font-medium">{formatNumber(views)} {views === 1 ? 'View' : 'Views'}</span>
                </div>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={async () => {
                    const shareUrl = window.location.href;
                    try {
                      if (navigator.share) {
                        await navigator.share({ title: project.Title, url: shareUrl });
                      } else {
                        await navigator.clipboard.writeText(shareUrl);
                        toast.success("Link proyek disalin!");
                      }
                    } catch {
                      // User cancelled native share
                    }
                  }}
                  aria-label="Share project"
                  className="group relative inline-flex items-center space-x-1.5 md:space-x-2 px-4 md:px-8 py-2.5 md:py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-indigo-500/10 hover:border-indigo-500/40 backdrop-blur-xl text-gray-300 hover:text-indigo-300 transition-all duration-300 text-sm md:text-base"
                >
                  <Share2 className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="font-medium">Share</span>
                </button>
              </div>

              {/* Rating System */}
              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  Rate this Project
                </h3>
                <div className="flex items-center gap-4">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className={`transition-all duration-300 transform hover:scale-125 ${userRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-500 hover:text-yellow-400'}`}
                      >
                        <Star className={`w-6 h-6 ${userRating >= star ? 'fill-yellow-400' : ''}`} />
                      </button>
                    ))}
                  </div>
                  <div className="text-sm text-gray-400">
                    {avgRating} ({formatNumber(totalRatings)} ratings)
                  </div>
                </div>
              </div>

              {/* Case Study Sections */}
              {(project.challenge || project.solution || project.result) && (
                <div className="space-y-4 md:space-y-6 mt-8">
                  <h3 className="text-xl md:text-2xl font-bold text-white/90 flex items-center gap-2">
                    <Stars className="w-5 h-5 text-yellow-400" />
                    Case Study
                  </h3>

                  {project.challenge && (
                    <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6">
                      <h4 className="text-lg font-semibold text-blue-300 mb-2">The Challenge</h4>
                      <p className="text-gray-300/90 leading-relaxed text-sm md:text-base">{project.challenge}</p>
                    </div>
                  )}

                  {project.solution && (
                    <div className="bg-purple-500/5 border border-purple-500/20 rounded-2xl p-6">
                      <h4 className="text-lg font-semibold text-purple-300 mb-2">The Solution</h4>
                      <p className="text-gray-300/90 leading-relaxed text-sm md:text-base">{project.solution}</p>
                    </div>
                  )}

                  {project.result && (
                    <div className="bg-pink-500/5 border border-pink-500/20 rounded-2xl p-6">
                      <h4 className="text-lg font-semibold text-pink-300 mb-2">The Result</h4>
                      <p className="text-gray-300/90 leading-relaxed text-sm md:text-base">{project.result}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 md:space-y-6 pt-6">
                <h3 className="text-lg md:text-xl font-semibold text-white/90 mt-[3rem] md:mt-0 flex items-center gap-2 md:gap-3">
                  <Code2 className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                  Technologies Used
                </h3>
                {project.TechStack.length > 0 ? (
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {project.TechStack.map((tech, index) => (
                      <TechBadge key={index} tech={tech} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm md:text-base text-gray-400 opacity-50">No technologies added.</p>
                )}
              </div>
            </div>

            <div className="space-y-6 md:space-y-10 animate-slideInRight">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl group">

                <div className="absolute inset-0 bg-gradient-to-t from-[#030014] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                {project.lottie_url ? (
                  <div className="w-full aspect-video bg-black/20 flex items-center justify-center">
                    <DotLottieReact
                      src={project.lottie_url}
                      loop
                      autoplay
                    />
                  </div>
                ) : project.video_url ? (
                  <video
                    src={project.video_url}
                    width={800}
                    height={450}
                    controls
                    className="w-full object-cover"
                  />
                ) : project.Img && !imgError ? (
                  <img
                    src={project.Img}
                    alt={project.Title}
                    width={800}
                    height={450}
                    fetchPriority="high"
                    className="w-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-full aspect-video bg-white/5 flex items-center justify-center text-slate-300 text-sm">
                    Preview image unavailable
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Next/Prev Navigation */}
          <div className="flex justify-between items-center mt-16 pt-8 border-t border-white/10">
            <div className="flex-1 w-1/2 pr-4">
              {prevProject && (
                <button
                  type="button"
                  onClick={() => navigate(`/project/${prevProject.id}`)}
                  className="group flex flex-col items-start gap-1 text-left w-full min-h-[44px] rounded-lg p-2 hover:bg-white/5 transition-colors"
                >
                  <span className="text-slate-300 text-xs md:text-sm flex items-center gap-1 group-hover:text-indigo-300 transition-colors">
                    <ArrowLeft className="w-3 h-3 md:w-4 md:h-4" aria-hidden="true" /> Previous
                  </span>
                  <span className="text-white font-medium group-hover:text-indigo-200 transition-colors truncate w-full text-sm md:text-base">
                    {prevProject.Title}
                  </span>
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-10 bg-white/10 mx-2"></div>

            <div className="flex-1 w-1/2 pl-4 flex justify-end">
              {nextProject && (
                <button
                  type="button"
                  onClick={() => navigate(`/project/${nextProject.id}`)}
                  className="group flex flex-col items-end gap-1 text-right w-full min-h-[44px] rounded-lg p-2 hover:bg-white/5 transition-colors"
                >
                  <span className="text-slate-300 text-xs md:text-sm flex items-center gap-1 group-hover:text-indigo-300 transition-colors">
                    Next <ChevronRight className="w-3 h-3 md:w-4 md:h-4" aria-hidden="true" />
                  </span>
                  <span className="text-white font-medium group-hover:text-indigo-200 transition-colors truncate w-full text-sm md:text-base">
                    {nextProject.Title}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

    </main>
  );
};

export default ProjectDetails;
