import { useState, useEffect } from 'react';
import toast from "react-hot-toast";
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Eye, Star } from 'lucide-react';
import { supabase } from '../supabase';

const CardProject = ({ Img, Title, Description, id, likes = 0, views = 0, video_url = null, average_rating = 0 }) => {
  const [likeCount, setLikeCount] = useState(likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [Img]);

  useEffect(() => {
    setLikeCount(likes);
    const likedProjects = JSON.parse(localStorage.getItem('likedProjects') || '[]');
    if (likedProjects.includes(id)) {
      setIsLiked(true);
    }
  }, [id, likes]);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLiked) return;

    try {
      const newLikes = likeCount + 1;
      setLikeCount(newLikes);
      setIsLiked(true);

      const likedProjects = JSON.parse(localStorage.getItem('likedProjects') || '[]');
      localStorage.setItem('likedProjects', JSON.stringify([...likedProjects, id]));

      const cachedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
      const updatedProjects = cachedProjects.map(p =>
        p.id === id ? { ...p, likes: newLikes } : p
      );
      localStorage.setItem('projects', JSON.stringify(updatedProjects));

      const { error } = await supabase.rpc('increment_project_likes', { p_id: String(id) });
      if (error) console.error("Supabase update error:", error);
    } catch (err) {
      console.error("Error updating likes:", err);
    }
  };

  const handleDetails = (e) => {
    if (!id) {
      e.preventDefault();
      toast("Detail proyek tidak tersedia");
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num;
  };

  return (
    <div className="group relative w-full" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <div className="relative overflow-hidden rounded-xl bg-[#0b0a1c] border border-white/15 hover:border-indigo-400/50 transition-colors duration-200">
        <div className="relative p-5 z-10">
          {/* Image / Video */}
          <div className="relative overflow-hidden rounded-lg aspect-video bg-white/5">
            {video_url && isHovered ? (
              <video
                src={video_url}
                width={640}
                height={360}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : Img && !imgError ? (
              <img
                src={Img}
                alt={Title || "Project preview"}
                width={640}
                height={360}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-white/5 flex items-center justify-center text-slate-300 text-xs">
                No preview available
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="mt-4 space-y-3">
            <h3 className="text-xl font-semibold text-white">
              {Title}
            </h3>

            <p className="text-slate-300 text-sm leading-relaxed line-clamp-2">
              {Description}
            </p>

            {/* Footer: Metrics | Details */}
            <div className="pt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-slate-300">
                {average_rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" aria-hidden="true" />
                    <span className="text-xs font-medium">{average_rating}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4 text-indigo-300" aria-hidden="true" />
                  <span className="text-xs font-medium">{formatNumber(views)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLike}
                  disabled={isLiked}
                  aria-label={isLiked ? "Project liked" : "Like project"}
                  className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1 rounded-lg transition-colors ${isLiked ? 'text-pink-400' : 'text-slate-300 hover:text-pink-400'}`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span className="text-xs font-medium">{formatNumber(likeCount)}</span>
                </button>
              </div>

              {id ? (
                <Link
                  to={`/project/${id}`}
                  onClick={handleDetails}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-white/5 hover:bg-indigo-600 text-white transition-colors duration-200 border border-white/15 shrink-0"
                >
                  <span className="text-sm font-medium">Details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="text-slate-300 text-sm">Details Not Available</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardProject;
