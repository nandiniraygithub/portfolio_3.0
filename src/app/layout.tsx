import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Space_Grotesk } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MotionProvider from "@/components/MotionProvider";
import Cursor from "@/components/Cursor";
import { profile } from "@/data/profile";
import "@/styles/base.css";
import "@/styles/hero.css";
import "@/styles/sections.css";
import "@/styles/journey.css";
import "@/styles/work.css";
import "@/styles/carousel.css";
import "@/styles/tech.css";
import "@/styles/forms.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${profile.name} — Software Engineer`,
    template: `%s — ${profile.name}`,
  },
  description:
    "Nandini Ray is a software engineer building production frontends and growing into full-stack Node.js development. See the journey, the work, and how to hire or contact her.",
  openGraph: {
    title: `${profile.name} — Software Engineer`,
    description:
      "From classrooms to code in production. Frontend, full-stack and freelance work by Nandini Ray.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available so scroll-reveal start states only apply when GSAP can run. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <MotionProvider />
        <Cursor />
      </body>
    </html>
  );
}
