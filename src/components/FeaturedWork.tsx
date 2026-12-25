import Link from "next/link";
import { featuredProjects } from "@/data/projects";
import { Lines } from "./Split";
import ProjectList from "./ProjectList";

export default function FeaturedWork() {
  const items = featuredProjects();
  return (
    <section id="work" className="featured" data-nav="light">
      <div className="wrap">
        <header className="section-head section-head--center">
          <p className="eyebrow" data-reveal>Selected work</p>
          <h2 className="display-h2" data-reveal="lines">
            <Lines lines={["What I've", "built so far."]} />
          </h2>
          <p className="lead" data-reveal data-delay="0.1">
            Production work, personal projects, freelance builds and experiments. Case studies are added as each one is ready to share.
          </p>
        </header>

        <ProjectList projects={items} />

        <p className="center" data-reveal>
          <Link href="/work" className="btn">See all work →</Link>
        </p>
      </div>
    </section>
  );
}
