/**
 * One-page, high-level explainer of the AI Driver, a quiet assistant for live sales pitches.
 * Deliberately generic: the ideas only, with no client or project names, metrics, limits or roadmap.
 * The diagram animates with CSS only and pauses for visitors who prefer reduced motion.
 */
const facts = [
  {
    n: "01",
    title: "It listens and watches",
    body: "During a pitch it follows the conversation and knows which part of the sales app is open.",
  },
  {
    n: "02",
    title: "It spots the moment",
    body: "A question nobody asked, a need the buyer just stated, a selling point not yet mentioned, or an objection.",
  },
  {
    n: "03",
    title: "One small card",
    body: "The relationship manager gets a short text prompt on the tablet, and decides whether to use it.",
  },
  {
    n: "04",
    title: "Silence is a valid answer",
    body: "Facts come only from approved information. With nothing reliable to say, it shows nothing.",
  },
];

export default function AiDriverExplainer() {
  return (
    <section className="kx ad" data-reveal aria-labelledby="ad-title">
      <p className="eyebrow">How it works · one page</p>
      <h2 id="ad-title" className="kx__title">A quiet second pair of ears for a live sales pitch</h2>
      <p className="kx__lead">
        The AI Driver sits on the sales tablet. It never speaks and never puts anything on the buyer&rsquo;s
        screen. Here is the idea in one picture.
      </p>

      <figure className="kx__fig">
        <svg
          viewBox="0 0 800 400"
          role="img"
          aria-label="Animated diagram. A buyer asks a question. It travels to the relationship manager's tablet, is checked against approved information, and a small card slides in on the tablet while the buyer's TV stays unchanged. A second question has no approved answer, so no card is shown."
        >
          {/* links */}
          <g className="ad__links" fill="none" strokeWidth="3" strokeLinecap="round">
            <path d="M 240 112 L 300 148" />
            <path d="M 400 278 L 400 310" />
          </g>

          {/* what the buyer says */}
          <g className="ad__say ad__say--ask">
            <rect x="30" y="50" width="230" height="56" rx="18" />
            <text x="145" y="83" textAnchor="middle">“Is there a clubhouse?”</text>
          </g>
          <g className="ad__say ad__say--unknown">
            <rect x="30" y="50" width="230" height="56" rx="18" />
            <text x="145" y="83" textAnchor="middle">“What about resale?”</text>
          </g>
          <text x="145" y="132" textAnchor="middle" className="ad__label">Buyer</text>

          {/* tablet */}
          <g className="ad__tablet">
            <rect x="250" y="150" width="300" height="128" rx="18" />
            <rect x="262" y="162" width="276" height="104" rx="10" className="kx__screen" />
          </g>
          <g className="ad__listen">
            <rect x="282" y="202" width="6" height="24" rx="3" />
            <rect x="296" y="192" width="6" height="44" rx="3" />
            <rect x="310" y="206" width="6" height="16" rx="3" />
          </g>
          <g className="ad__card">
            <rect x="334" y="178" width="188" height="72" rx="10" />
            <text x="350" y="204" className="ad__cardtitle">SAY THIS</text>
            <text x="350" y="230" className="ad__cardbody">Clubhouse + pool deck</text>
          </g>
          <g className="ad__quiet">
            <text x="428" y="220" textAnchor="middle">stays silent</text>
          </g>

          {/* approved information */}
          <g className="ad__store">
            <rect x="290" y="310" width="220" height="56" rx="14" />
            <text x="400" y="344" textAnchor="middle">Approved information</text>
          </g>

          {/* TV */}
          <g className="ad__tv">
            <rect x="590" y="50" width="180" height="112" rx="10" />
            <rect x="602" y="62" width="156" height="88" rx="4" className="kx__screen" />
            <rect x="630" y="112" width="22" height="30" />
            <rect x="660" y="84" width="28" height="58" />
            <rect x="696" y="100" width="22" height="42" />
          </g>
          <text x="680" y="188" textAnchor="middle" className="ad__label">Buyer&rsquo;s TV · unchanged</text>
          <text x="232" y="219" textAnchor="end" className="ad__label">RM&rsquo;s tablet</text>

          {/* messages */}
          <circle className="ad__pkt ad__pkt--speech" cx="240" cy="112" r="8" />
          <circle className="ad__pkt ad__pkt--lookup" cx="400" cy="278" r="7" />
        </svg>
        <figcaption>
          An illustrative example. The first question gets a card; the second has no approved answer, so nothing appears.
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
