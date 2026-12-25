import Link from "next/link";
import { profile } from "@/data/profile";
import ImageSlot from "./ImageSlot";
import IntroMotion from "./IntroMotion";
import { Lines } from "./Split";

export default function Intro() {
  return (
    <section id="intro" className="intro" data-nav="light">
      <div className="wrap intro__grid">
        <div className="intro__photo">
          <span className="intro__blobwrap" aria-hidden="true"><span className="intro__blob" /></span>
          <ImageSlot
            ratio="1350 / 1165"
            sizes="(min-width: 900px) 40vw, 90vw"
            className="slot--cutout"
            priority
            slot={{
              label: "Professional portrait",
              hint: "public/images/profile/nandini-portrait.webp",
              image: {
                src: "/images/profile/cozy-coder-workspace.png",
                alt: "Illustration of Nandini coding at a laptop with React, Node.js and AWS icons floating above, a coffee cup reading Build Learn Grow, a stack of DSA, System Design and DevOps books, and a sleeping cat.",
              },
            }}
          />
        </div>

        <div className="intro__text">
          <h2 className="intro__greeting" data-reveal="lines"><Lines lines={["Software Engineer"]} /></h2>
          <p>
            Hi, I&rsquo;m {profile.firstName} &mdash; a Software Engineer with 1 year of professional experience in
            software development.
          </p>
          <p>
            I work across frontend and backend development, building modern, responsive web applications and software
            solutions. I enjoy creating clean user interfaces, developing backend functionality, integrating APIs, and
            turning ideas into working applications.
          </p>
          <p>
            I&rsquo;m passionate about modern UI/UX, full-stack development, application development, and exploring new
            technologies. I believe in writing clean, maintainable code, solving real-world problems, and continuously
            improving my technical skills.
          </p>
          <p>
            I&rsquo;m always curious, adaptable, and excited to learn new technologies and take on challenging projects.
          </p>
          <p className="intro__cue">
            <Link href="/#journey">Scroll <span aria-hidden="true">↓</span> to explore my work and journey.</Link>
          </p>
        </div>
      </div>
      <IntroMotion />
    </section>
  );
}
