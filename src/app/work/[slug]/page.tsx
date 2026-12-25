import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getProject, projects } from "@/data/projects";
import ImageSlot from "@/components/ImageSlot";
import KioskExplainer from "@/components/KioskExplainer";
import AssetMonitorExplainer from "@/components/AssetMonitorExplainer";
import AiDriverExplainer from "@/components/AiDriverExplainer";
import { Lines } from "@/components/Split";
import { accentVars } from "@/components/ProjectCard";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.title, description: p.summary } : {};
}

function List({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return <ul className="ticks">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}

function Block({ title, children, show }: { title: string; children: React.ReactNode; show: boolean }) {
  if (!show) return null;
  return (
    <section className="cs-block" data-reveal>
      <h2 className="mini-h">{title}</h2>
      <div className="cs-block__body">{children}</div>
    </section>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) notFound();

  const category = categories.find((c) => c.id === p.category)?.label;
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <article style={accentVars(p)}>
      <header className="page-hero grain" data-nav="dark">
        <div className="wrap">
          <Link href="/work" className="back">← All work</Link>
          <p className="eyebrow">{category}</p>
          <h1 className="display-h2 page-hero__h" data-reveal="lines">
            <Lines lines={[p.title]} />
          </h1>
          <p className="lead lead--dark" data-reveal data-delay="0.1">{p.summary}</p>
          <ul className="pills" data-reveal data-delay="0.15">
            {p.year && <li className="pill pill--dark">{p.year}</li>}
            {p.type && <li className="pill pill--dark">{p.type}</li>}
            {p.role && <li className="pill pill--dark">{p.role}</li>}
          </ul>
        </div>
      </header>

      <div className="cs" data-nav="light">
        <div className="wrap cs__wrap">
          <ImageSlot
            ratio="16 / 9"
            sizes="(min-width: 1280px) 1200px, 100vw"
            priority
            slot={{ label: "Project cover or screenshot", hint: `public/images/projects/${p.slug}-cover.webp`, image: p.cover }}
          />

          {p.status === "draft" && (
            <p className="notice" data-reveal>
              This case study is still being written. More detail, screenshots and outcomes will be added soon.
            </p>
          )}

          {p.explainer === "kiosk-networking" && <KioskExplainer />}
          {p.explainer === "asset-monitoring" && <AssetMonitorExplainer />}
          {p.explainer === "ai-driver" && <AiDriverExplainer />}

          <div className="cs__cols">
            <Block title="Overview" show={!!p.overview}><p>{p.overview}</p></Block>
            <Block title="The problem" show={!!p.problem}><p>{p.problem}</p></Block>
            <Block title="My role" show={!!p.role || !!p.contributions?.length}>
              {p.role && <p>{p.role}</p>}
              <List items={p.contributions} />
            </Block>
            <Block title="Technical implementation" show={!!p.implementation?.length}><List items={p.implementation} /></Block>
            <Block title="Frontend architecture" show={!!p.frontendArchitecture?.length}><List items={p.frontendArchitecture} /></Block>
            <Block title="Backend architecture" show={!!p.backendArchitecture?.length}><List items={p.backendArchitecture} /></Block>
            <Block title="Challenges & solutions" show={!!p.challenges?.length}>
              <dl className="cs-dl">
                {p.challenges?.map((c) => (
                  <div key={c.challenge}><dt>{c.challenge}</dt><dd>{c.solution}</dd></div>
                ))}
              </dl>
            </Block>
            {p.spotlight && (
              <Block title={p.spotlight.title} show>
                <p>{p.spotlight.intro}</p>
                <ul className="kx__facts">
                  {p.spotlight.concepts.map((c) => (
                    <li key={c.term}><h3>{c.term}</h3><p>{c.text}</p></li>
                  ))}
                </ul>
                <h3 className="cs-sub">Keeping maps fast</h3>
                <List items={p.spotlight.practices} />
              </Block>
            )}
            <Block title="The wider ecosystem" show={!!p.ecosystem?.length}><List items={p.ecosystem} /></Block>
            <Block title="Workflow & tools" show={!!p.workflow?.length}><List items={p.workflow} /></Block>
            <Block title="Results & impact" show={!!p.results?.length}><List items={p.results} /></Block>
            <Block title="Outcome" show={!!p.outcome?.length}>
              {p.outcome?.map((t) => <p key={t}>{t}</p>)}
            </Block>
            <Block title="Built with" show={!!p.stack?.length}>
              <ul className="pills">{p.stack?.map((s) => <li className="pill" key={s}>{s}</li>)}</ul>
            </Block>
          </div>

          {(p.links?.live || p.links?.github) && (
            <div className="cs__links">
              {p.links.live && <a className="btn" href={p.links.live} target="_blank" rel="noreferrer">View live →</a>}
              {p.links.github && <a className="btn" href={p.links.github} target="_blank" rel="noreferrer">GitHub →</a>}
            </div>
          )}

          {next.slug !== p.slug && (
            <Link href={`/work/${next.slug}`} className="next-proj" data-reveal>
              <span>Next project</span>
              <strong>{next.title} →</strong>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
