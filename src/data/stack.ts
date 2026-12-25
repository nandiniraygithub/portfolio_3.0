import {
  siBlender, siClaude, siExpress, siGit, siGooglegemini, siGsap, siJavascript, siKotlin, siLinux,
  siMapbox, siMongodb, siNextdotjs, siNodedotjs, siOpenjdk, siReact, siSvg, siTailwindcss, siTypescript,
} from "simple-icons";

export type Tech = {
  name: string;
  /** Official logo, or a generic glyph where no brand logo is available (AWS, REST). */
  icon: { path: string; hex: string } | "cloud" | "api";
};

export type TechGroup = { title: string; /** Short name for the signpost in the game. */ sign: string; items: Tech[] };

/** Shown in the "Tech stack" game, in this order. Add only what you really use. */
export const techGroups: TechGroup[] = [
  {
    title: "Frontend & Creative",
    sign: "FRONTEND",
    items: [
      { name: "React", icon: siReact },
      { name: "Next.js", icon: siNextdotjs },
      { name: "TypeScript", icon: siTypescript },
      { name: "JavaScript", icon: siJavascript },
      { name: "Tailwind CSS", icon: siTailwindcss },
      { name: "GSAP", icon: siGsap },
      { name: "Mapbox", icon: siMapbox },
      { name: "SVG", icon: siSvg },
      { name: "Blender", icon: siBlender },
    ],
  },
  {
    title: "Backend Engineering",
    sign: "BACKEND",
    items: [
      { name: "Node.js", icon: siNodedotjs },
      { name: "Express.js", icon: siExpress },
      { name: "REST APIs", icon: "api" },
    ],
  },
  {
    title: "Databases & Development",
    sign: "DATABASES",
    items: [
      { name: "MongoDB", icon: siMongodb },
      { name: "Java", icon: siOpenjdk },
      { name: "Kotlin", icon: siKotlin },
    ],
  },
  {
    title: "Cloud & DevOps",
    sign: "CLOUD",
    items: [
      { name: "AWS EC2", icon: "cloud" },
      { name: "AWS S3", icon: "cloud" },
      { name: "CloudFront", icon: "cloud" },
      { name: "Linux", icon: siLinux },
      { name: "Git", icon: siGit },
    ],
  },
  {
    title: "Additional tools",
    sign: "AI TOOLS",
    items: [
      { name: "Google Gemini", icon: siGooglegemini },
      { name: "Claude Code", icon: siClaude },
    ],
  },
];
