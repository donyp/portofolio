import { useEffect, useState, useCallback } from "react";

import { supabase } from "../supabase";

import PropTypes from "prop-types";
import SwipeableViews from "react-swipeable-views";
import { useTheme } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import CardProject from "../components/CardProject";
import TechStackIcon from "../components/TechStackIcon";
import AOS from "aos";
import "aos/dist/aos.css";
import Certificate from "../components/Certificate";
import { Code, Award, Boxes, Search } from "lucide-react";


const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    type="button"
    onClick={onClick}
    className="
      min-h-[44px] px-4 py-2
      text-slate-200 
      hover:text-white 
      text-sm 
      font-medium 
      transition-colors 
      duration-200
      inline-flex 
      items-center 
      gap-2
      bg-[#0b0a1c]
      hover:bg-white/10
      rounded-lg
      border 
      border-white/15
      hover:border-indigo-400/50
      group
      relative
      overflow-hidden
    "
  >
    <span className="relative z-10 flex items-center gap-2">
      {isShowingMore ? "See Less" : "See More"}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`
          transition-transform 
          duration-300 
          ${isShowingMore ? "group-hover:-translate-y-0.5" : "group-hover:translate-y-0.5"}
        `}
      >
        <polyline points={isShowingMore ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
      </svg>
    </span>
    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-purple-500/50 transition-all duration-300 group-hover:w-full"></span>
  </button>
);


function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: { xs: 1, sm: 3 } }}>
          <Typography component="div">{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `full-width-tab-${index}`,
    "aria-controls": `full-width-tabpanel-${index}`,
  };
}

export default function FullWidthTabs() {
  const theme = useTheme();
  const [value, setValue] = useState(0);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [techStacks, setTechStacks] = useState([]);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(() => !localStorage.getItem('projects'));
  const [fetchError, setFetchError] = useState("");
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const initialItems = isMobile ? 2 : 4;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    AOS.init({
      once: false,
      duration: 1000,
      easing: 'ease-out-cubic',
      offset: 100, // Trigger slightly before the element is fully in view
      delay: 50,
    });
  }, []);


  const fetchData = useCallback(async () => {
    try {
      // Mengambil data dari Supabase secara paralel
      const [projectsResponse, certificatesResponse, techStacksResponse] = await Promise.all([
        supabase.from("projects").select("*").order('id', { ascending: false }),
        supabase.from("certificates").select("*").order('id', { ascending: false }),
        supabase.from("tech_stacks").select("*").order('id', { ascending: true })
      ]);

      // Error handling untuk setiap request
      if (projectsResponse.error) throw projectsResponse.error;
      if (certificatesResponse.error) throw certificatesResponse.error;
      if (techStacksResponse.error) throw techStacksResponse.error;

      // Supabase mengembalikan data dalam properti 'data'
      const projectData = projectsResponse.data || [];
      const certificateData = certificatesResponse.data || [];
      const techStackData = techStacksResponse.data || [];

      setProjects(projectData);
      setCertificates(certificateData);
      setTechStacks(techStackData);

      // Store in localStorage
      localStorage.setItem("projects", JSON.stringify(projectData));
      localStorage.setItem("certificates", JSON.stringify(certificateData));
      localStorage.setItem("techStacks", JSON.stringify(techStackData));
      setFetchError("");
    } catch (error) {
      console.error("Error fetching data from Supabase:", error.message);
      setFetchError("Gagal memuat data portofolio. Silakan coba muat ulang.");
    } finally {
      setIsLoading(false);
    }
  }, []);



  useEffect(() => {
    const safeParse = (raw) => {
      try {
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    // Coba ambil dari localStorage dulu untuk load lebih cepat
    const cachedProjects = safeParse(localStorage.getItem('projects'));
    const cachedCertificates = safeParse(localStorage.getItem('certificates'));
    const cachedTechStacks = safeParse(localStorage.getItem('techStacks'));

    if (Array.isArray(cachedProjects)) setProjects(cachedProjects);
    if (Array.isArray(cachedCertificates)) setCertificates(cachedCertificates);
    if (Array.isArray(cachedTechStacks)) setTechStacks(cachedTechStacks);

    fetchData(); // Tetap panggil fetchData untuk sinkronisasi data terbaru
  }, [fetchData]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const toggleShowMore = useCallback((type) => {
    if (type === 'projects') {
      setShowAllProjects(prev => !prev);
    } else {
      setShowAllCertificates(prev => !prev);
    }
  }, []);

  const filteredProjects = projects.filter(project => {
    const matchesCategory = activeCategory === "All" || project.category === activeCategory;
    const query = searchQuery.toLowerCase();
    const title = (project.Title || "").toLowerCase();
    const description = (project.Description || "").toLowerCase();
    const matchesSearch = title.includes(query) || description.includes(query);
    return matchesCategory && matchesSearch;
  });

  const displayedProjects = showAllProjects ? filteredProjects : filteredProjects.slice(0, initialItems);
  const displayedCertificates = showAllCertificates ? certificates : certificates.slice(0, initialItems);

  // Extract unique categories
  const categories = ["All", ...new Set(projects.map(p => p.category).filter(Boolean))];

  // Sisa dari komponen (return statement) tidak ada perubahan
  return (
    <div className="md:px-[10%] px-[5%] w-full sm:mt-0 mt-[3rem] bg-[#030014] overflow-hidden" id="Portofolio">
      {/* Header section - unchanged */}
      <div className="text-center pb-10" data-aos="fade-up" data-aos-duration="1000">
        <h2 className="inline-block text-3xl md:text-5xl font-bold text-center mx-auto text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] to-[#a855f7]">
          <span style={{
            color: '#6366f1',
            backgroundImage: 'linear-gradient(45deg, #6366f1 10%, #a855f7 93%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Portfolio Showcase
          </span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base mt-2">
          A curated selection of projects showcasing my expertise in visual design, brand identity, and creative content across various platforms and industries.
        </p>
      </div>

      <Box sx={{ width: "100%" }}>
        {/* AppBar and Tabs section - unchanged */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: "transparent",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "20px",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "linear-gradient(180deg, rgba(139, 92, 246, 0.03) 0%, rgba(59, 130, 246, 0.03) 100%)",
              backdropFilter: "blur(10px)",
              zIndex: 0,
            },
          }}
          className="md:px-4"
        >
          {/* Tabs remain unchanged */}
          <Tabs
            value={value}
            onChange={handleChange}
            textColor="secondary"
            indicatorColor="secondary"
            variant="fullWidth"
            sx={{
              minHeight: "70px",
              "& .MuiTab-root": {
                fontSize: { xs: "0.9rem", md: "1rem" },
                fontWeight: "600",
                color: "#94a3b8",
                textTransform: "none",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                padding: "20px 0",
                zIndex: 1,
                margin: "8px",
                borderRadius: "12px",
                "&:hover": {
                  color: "#ffffff",
                  backgroundColor: "rgba(139, 92, 246, 0.1)",
                  transform: "translateY(-2px)",
                  "& .lucide": {
                    transform: "scale(1.1) rotate(5deg)",
                  },
                },
                "&.Mui-selected": {
                  color: "#fff",
                  background: "linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(59, 130, 246, 0.2))",
                  boxShadow: "0 4px 15px -3px rgba(139, 92, 246, 0.2)",
                  "& .lucide": {
                    color: "#a78bfa",
                  },
                },
              },
              "& .MuiTabs-indicator": {
                height: 0,
              },
              "& .MuiTabs-flexContainer": {
                gap: "8px",
              },
            }}
          >
            <Tab
              icon={<Code className="mb-2 w-5 h-5 transition-all duration-300" />}
              label="Works"
              {...a11yProps(0)}
            />
            <Tab
              icon={<Award className="mb-2 w-5 h-5 transition-all duration-300" />}
              label="Certifications"
              {...a11yProps(1)}
            />
            <Tab
              icon={<Boxes className="mb-2 w-5 h-5 transition-all duration-300" />}
              label="Skills"
              {...a11yProps(2)}
            />
          </Tabs>
        </AppBar>

        <SwipeableViews
          axis={theme.direction === "rtl" ? "x-reverse" : "x"}
          index={value}
          onChangeIndex={setValue}
        >
          <TabPanel value={value} index={0} dir={theme.direction}>
            <div className="container mx-auto flex flex-col md:flex-row gap-5 mb-8">
              {/* Search Bar */}
              <div className="flex items-center relative w-full md:w-80 bg-[#0b0a1c] border border-white/15 rounded-xl focus-within:ring-2 focus-within:ring-indigo-400/40 focus-within:border-indigo-400 transition-colors duration-200 group">
                <Search className="ml-3 w-4 h-4 text-slate-300 group-focus-within:text-indigo-300 transition-colors" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search projects"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[44px] pl-3 pr-4 py-2.5 bg-transparent border-none text-sm text-white placeholder-slate-400 focus:outline-none"
                />
              </div>

              {/* Category Filters */}
              <div className="flex-1 flex flex-wrap gap-2 justify-start md:justify-start">
                {categories.map((category, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeCategory === category
                      ? "bg-indigo-600 border border-indigo-400 text-white"
                      : "bg-[#0b0a1c] border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            {fetchError && projects.length === 0 && (
              <p className="text-center text-amber-300 text-sm py-6" role="status">
                {fetchError}
              </p>
            )}

            <div className="container mx-auto flex justify-center items-center overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-5 w-full">
                {isLoading && projects.length === 0 ? (
                  [...Array(3)].map((_, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-4 animate-pulse"
                    >
                      <div className="w-full h-48 rounded-lg bg-white/10" />
                      <div className="h-5 w-2/3 rounded bg-white/10" />
                      <div className="space-y-2">
                        <div className="h-3 w-full rounded bg-white/10" />
                        <div className="h-3 w-4/5 rounded bg-white/10" />
                      </div>
                    </div>
                  ))
                ) : (
                  displayedProjects.map((project, index) => (
                    <div
                      key={project.id || index}
                      data-aos={index % 3 === 0 ? "fade-up-right" : index % 3 === 1 ? "fade-up" : "fade-up-left"}
                      data-aos-duration={index % 3 === 0 ? "1000" : index % 3 === 1 ? "1200" : "1000"}
                    >
                      <CardProject
                        Img={project.Img}
                        Title={project.Title}
                        Description={project.Description}
                        Link={project.Link}
                        id={project.id}
                        likes={project.likes || 0}
                        views={project.views || 0}
                        video_url={project.video_url}
                        average_rating={project.average_rating}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
            {!isLoading && filteredProjects.length === 0 && (
              <div className="w-full text-center py-10 mt-10">
                <p className="text-gray-400 text-sm">No projects found matching your criteria.</p>
              </div>
            )}
            {filteredProjects.length > initialItems && (
              <div className="mt-6 w-full flex justify-start">
                <ToggleButton
                  onClick={() => toggleShowMore('projects')}
                  isShowingMore={showAllProjects}
                />
              </div>
            )}
          </TabPanel>

          <TabPanel value={value} index={1} dir={theme.direction}>
            <div className="container mx-auto flex justify-center items-center overflow-hidden">
              {isLoading && certificates.length === 0 ? (
                <p className="text-slate-300 text-sm py-10">Loading certificates...</p>
              ) : certificates.length === 0 ? (
                <p className="text-slate-300 text-sm py-10">No certificates available yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 md:gap-5 gap-4 w-full">
                  {displayedCertificates.map((certificate, index) => (
                    <div key={certificate.id || index}>
                      <Certificate ImgSertif={certificate.Img} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            {certificates.length > initialItems && (
              <div className="mt-6 w-full flex justify-start">
                <ToggleButton
                  onClick={() => toggleShowMore('certificates')}
                  isShowingMore={showAllCertificates}
                />
              </div>
            )}
          </TabPanel>

          <TabPanel value={value} index={2} dir={theme.direction}>
            <div className="container mx-auto flex justify-center items-center overflow-hidden pb-[5%]">
              {isLoading && techStacks.length === 0 ? (
                <p className="text-slate-300 text-sm py-10">Loading skills...</p>
              ) : techStacks.length === 0 ? (
                <p className="text-slate-300 text-sm py-10">No skills added yet.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 lg:gap-8 gap-5 w-full">
                  {techStacks.map((stack, index) => (
                    <div key={stack.id || index}>
                      <TechStackIcon TechStackIcon={stack.icon} Language={stack.name || stack.language || ""} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabPanel>
        </SwipeableViews>
      </Box>
    </div>
  );
}