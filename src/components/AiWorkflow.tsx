import Link from "next/link";
import { aiTools } from "@/data/ai";
import { Lines } from "./Split";

export default function AiWorkflow() {
  return (
    <section id="ai" className="ai" data-nav="light">
      <div className="wrap">
        <div className="ai__card" data-reveal>
          <header className="ai__head">
            <p className="eyebrow">AI workflow</p>
            <h2 className="display-h2" data-reveal="lines">
              <Lines lines={["Faster with AI.", "Still my call."]} />
            </h2>
            <p className="ai__lead">
              AI helps me explore approaches and debug sooner. Implementation decisions, code review and
              validation stay with me.
            </p>
          </header>

          <ul className="ai__tools">
            {aiTools.map((t) => (
              <li key={t.name}>
                <h3 className="ai__chip">{t.name}</h3>
                <p>{t.use}</p>
              </li>
            ))}
          </ul>

          <Link href="/work/ai-driver" className="btn btn--accent ai__cta">See the AI Driver →</Link>
        </div>
      </div>
    </section>
  );
}
