import { Hero } from "@/components/sections/Hero";
import { Now } from "@/components/sections/Now";
import { FeaturedWork } from "@/components/sections/FeaturedWork";
import { HowIWork } from "@/components/sections/HowIWork";
import { MoreProjects } from "@/components/sections/MoreProjects";
import { Toolbox } from "@/components/sections/Toolbox";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Now />
      <FeaturedWork />
      <HowIWork />
      <MoreProjects />
      <Toolbox />
      <Experience />
      <Contact />
    </>
  );
}
