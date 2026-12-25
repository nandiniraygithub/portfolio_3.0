/**
 * One-page, high-level explainer of how a device-monitoring system works.
 * Deliberately generic: the ideas only, with no endpoints, data models, infrastructure,
 * credentials handling, intervals or vendor names from the real system.
 * The diagram animates with CSS only and pauses for visitors who prefer reduced motion.
 */
const facts = [
  {
    n: "01",
    title: "Devices check in, the server never reaches in",
    body: "Every device sends a tiny \"I'm alive\" message on a schedule. The same message carries anything waiting for that device, so no inbound connections are needed.",
  },
  {
    n: "02",
    title: "Status is derived, not declared",
    body: "A device is online or offline based on how recently it checked in. Nobody sets the status by hand, so it can't go stale.",
  },
  {
    n: "03",
    title: "Big requests never block",
    body: "A \"scan everything\" click only records the request. Each device picks it up on its next check-in, so a large fleet never runs inside one web request.",
  },
  {
    n: "04",
    title: "Outages are survivable",
    body: "Unsent results wait on the device and unsent requests wait on the server. Either side can drop off and nothing is lost when it returns.",
  },
  {
    n: "05",
    title: "People decide what changes mean",
    body: "The system notices that something changed and records it. A person reviews it and decides what it means.",
  },
];

export default function AssetMonitorExplainer() {
  return (
    <section className="kx am" data-reveal aria-labelledby="am-title">
      <p className="eyebrow">How it works · one page</p>
      <h2 id="am-title" className="kx__title">A fleet of devices that report in, and a dashboard that always knows who's alive</h2>
      <p className="kx__lead">
        A simplified view of the idea behind the device-monitoring work. It leaves out the internal details
        on purpose and shows only the shape of the system.
      </p>

      <figure className="kx__fig">
        <svg
          viewBox="0 0 800 380"
          role="img"
          aria-label="Animated diagram. A laptop and a tablet send regular check-in messages to a central server. The server sends a waiting request back on the next check-in. A dashboard on the right shows each device as online, and the tablet periodically goes offline and comes back."
        >
          {/* links */}
          <g className="am__links" fill="none" strokeWidth="3" strokeLinecap="round">
            <path d="M 236 120 L 336 176" />
            <path d="M 236 280 L 336 204" className="am__link--tablet" />
            <path d="M 464 190 L 560 190" />
          </g>

          {/* devices */}
          <g className="am__dev">
            <rect x="40" y="82" width="196" height="76" rx="12" />
            <rect x="52" y="94" width="172" height="46" rx="6" className="kx__screen" />
            <text x="138" y="182" textAnchor="middle">Laptop</text>
          </g>
          <g className="am__dev am__dev--tablet">
            <rect x="40" y="244" width="196" height="76" rx="12" />
            <rect x="52" y="256" width="172" height="46" rx="6" className="kx__screen" />
            <text x="138" y="344" textAnchor="middle">Tablet</text>
          </g>

          {/* server */}
          <g className="am__server">
            <rect x="336" y="150" width="128" height="80" rx="14" />
            <line x1="352" y1="176" x2="448" y2="176" />
            <line x1="352" y1="190" x2="448" y2="190" />
            <line x1="352" y1="204" x2="448" y2="204" />
            <text x="400" y="262" textAnchor="middle">Server</text>
          </g>

          {/* dashboard */}
          <g className="am__dash">
            <rect x="560" y="110" width="200" height="160" rx="14" />
            <text x="660" y="140" textAnchor="middle" className="am__dashtitle">Dashboard</text>
            <line x1="576" y1="152" x2="744" y2="152" />
            <circle cx="586" cy="182" r="6" className="am__dot am__dot--on" />
            <text x="602" y="187" className="am__row">Laptop</text>
            <text x="744" y="187" textAnchor="end" className="am__state am__state--on">online</text>
            <circle cx="586" cy="228" r="6" className="am__dot am__dot--tablet-on" />
            <circle cx="586" cy="228" r="6" className="am__dot am__dot--tablet-off" />
            <text x="602" y="233" className="am__row">Tablet</text>
            <text x="744" y="233" textAnchor="end" className="am__state am__state--tablet-on">online</text>
            <text x="744" y="233" textAnchor="end" className="am__state am__state--tablet-off">offline</text>
          </g>

          {/* messages */}
          <circle className="am__pkt am__pkt--laptop" cx="236" cy="120" r="7" />
          <circle className="am__pkt am__pkt--tablet" cx="236" cy="280" r="7" />
          <circle className="am__req" cx="336" cy="176" r="7" />
          <circle className="am__pkt am__pkt--dash" cx="464" cy="190" r="6" />
        </svg>
        <figcaption>
          Devices check in on a loop. The tablet drops off and the dashboard notices by itself, then it comes back.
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
