/**
 * One-page, high-level explainer of how the gallery kiosk talks to itself and to the cloud.
 * Deliberately generic: architecture and ideas only, no internal identifiers, paths, accounts or incidents.
 * The diagram animates with CSS only and is paused for visitors who prefer reduced motion.
 */
const facts = [
  {
    n: "01",
    title: "Tablet and TV talk directly",
    body: "A sales tablet finds the gallery TV over the room's own Wi-Fi and holds a live connection to it. Nothing about the meeting goes through the cloud.",
  },
  {
    n: "02",
    title: "The cloud is a phone book",
    body: "Backends handle identity, configuration, content and records. They help devices find each other, but they are not in the middle of a presentation.",
  },
  {
    n: "03",
    title: "Content works offline",
    body: "Each publish becomes an immutable, hash-verified bundle. Devices only ask whether theirs is still current, download the difference and serve it locally.",
  },
  {
    n: "04",
    title: "Wi-Fi can lie, so measure it",
    body: "A device can be connected to Wi-Fi with no real internet. The app probes connectivity itself instead of trusting the operating system's flag.",
  },
];

export default function KioskExplainer() {
  return (
    <section className="kx" data-reveal aria-labelledby="kx-title">
      <p className="eyebrow">How it works · one page</p>
      <h2 id="kx-title" className="kx__title">A tablet that finds a TV, and keeps working when the Wi-Fi lies</h2>
      <p className="kx__lead">
        The gallery kiosk is two devices in one room: a sales tablet and a big-screen TV. Here is the idea
        behind how they stay in sync, in one picture.
      </p>

      <figure className="kx__fig">
        <svg
          viewBox="0 0 800 380"
          role="img"
          aria-label="Animated diagram. A tablet sends taps straight to a TV over the room's Wi-Fi. Above them, a cloud link to the internet periodically drops out while the tablet-to-TV link keeps working."
        >
          {/* cloud links */}
          <g className="kx__cloudlinks" fill="none" strokeWidth="3" strokeLinecap="round">
            <path d="M 150 175 C 150 110, 330 70, 360 70" />
            <path d="M 650 175 C 650 110, 470 70, 440 70" />
          </g>

          {/* cloud */}
          <g className="kx__cloud">
            <path d="M 330 92 a 28 28 0 0 1 8 -54 a 36 36 0 0 1 68 -6 a 30 30 0 0 1 56 22 a 26 26 0 0 1 -8 38 z" />
            <text x="400" y="74" textAnchor="middle">Cloud</text>
          </g>
          <g className="kx__offline">
            <rect x="338" y="112" width="124" height="26" rx="13" />
            <text x="400" y="130" textAnchor="middle">internet down</text>
          </g>

          {/* devices */}
          <g className="kx__dev kx__dev--tablet">
            <rect x="60" y="190" width="180" height="120" rx="16" />
            <rect x="72" y="202" width="156" height="96" rx="8" className="kx__screen" />
            <circle cx="150" cy="250" r="6" className="kx__tap" />
            <text x="150" y="338" textAnchor="middle">Sales tablet</text>
          </g>
          <g className="kx__dev kx__dev--tv">
            <rect x="560" y="190" width="180" height="104" rx="10" />
            <rect x="572" y="202" width="156" height="80" rx="4" className="kx__screen" />
            <rect x="635" y="296" width="30" height="12" rx="3" />
            <circle cx="650" cy="242" r="6" className="kx__mirror" />
            <text x="650" y="338" textAnchor="middle">Gallery TV</text>
          </g>

          {/* LAN link */}
          <line className="kx__lan" x1="248" y1="250" x2="552" y2="250" />
          <text x="400" y="278" textAnchor="middle" className="kx__lanlabel">room Wi-Fi · no internet needed</text>
          <circle className="kx__pkt kx__pkt--a" cx="248" cy="250" r="7" />
          <circle className="kx__pkt kx__pkt--b" cx="248" cy="250" r="7" />
        </svg>
        <figcaption>
          The dotted cloud links drop out on a loop. The solid tablet-to-TV link never does.
        </figcaption>
      </figure>

      <ol className="kx__facts">
        {facts.map((f) => (
          <li key={f.n}>
            <span className="kx__n">{f.n}</span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
