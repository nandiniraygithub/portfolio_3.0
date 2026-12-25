import { profile } from "@/data/profile";

export default function Marquee() {
  const items = profile.stack;
  const row = (hidden: boolean) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {items.map((s) => (
        <li key={s}>{s}<span aria-hidden="true">✦</span></li>
      ))}
    </ul>
  );
  return (
    <section className="marquee" aria-label="Tech stack" data-nav="dark">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
