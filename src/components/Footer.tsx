import Link from "next/link";
import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";
import { Lines } from "./Split";

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  const { social, email } = profile;
  return (
    <footer className="footer grain" data-nav="dark">
      <div className="wrap">
        <p className="footer__big" data-reveal="lines" aria-hidden="true">
          <Lines lines={["Nandini Ray."]} />
        </p>
        <div className="footer__row">
          <nav aria-label="Footer">
            <ul>
              <li><Link href="/work">Work</Link></li>
              <li><Link href="/#journey">Journey</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </nav>
          <ul>
            <li><a href={`mailto:${email}`}>{email}</a></li>
            {social.linkedin && <li><a href={social.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>}
            {social.github && <li><a href={social.github} target="_blank" rel="noreferrer">GitHub ↗</a></li>}
          </ul>
          <p>© <Year /> {profile.name}. Built with care.</p>
        </div>
      </div>
    </footer>
  );
}
