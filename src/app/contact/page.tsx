import type { Metadata } from "next";
import ContactSection from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description: "Hire Nandini Ray, start a freelance project, or just say hello.",
};

export default function ContactPage() {
  return (
    <div className="page-top">
      <ContactSection as="h1" />
    </div>
  );
}
