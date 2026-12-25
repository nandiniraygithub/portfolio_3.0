import { inquiryTypes, profile, type InquiryType } from "@/data/profile";
import ContactForm from "./ContactForm";
import { Lines } from "./Split";

export default function ContactSection({
  defaultInquiry,
  as: Tag = "h2",
}: {
  defaultInquiry?: InquiryType;
  as?: "h1" | "h2";
}) {
  return (
    <section id="contact" className="contact" data-nav="light">
      <div className="wrap contact__grid">
        <div className="contact__intro">
          <p className="eyebrow" data-reveal>Contact</p>
          <Tag className="display-h2" data-reveal="lines">
            <Lines lines={["Let's work", "together."]} />
          </Tag>
          <p className="lead" data-reveal data-delay="0.1">
            Have a project, job opportunity, or interesting engineering challenge? Tell me about it.
          </p>
          <ul className="ticks" data-reveal data-delay="0.15">
            {inquiryTypes.slice(0, 3).map((t) => <li key={t.value}>{t.label}</li>)}
          </ul>
          <p className="contact__direct" data-reveal data-delay="0.2">
            Prefer email? <a className="orange" href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </div>
        <div className="contact__form" data-reveal data-delay="0.1">
          <ContactForm defaultInquiry={defaultInquiry} />
        </div>
      </div>
    </section>
  );
}
