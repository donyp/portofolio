import { useState, useEffect, useCallback, useMemo, memo } from "react"
import { Github, Linkedin, Mail, FolderOpen, Instagram } from "lucide-react"
import { DotLottieReact } from '@lottiefiles/dotlottie-react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { supabase } from "../supabase"

const TechStack = memo(({ tech }) => {
  if (!tech) return null;
  return (
    <span className="px-3.5 py-1.5 hidden sm:inline-block rounded-lg bg-white/5 border border-white/15 text-sm text-slate-200">
      {tech}
    </span>
  );
});

const CTAButton = memo(({ href, text, icon: Icon, primary = false }) => (
  <a
    href={href}
    className={`inline-flex items-center justify-center gap-2 min-w-[150px] min-h-[44px] px-6 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
      primary
        ? "bg-indigo-600 text-white hover:bg-indigo-500"
        : "bg-[#0b0a1c] text-slate-100 border border-white/20 hover:border-indigo-400/60 hover:bg-white/5"
    }`}
  >
    <span>{text}</span>
    <Icon className="w-4 h-4" aria-hidden="true" />
  </a>
));

const SocialLink = memo(({ icon: Icon, link, label }) => (
  <a
    href={link}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#0b0a1c] border border-white/15 text-slate-300 hover:text-white hover:border-indigo-400/60 transition-colors duration-200"
  >
    <Icon className="w-5 h-5" aria-hidden="true" />
  </a>
));

// Constants
const TYPING_SPEED = 100;
const ERASING_SPEED = 50;
const PAUSE_DURATION = 2000;
const SOCIAL_LINKS = [
  { icon: Linkedin, key: "linkedin_url", label: "LinkedIn" },
  { icon: Instagram, key: "instagram_url", label: "Instagram" },
  { icon: Github, key: "github_url", label: "GitHub" }
];

const Home = () => {
  const [text, setText] = useState("")
  const [isTyping, setIsTyping] = useState(true)
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  const [profile, setProfile] = useState({
    full_name: "Doni Sugiharto",
    role: "",
    typing_words: "",
    github_url: "",
    linkedin_url: "",
    instagram_url: ""
  });
  const [techStack, setTechStack] = useState([]);

  const words = useMemo(() => {
    const raw = (profile.typing_words || "").trim();
    return raw.split(",").map(w => w.trim()).filter(Boolean);
  }, [profile.typing_words]);

  useEffect(() => {
    const initAOS = () => {
      AOS.init({
        once: true,
        offset: 10,
      });
    };

    initAOS();
    window.addEventListener('resize', initAOS);
    return () => window.removeEventListener('resize', initAOS);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, techRes] = await Promise.all([
          supabase.from("site_settings").select("*").single(),
          supabase.from("tech_stacks").select("*").order("id", { ascending: true })
        ]);
        if (settingsRes.data) {
          const profileData = { ...settingsRes.data };
          if (profileData.linkedin_url && profileData.linkedin_url.includes("doni-sugiharto-601874294")) {
            profileData.linkedin_url = "https://www.linkedin.com/in/donisugiharto11/";
          }
          setProfile(profileData);
        }
        if (techRes.data) setTechStack(techRes.data);
      } catch (err) {
        console.error("Error fetching home data:", err);
      }
    };
    fetchData();
    setIsLoaded(true);
    return () => setIsLoaded(false);
  }, []);

  const handleTyping = useCallback(() => {
    if (words.length === 0) return;
    const safeWordIndex = wordIndex % words.length;
    const currentWord = words[safeWordIndex] || "";
    if (isTyping) {
      if (charIndex < currentWord.length) {
        setText(prev => prev + currentWord[charIndex]);
        setCharIndex(prev => prev + 1);
      } else {
        setIsTyping(false);
      }
    } else {
      if (charIndex > 0) {
        setText(prev => prev.slice(0, -1));
        setCharIndex(prev => prev - 1);
      } else {
        setWordIndex(prev => (prev + 1) % words.length);
        setIsTyping(true);
      }
    }
  }, [charIndex, isTyping, wordIndex, words]);

  useEffect(() => {
    if (words.length === 0) return;
    const safeWordIndex = wordIndex % words.length;
    const currentWord = words[safeWordIndex] || "";
    const delay = isTyping && charIndex >= currentWord.length
      ? PAUSE_DURATION
      : isTyping
        ? TYPING_SPEED
        : ERASING_SPEED;
    const timeout = setTimeout(handleTyping, delay);
    return () => clearTimeout(timeout);
  }, [handleTyping, isTyping, charIndex, wordIndex, words]);

  const lottieOptions = {
    src: "https://lottie.host/7905c06a-3510-410a-9d66-5c0245084931/xU663hNoJ0.lottie",
    loop: true,
    autoplay: true,
    style: { width: "100%", height: "100%" },
    className: "w-full h-full scale-[145%]"
  };

  return (
    <section className="min-h-screen bg-[#030014] overflow-hidden px-[5%] sm:px-[5%] lg:px-[10%]" id="Home">
      <div className={`relative z-10 transition-opacity duration-700 ${isLoaded ? "opacity-100" : "opacity-0"}`}>
        <div className="container mx-auto min-h-screen">
          <div className="flex flex-col items-center justify-center min-h-screen relative pt-16 sm:pt-20 md:pt-24">
            {/* Background Lottie Animation */}
            <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none" aria-hidden="true">
              <div className="w-full max-w-3xl aspect-square">
                <DotLottieReact {...lottieOptions} />
              </div>
            </div>

            {/* Centered Content */}
            <div className="w-full max-w-3xl space-y-6 text-center z-10">
              <div className="space-y-4 sm:space-y-5 flex flex-col items-center">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white">
                  {profile.full_name || "Doni Sugiharto"}
                </h1>

                {/* Typing Effect */}
                {words.length > 0 && (
                  <div className="h-8 flex items-center justify-center">
                    <span className="text-xl md:text-2xl text-indigo-300 font-light">
                      {text}
                    </span>
                    <span className="w-[2px] h-6 bg-indigo-400 ml-1 animate-pulse" aria-hidden="true"></span>
                  </div>
                )}

                {/* Description */}
                <p className="text-base md:text-lg text-slate-300 max-w-xl leading-relaxed font-normal">
                  {profile.role && profile.role !== "Visual Storyteller"
                    ? `Specializing in ${profile.role.toLowerCase()} and brand identity.`
                    : "Graphic designer and visual storyteller focused on clear brand identity and social media content."}
                </p>

                {/* Tech Stack */}
                {techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 justify-center">
                    {techStack.map((tech, index) => {
                      const label = tech.name || tech.language || tech.title;
                      return label ? <TechStack key={tech.id || index} tech={label} /> : null;
                    })}
                  </div>
                )}

                {/* CTA Buttons */}
                <div className="flex flex-row gap-3 w-full justify-center pt-4">
                  <CTAButton href="#Portofolio" text="Projects" icon={FolderOpen} primary />
                  <CTAButton href="#Contact" text="Contact" icon={Mail} />
                </div>

                {/* Social Links */}
                <div className="hidden sm:flex gap-3 justify-center pt-2">
                  {SOCIAL_LINKS.map((social) => (
                    profile[social.key] ? (
                      <SocialLink key={social.key} icon={social.icon} link={profile[social.key]} label={social.label} />
                    ) : null
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Home);
