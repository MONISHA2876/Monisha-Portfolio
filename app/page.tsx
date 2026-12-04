import Divider from "@/component/Divider";
import AboutSection from "@/pages/AboutSection";
import HeroSection from "@/pages/HeroSection";
import SmoothScroll from "@/providers/SmoothScroll";
import Scrollstripereveal from "@/component/Scrollstripereveal";
import SelectedWork from "@/component/ProjectDisplay";
import CollaborationSection from "@/component/Divider2";
import Footer from "@/component/Footer";
import Header from "@/component/Header";
import ContactSection from "@/component/ContactSection";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="z-100 sticky top-0 h-0 overflow-visible">
        <Header />
      </div>
      <div id="home">
        <HeroSection />
      </div>
      <Divider />
      <div id="about">
        <AboutSection />
      </div>
      {/* <Scrollstripereveal /> */}
      <div id="projects" className="bg-neutral-100 pt-20 md:pt-40">
        <SelectedWork />
      </div>
      {/* <CollaborationSection /> */}
      <div id="contact">
        <ContactSection />
      </div>
      <div className="h-50 bg-[#050809]">

      </div>
      <Footer />
    </SmoothScroll>
  );
}