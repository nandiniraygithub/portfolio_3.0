import Link from "next/link";
import { deliverables, process, services } from "@/data/services";
import { Lines } from "./Split";

export default function Services() {
  return (
    <section id="services" className="services" data-nav="light">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow" data-reveal>Freelance with me</p>
          <h2 className="display-h2" data-reveal="lines">
            <Lines lines={["Let's build", "something that", "matters."]} />
          </h2>
          <p className="lead" data-reveal data-delay="0.1">
            I work with individuals, startups and businesses to turn ideas into functional digital products. From
            responsive websites to full-stack applications, I enjoy building solutions that solve real problems.
          </p>
        </header>

        <ul className="svc-grid">
          {services.map((s, i) => (
            <li className="svc" key={s.title} data-reveal data-delay={(i % 3) * 0.08}>
              <span className="svc__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.blurb}</p>
            </li>
          ))}
        </ul>

        <div className="svc-more">
          <div data-reveal>
            <h3 className="mini-h">What you get</h3>
            <ul className="ticks">
              {deliverables.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>
          <div data-reveal data-delay="0.08">
            <h3 className="mini-h">How we&rsquo;ll work</h3>
            <ol className="steps">
              {process.map((p, i) => (
                <li key={p.title}>
                  <span>{i + 1}</span>
                  <div><strong>{p.title}</strong><p>{p.body}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="svc-cta" data-reveal>
          <div>
            <h3>How to start</h3>
            <p>Tell me about your idea, timeline and budget range. I&rsquo;ll reply with questions and a rough plan.</p>
          </div>
          <Link href="/contact?type=freelance" className="btn btn--accent">Start a project →</Link>
        </div>
      </div>
    </section>
  );
}
