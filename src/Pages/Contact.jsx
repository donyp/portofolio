import { useEffect } from "react";
import SocialLinks from "../components/SocialLinks";
import Komentar from "../components/Commentar";
import AOS from "aos";
import "aos/dist/aos.css";

const ContactPage = () => {
  useEffect(() => {
    AOS.init({
      once: false,
    });
  }, []);

  return (
    <div className="px-[5%] sm:px-[5%] lg:px-[10%] py-24 md:py-0 md:min-h-screen flex flex-col justify-center" id="Contact">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start justify-center">
          {/* Comments Section */}
          <div className="w-full bg-white/5 backdrop-blur-xl rounded-2xl p-4 shadow-2xl" data-aos="fade-right" data-aos-duration="1000">
            <Komentar />
          </div>

          {/* Social Links Section */}
          <div className="w-full" data-aos="fade-left" data-aos-duration="1000">
            <SocialLinks />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;