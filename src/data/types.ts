export type ImageAsset = {
  /** Path inside /public, e.g. "/images/projects/my-app-cover.webp" */
  src: string;
  /** Meaningful alt text. Describe what is actually in the image. */
  alt: string;
};

/** Shown when no real image exists yet. Never replaced with generated/fake imagery. */
export type ImageSlotInfo = {
  label: string;
  /** Where to drop the real file once you have it. */
  hint: string;
  image?: ImageAsset;
  /** CSS aspect-ratio override for this slot, e.g. "1 / 1". Defaults to the component's ratio. */
  ratio?: string;
  /** A third-party embed (e.g. a LinkedIn post). Takes precedence over the placeholder. */
  embed?: { src: string; title: string; height?: number };
};

export type AccentName =
  | "orange"
  | "blue"
  | "indigo"
  | "green"
  | "teal"
  | "gold"
  | "ink";

export type ProjectCategory =
  | "professional"
  | "personal"
  | "freelance"
  | "experiment";

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  /** "draft" renders a "details coming soon" badge. Flip to "published" when ready. */
  status: "draft" | "published";
  featured?: boolean;
  year?: string;
  accent: AccentName;
  /** One or two sentences shown on cards. */
  summary: string;
  cover?: ImageAsset;
  /** Card image on the home and Work pages. Falls back to the cover. */
  thumbnail?: ImageAsset;
  /** Audience / type pill, e.g. "Web app", "Kiosk", "Dashboard". */
  type?: string;

  overview?: string;
  problem?: string;
  role?: string;
  contributions?: string[];
  implementation?: string[];
  frontendArchitecture?: string[];
  backendArchitecture?: string[];
  challenges?: { challenge: string; solution: string }[];
  /** Parts of the wider product the person did not personally build. Keeps ownership honest. */
  ecosystem?: string[];
  /** Tools and working practices used on the project. */
  workflow?: string[];
  /** A closer look at one technology used on the project. */
  spotlight?: {
    title: string;
    intro: string;
    concepts: { term: string; text: string }[];
    practices: string[];
  };
  /** Only add measurable results you can stand behind. */
  results?: string[];
  /** Closing reflection: one short paragraph per entry. */
  outcome?: string[];
  stack?: string[];
  links?: { live?: string; github?: string };
  /** Optional one-page visual explainer rendered on the case study page. */
  explainer?: "kiosk-networking" | "asset-monitoring" | "ai-driver";
};

/** A rectangle of a source image, as fractions (0–1) of its width and height. */
export type PhotoCrop = { x: number; y: number; w: number; h: number };

export type JourneyPhoto = {
  src: string;
  /** Intrinsic size of the source image, so the crop keeps its true proportions. */
  width: number;
  height: number;
  crop: PhotoCrop;
  alt: string;
  caption: string;
  /** Where the polaroid sits in the collage (left/top as CSS percentages) and its tilt. */
  x: string;
  y: string;
  rot: number;
};

export type JourneyStep = {
  id: string;
  period: string;
  kicker: string;
  title: string;
  /** Short label for the chapter tab. */
  tab: string;
  body: string;
  tags?: string[];
  /** Marker colour, plus a darker variant that stays readable as text on the whiteboard. */
  accent: string;
  accentInk: string;
  /** Sticky-note colour and the washi-tape tint. */
  paper: string;
  tape: "orange" | "green" | "blue";
  /** The small bonus sticky note. */
  note: { text: string; paper: string; x: string; y: string; rot: number };
  photos: JourneyPhoto[];
};

export type Service = {
  title: string;
  blurb: string;
};
