import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Marquee from "@/components/Marquee";
import Journey from "@/components/Journey";
import FeaturedWork from "@/components/FeaturedWork";
import TechStack from "@/components/TechStack";
import Hire from "@/components/Hire";
import ContactSection from "@/components/ContactSection";
import ResumePill from "@/components/ResumePill";
import { getResumeHref } from "@/lib/resume";

export default function Home() {
  const resumeHref = getResumeHref();

  return (
    <>
      <Hero />
      <Intro />
      <Marquee />
      <Journey />
      <FeaturedWork />
      <TechStack />
      <Hire resumeHref={resumeHref} />
      <ContactSection />
      {resumeHref && <ResumePill href={resumeHref} />}
    </>
  );
}
