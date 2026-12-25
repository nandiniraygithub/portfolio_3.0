/**
 * Single source of truth for personal details.
 * Edit this file when your situation changes — nothing else needs touching.
 */
export const profile = {
  name: "Nandini Ray",
  firstName: "Nandini",
  email: "nandini16ray@gmail.com",

  /** Hero title, one entry per line. */
  heroTitle: ["SOFTWARE", "ENGINEER."],

  current: {
    role: "Associate Frontend Developer",
    company: "Convrse Spaces",
    /** Add the company URL to make the name a link. */
    url: "",
  },

  /** Leave "" to hide a link. */
  social: {
    linkedin: "https://www.linkedin.com/in/nandini-ray16/",
    github: "",
  },

  availability: {
    open: true,
    /** Short pill shown in the hero. */
    pill: "Open to relevant opportunities",
    headline: "Looking for an engineer who builds beyond the interface?",
    note: "I'm interested in roles where I can work across the stack, own features end to end, and keep growing as an engineer.",
    roles: [
      "Software Engineer",
      "Frontend Developer",
      "Backend Developer — Node.js",
      "Full-Stack Developer",
    ],
  },

  stack: [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Java",
    "Node.js",
    "REST APIs",
    "Databases",
    "GSAP",
    "Git",
  ],
} as const;

export const inquiryTypes = [
  { value: "full-time", label: "Full-time opportunity" },
  { value: "freelance", label: "Freelance project" },
  { value: "collaboration", label: "Collaboration" },
  { value: "other", label: "Something else" },
] as const;

export type InquiryType = (typeof inquiryTypes)[number]["value"];
