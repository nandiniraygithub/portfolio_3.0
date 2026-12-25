import type { Project } from "@/data/types";
import ProjectCard from "./ProjectCard";
import ProjectsCarousel from "./ProjectsCarousel";

/** Three or more projects rotate in a carousel; one or two sit side by side. */
export default function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length >= 3) return <ProjectsCarousel projects={projects} />;
  return (
    <div className="pgrid">
      {projects.map((p) => <ProjectCard key={p.slug} project={p} />)}
    </div>
  );
}
