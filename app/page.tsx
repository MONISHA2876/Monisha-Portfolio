import Divider from "@/component/Divider";
import AboutSection from "@/pages/AboutSection";
import HeroSection from "@/pages/HeroSection";
import SmoothScroll from "@/providers/SmoothScroll";
import SelectedWork from "@/component/ProjectDisplay";
import Footer from "@/component/Footer";
import AutoHideHeader from "@/component/AutoHideHeader";
import ContactSection from "@/component/ContactSection";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="z-100 sticky top-0 h-0 overflow-visible">
        <AutoHideHeader />
      </div>
      <div id="home">
        <HeroSection />
      </div>
      <Divider />
      <div id="about">
        <AboutSection />
      </div>
      <div id="projects" className="bg-[#050809] py-20 md:pt-40">
        <SelectedWork />
      </div>
      <div id="contact">
        <ContactSection />
      </div>
      <div className="h-50 bg-[#050809]">

      </div>
      <Footer />
    </SmoothScroll>
  );
}