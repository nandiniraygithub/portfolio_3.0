import Link from "next/link";
import { profile } from "@/data/profile";
import { Lines } from "./Split";

export default function Hire({ resumeHref }: { resumeHref: string | null }) {
  const { availability, social, email } = profile;
  return (
    <section id="hire" className="hire grain" data-nav="dark">
      <div className="wrap">
        <p className="eyebrow" data-reveal>Hire me</p>
        <h2 className="display-h2 hire__h" data-reveal="lines">
          <Lines lines={["Looking for an", "engineer who builds", "beyond the interface?"]} />
        </h2>

        <div className="hire__grid">
          <div>
            <p className="lead lead--dark" data-reveal>{availability.note}</p>
            {availability.open && (
              <p className="status status--lg" data-reveal data-delay="0.05"><i aria-hidden="true" /> {availability.pill}</p>
            )}
          </div>
          <ul className="roles" data-reveal data-delay="0.1">
            {availability.roles.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>

        <div className="hire__btns" data-reveal>
          {resumeHref && (
            <a className="btn btn--accent" href={resumeHref} download="Nandini_Ray_Resume.pdf">Download resume ↓</a>
          )}
          <Link href="/contact?type=full-time" className="btn btn--light">Send a message →</Link>
          {social.linkedin && <a className="btn btn--light" href={social.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
          {social.github && <a className="btn btn--light" href={social.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
          <a className="btn btn--light" href={`mailto:${email}`}>{email}</a>
        </div>
      </div>
    </section>
  );
}
