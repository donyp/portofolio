import { useEffect, useState, memo, useMemo } from "react"
import { FolderKanban, Award, Briefcase } from "lucide-react"
import AOS from 'aos'
import 'aos/dist/aos.css'
import { supabase } from "../supabase"
import Timeline from "../components/Timeline"

const Header = memo(() => (
  <div className="text-center lg:mb-8 mb-4 px-[5%]">
    <h2 className="text-4xl md:text-5xl font-bold text-white">
      About Me
    </h2>
    <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
      Background, visual design focus, and work history.
    </p>
  </div>
));

const ProfileImage = memo(({ src }) => (
  <div className="flex justify-center lg:justify-end items-center sm:p-8 p-0 py-2">
    <div className="relative">
      <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl overflow-hidden border border-white/15 bg-[#0b0a1c]">
        <img
          src={src || "/Photo.jpg"}
          alt="Doni Sugiharto portrait"
          width={320}
          height={320}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    </div>
  </div>
));

const StatCard = memo(({ icon: Icon, value, label, description }) => (
  <div className="bg-[#0b0a1c] rounded-xl p-6 border border-white/15 flex flex-col justify-between">
    <div className="flex items-center justify-between mb-4">
      <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-indigo-500/15 border border-indigo-400/20">
        <Icon className="w-6 h-6 text-indigo-300" aria-hidden="true" />
      </div>
      <span className="text-4xl font-bold text-white">
        {value}
      </span>
    </div>

    <div>
      <p className="text-sm font-semibold text-slate-100 mb-1">
        {label}
      </p>
      <p className="text-xs text-slate-300">
        {description}
      </p>
    </div>
  </div>
));

const AboutPage = () => {
  const [aboutImage, setAboutImage] = useState("");
  const [totalProjects, setTotalProjects] = useState(0);
  const [totalCertificates, setTotalCertificates] = useState(0);
  const [totalExperiences, setTotalExperiences] = useState(0);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    AOS.init({ once: true });

    const fetchData = async () => {
      try {
        let storedProjects = [];
        let storedCertificates = [];
        try {
          storedProjects = JSON.parse(localStorage.getItem("projects") || "[]");
          storedCertificates = JSON.parse(localStorage.getItem("certificates") || "[]");
        } catch {
          storedProjects = [];
          storedCertificates = [];
        }

        if (Array.isArray(storedProjects) && storedProjects.length > 0) setTotalProjects(storedProjects.length);
        if (Array.isArray(storedCertificates) && storedCertificates.length > 0) setTotalCertificates(storedCertificates.length);

        const [projectsCount, certificatesCount, experiencesCount, settingsData] = await Promise.all([
          supabase.from("projects").select("*", { count: 'exact', head: true }),
          supabase.from("certificates").select("*", { count: 'exact', head: true }),
          supabase.from("experiences").select("*", { count: 'exact', head: true }),
          supabase.from("site_settings").select("about_image").single()
        ]);

        if (projectsCount.error && certificatesCount.error) {
          throw projectsCount.error;
        }

        if (projectsCount.count !== null) setTotalProjects(projectsCount.count);
        if (certificatesCount.count !== null) setTotalCertificates(certificatesCount.count);
        if (experiencesCount.count !== null) setTotalExperiences(experiencesCount.count);
        if (settingsData.data?.about_image) setAboutImage(settingsData.data.about_image);
        setFetchError("");
      } catch (err) {
        console.error("Data Fetch Error:", err);
        setFetchError("Sebagian data statistik gagal dimuat.");
      }
    };

    fetchData();
  }, []);

  const statsData = useMemo(() => [
    {
      icon: FolderKanban,
      value: totalProjects,
      label: "Total Projects",
      description: "Published works in portfolio.",
    },
    {
      icon: Award,
      value: totalCertificates,
      label: "Certificates",
      description: "Verified credentials and courses.",
    },
    {
      icon: Briefcase,
      value: totalExperiences,
      label: "Milestones",
      description: "Recorded career entries.",
    },
  ], [totalProjects, totalCertificates, totalExperiences]);

  return (
    <section
      className="h-auto pb-[10%] text-white overflow-hidden px-[5%] sm:px-[5%] lg:px-[10%] pt-24 md:pt-12"
      id="About"
    >
      <Header />

      <div className="w-full mx-auto pt-8 sm:pt-12 relative">
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
              <span className="text-indigo-400">
                Get to Know
              </span>
              <span className="block mt-2 text-white">
                Doni Sugiharto
              </span>
            </h2>

            <p className="text-base sm:text-lg lg:text-xl text-slate-300 leading-relaxed text-left">
              Dengan pengalaman di bidang desain grafis dan sosial media, saya fokus menciptakan visual yang tidak hanya menarik secara estetika, tetapi juga mampu menyampaikan pesan brand dengan jelas. Setiap proyek yang saya kerjakan dimulai dari riset mendalam tentang audiens dan tujuan bisnis.
            </p>

            {/* Quote Section */}
            <div className="relative bg-[#0b0a1c] border border-white/15 rounded-xl p-4 my-6">
              <blockquote className="text-slate-200 text-center lg:text-left italic font-medium text-sm">
                &ldquo;Good design is not just about aesthetics, it&apos;s about solving problems with creativity.&rdquo;
              </blockquote>
            </div>

            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 w-full">
              <a
                href="#Portofolio"
                className="w-full lg:w-auto min-h-[44px] px-6 py-2.5 rounded-lg border border-indigo-400/50 text-indigo-300 font-medium transition-colors duration-200 inline-flex items-center justify-center gap-2 hover:bg-indigo-500/15 hover:text-white"
              >
                <FolderKanban className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" /> View Projects
              </a>
            </div>
          </div>

          <ProfileImage src={aboutImage} />
        </div>

        {fetchError && (
          <p className="mt-6 text-sm text-amber-300 text-center" role="status">
            {fetchError}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {statsData.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </div>

      {/* Timeline Section */}
      <Timeline />
    </section>
  );
};

export default memo(AboutPage);
