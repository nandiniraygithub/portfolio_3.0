import type { AccentName, Project, ProjectCategory } from "./types";

/**
 * ADD A PROJECT: append an object to `projects` below.
 *  - Only include fields you can stand behind. Missing fields are simply hidden.
 *  - Never invent clients or results. Use status: "draft" until the case study is ready.
 *  - Cover images go in public/images/projects/ (WebP/AVIF, descriptive filename).
 *
 * Draft entries below are placeholders based only on the areas of work listed in
 * the brief (real-estate platforms, AI-powered products, device monitoring).
 * Replace the copy with your own, and check what your employer lets you show.
 */
export const projects: Project[] = [
  {
    slug: "real-estate-platform",
    title: "Real-estate Discovery & Sales Platform",
    category: "professional",
    status: "draft",
    featured: true,
    year: "2026",
    type: "Production web app",
    accent: "indigo",
    cover: {
      src: "/images/projects/real-estate-platform-cover.webp",
      alt: "Illustration of a relationship manager presenting a residential tower on a wall-sized screen to two seated buyers in a sales gallery.",
    },
    summary:
      "Building responsive property experiences, configurable inventory systems and connected sales applications at Convrse Spaces.",
    overview:
      "A real-estate technology ecosystem built at Convrse Spaces with builder teams and industry partners, including Magicbricks. It brings property discovery and sales together across touchpoints: interactive floor plans, Mapbox location experiences, architectural renders, 3D building visualisations and project information, delivered through consumer-facing discovery, builder and dealer tools, relationship-manager (RM) dashboards and apps used in physical sales galleries. My part was frontend engineering: turning complex property data, visual assets and configurable workflows into responsive, interactive and performant interfaces.",
    contributions: [
      "Discovery: integrated Mapbox into project-location interfaces, with points, project markers and location information alongside amenities and visual content, responsive across mobile, tablet and desktop.",
      "Renders and 3D: built responsive presentation of architectural renders from the rendering team, and occasionally used Blender to prepare 3D building visualisations.",
      "Inventory: mapped the rendering team's SVG floor plans to structured inventory data, so units are interactive and show availability, pricing and details.",
      "Configurator: worked on a visual, no-code-style configurator for project content, renders, layouts and inventory presentation, with exportable configurations.",
      "Sales gallery: built the frontend that pairs a tablet to a TV with a pairing code, so an RM can drive the big screen during a presentation.",
      "Performance: worked on Largest Contentful Paint (LCP), click-to-response time and Core Web Vitals through image optimization, lazy loading and rendering improvements.",
      "Asset delivery: used AWS S3 and CloudFront for static asset storage and delivery of large visual assets.",
    ],
    problem:
      "Real-estate experiences are heavy: high-resolution renders, detailed SVG floor plans, maps and live inventory, all of which have to feel light on a phone. Every builder and project has its own requirements, and rebuilding the interface each time does not scale. And a sales gallery is a hostile place for software: Wi-Fi is shared and flaky, internet can drop mid-meeting, and a blank screen in front of a buyer is not an option.",
    role: "Associate Frontend Developer",
    implementation: [
      "Floor plans arrive from the rendering team as SVGs. Each SVG element is mapped to inventory data, and the frontend generates the interactive floor plan from the file and the inventory configuration, instead of hand-building every floor and unit.",
      "The configurator works like a design tool: add and organise render assets, configure layouts and inventory presentation, apply project-specific styling, then export the configuration.",
      "One configured inventory experience powers both the RM dashboard and the TV sales app, so the two touchpoints stay consistent.",
      "Mapbox maps show project locations, points and markers, with the map UI adapted for phones, tablets and desktop.",
      "The TV shows a pairing code and the RM enters it on the tablet to connect. The tablet then controls what the TV displays.",
      "The tablet connects straight to the TV over the gallery's local network, so presenting never depends on the internet.",
      "Cloud services handle identity, configuration, content publishing and records, and act as a phone book that helps the two devices find each other.",
      "Content ships as immutable, hash-verified bundles. Devices check whether theirs is current, download only what changed and serve it locally, so a kiosk that already has content never goes blank offline.",
      "Screen state is mirrored from tablet to TV, and the receiving side asks for a fresh snapshot to catch up instead of replaying every event.",
      "The app measures real connectivity itself, because a device can be on Wi-Fi with no working internet.",
    ],
    frontendArchitecture: [
      "Responsive architecture: reusable interfaces for mobile, tablet and desktop, considering different users and screen sizes.",
      "SVG and dynamic rendering: detailed floor plans and interactive inventory elements, with improved rendering and interaction.",
      "Image optimization: large architectural renders loaded and displayed efficiently through optimization and lazy loading.",
      "Reusable configuration: project-specific inventory and presentation requirements handled without duplicating entire interfaces.",
      "Multi-device interactions: predictable navigation and consistent experiences across connected tablet and TV applications.",
    ],
    challenges: [
      {
        challenge: "Balancing visual quality with performance when showing high-resolution renders and media-heavy content.",
        solution: "Image optimization, lazy loading and rendering improvements, tracked through LCP, click-to-response time and Core Web Vitals.",
      },
      {
        challenge: "Supporting different builders and projects without rebuilding every floor and unit interface.",
        solution: "Mapping SVG elements to inventory data and driving the experience from an exportable configuration.",
      },
    ],
    spotlight: {
      title: "Mapbox in this project",
      intro:
        "I worked with Mapbox GL JS in React/Next.js to build interactive maps for real-estate property visualisation. I handled map initialisation, markers, layers, location data, zoom and pan interactions and responsive UI, and focused on performance through efficient rendering, fewer unnecessary re-renders, careful management of map resources and optimised API calls.",
      concepts: [
        { term: "Mapbox GL JS", text: "The JavaScript library that renders interactive maps in React and Next.js apps." },
        { term: "Vector tiles", text: "Map data split into small sections, so it loads and renders efficiently." },
        { term: "Raster tiles", text: "The map delivered as pre-rendered images." },
        { term: "Markers", text: "Points that show property locations, offices and buildings." },
        { term: "Layers", text: "Display and style map elements such as roads, boundaries and property locations." },
        { term: "Sources", text: "Supply geographic data to the map, for example as GeoJSON." },
        { term: "Clustering", text: "Groups nearby markers, which keeps a map with many locations fast." },
        { term: "Zoom and pan", text: "Let people explore the map interactively." },
        { term: "Geocoding", text: "Turns addresses into coordinates, and coordinates back into addresses." },
        { term: "Caching", text: "Avoids downloading the same map resources again and again." },
      ],
      practices: [
        "Lazy-load the map to improve initial page loading.",
        "Avoid unnecessary React re-renders.",
        "Cluster large numbers of markers.",
        "Use vector tiles for efficient rendering.",
        "Optimise GeoJSON data.",
        "Limit unnecessary API requests.",
        "Build responsive map layouts.",
        "Clean up map instances and event listeners when components unmount.",
      ],
    },
    ecosystem: [
      "AI-assisted features using Google's Gemini models, such as summarising customer conversations and surfacing relevant property information (including topics like Vastu and project features) for RMs.",
      "WhatsApp-based chatbot interactions.",
      "Form-based enquiry and requirement capture.",
      "VR and other interactive project experiences.",
    ],
    workflow: [
      "Claude Code: used as an AI-assisted development tool to explore approaches, work through code changes and support debugging and refinement. Implementation decisions, code review and validation stayed part of the engineering process.",
      "Blender: used occasionally to create and prepare 3D building visualisations.",
      "Mapbox: used for interactive maps and project-location visualisation.",
    ],
    results: [
      "Brought discovery, interactive inventory, architectural visualisation and in-gallery presenting into one connected experience, reusable across builders and projects.",
      "Worked on LCP, click-to-response time and Core Web Vitals (before/after measurements to be added).",
    ],
    outcome: [
      "Building a good real-estate frontend is not just about making a design look accurate. It involves handling large visual assets, complex data, reusable configurations, map integrations and multiple connected devices while keeping the experience fast, consistent and intuitive.",
      "My focus was to build frontend systems that scale across projects, adapt to different stakeholders and perform reliably in real-world sales environments.",
    ],
    stack: [
      "React.js", "Next.js", "TypeScript", "Tailwind CSS", "Mapbox", "SVG", "Blender",
      "AWS S3", "AWS CloudFront", "Google Gemini", "Claude Code",
    ],
    explainer: "kiosk-networking",
  },
  {
    slug: "ai-driver",
    title: "AI Driver",
    category: "professional",
    status: "published",
    featured: true,
    year: "2026",
    type: "Real-time sales assistant",
    accent: "teal",
    cover: {
      src: "/images/projects/ai-driver-cover.webp",
      alt: "Illustration of a relationship manager glancing at a small orange card on a tablet while two buyers, seated in a sales gallery, watch a residential tower on a wall-mounted screen.",
    },
    thumbnail: {
      src: "/images/projects/ai-driver-thumbnail.webp",
      alt: "Illustration of a relationship manager holding a tablet that shows one orange note card, while two buyers sit in a sales gallery behind.",
    },
    summary:
      "A quiet assistant for live property pitches: it listens, and shows the relationship manager one short prompt on their tablet at the moment it can help.",
    overview:
      "AI Driver is a real-time pitch assistant designed for a sales app at Convrse Spaces. While a relationship manager (RM) presents, it follows the conversation and the part of the app that is open. When it spots a missed discovery question, a need the buyer has stated, a selling point not yet mentioned or an objection, it shows the RM a small text card. It never speaks, never shows anything on the buyer's screen, and only uses approved information.",
    problem:
      "A live pitch moves fast and the person presenting has no support in the moment. It is easy to start presenting before understanding the buyer, to forget something worth mentioning, or to improvise an answer to an objection. Help has to arrive without pulling attention away from the buyer, and a wrong answer is worse than no answer.",
    role: "Associate Frontend Developer",
    contributions: [
      "Tablet cards: worked on the interface that puts short, glanceable prompts in front of the RM.",
      "Speech and triggers: worked on turning the live conversation into the moments that call for a prompt.",
      "Backend and data: worked on the data side that connects those moments to approved information.",
    ],
    explainer: "ai-driver",
  },
  {
    slug: "device-monitoring",
    title: "IT asset tracking platform",
    category: "professional",
    status: "draft",
    featured: true,
    year: "2026",
    type: "Dashboard",
    accent: "orange",
    cover: {
      src: "/images/projects/device-monitoring-cover.webp",
      alt: "Asset Monitor dashboard showing device counts, online and offline status, a 24-hour heartbeat trend, device health analytics and a list of alerts for laptops, tablets and Android media players.",
    },
    summary:
      "A monitoring dashboard that lets the CEO track around 1,000 PCs and laptops in other states, including media player response time, from one screen.",
    overview:
      "A device-monitoring system at Convrse Spaces: around 1,000 PCs and laptops in other states report in on a schedule, and a dashboard gives the CEO one view of which devices are alive, how quickly their media player responds, what they are running and when something changes.",
    problem:
      "With a fleet of devices spread across locations, nobody can walk over and check each one. The team needs an always-current view of who is online, a way to ask devices for fresh information without overloading anything, and a record of changes that a person can review.",
    role: "Associate Frontend Developer",
    contributions: [
      "Built the dashboard with React.js, and the backend with Node.js, Express.js and MongoDB.",
      "Monitors Windows and Android devices, with an Android client written in Kotlin.",
      "Built and secured the REST APIs with authentication, validation and automated device health monitoring.",
    ],
    results: [
      "Gives the CEO a single view of about 1,000 PCs and laptops located in other states, without anyone visiting them.",
      "Surfaces media player response time for every device, so slow or unresponsive machines stand out.",
      "Device APIs optimized to 11.2 ms median and 12.1 ms P95 response time in local benchmarks.",
    ],
    stack: ["React.js", "Node.js", "Express.js", "MongoDB", "Kotlin", "Linux", "AWS EC2"],
    implementation: [
      "Devices are enrolled in a controlled way rather than being open to anyone.",
      "Each device checks in regularly. The check-in doubles as the channel for any request waiting for it, so the server never has to reach into a device.",
      "Online or offline is derived from how recently a device checked in, so the dashboard status cannot go stale.",
      "Fleet-wide actions are recorded first and picked up by each device on its next check-in, so even a large fleet never runs inside one web request.",
      "Detected changes are recorded for a person to review.",
    ],
    explainer: "asset-monitoring",
  },
];

export const categories: {
  id: ProjectCategory;
  label: string;
  blurb: string;
  empty: string;
}[] = [
  {
    id: "professional",
    label: "Professional Experience",
    blurb: "Production software built as part of an engineering team.",
    empty: "Professional case studies are on their way.",
  },
  {
    id: "personal",
    label: "Personal Projects",
    blurb: "Things I built to learn, to scratch an itch, or just because.",
    empty: "Personal projects will appear here as I ship them.",
  },
  {
    id: "freelance",
    label: "Freelance Work",
    blurb: "Websites and applications delivered for clients.",
    empty: "No freelance work to show yet. Your project could be the first.",
  },
  {
    id: "experiment",
    label: "Experiments",
    blurb: "Small, playful builds: animation, interaction, new tech.",
    empty: "Experiments are brewing. Check back soon.",
  },
];

export const accents: Record<
  AccentName,
  { text: string; tint: string; shadow: string }
> = {
  orange: { text: "#CA5310", tint: "#FDE8DC", shadow: "#CA5310" },
  blue: { text: "#0A66C2", tint: "#DAEDFF", shadow: "#004182" },
  indigo: { text: "#3538A5", tint: "#EAEAFF", shadow: "#3E42D1" },
  green: { text: "#2E8B0E", tint: "#D9F5D0", shadow: "#37A411" },
  teal: { text: "#048A74", tint: "#D9FAF4", shadow: "#05A98D" },
  gold: { text: "#9A6F00", tint: "#FBF2D9", shadow: "#C18C02" },
  ink: { text: "#212121", tint: "#E9E9E9", shadow: "#000000" },
};

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);

export const projectsIn = (category: ProjectCategory) =>
  projects.filter((p) => p.category === category);

export const featuredProjects = () => projects.filter((p) => p.featured);
