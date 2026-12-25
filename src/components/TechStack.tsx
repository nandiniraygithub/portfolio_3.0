import MacPlayer from "./mac/MacPlayer";
import Title3D from "./Title3D";

export default function TechStack() {
  return (
    <section id="stack" className="tech" data-nav="light">
      <div className="wrap">
        <div className="tech__card">
          <MacPlayer>
            <header className="tech__head">
              <p className="eyebrow">The tools I build with</p>
              <Title3D text="Tech stack" />
              <p className="tech__lead">
                Help Byte, my little robot, jump the bugs. Beat your best score and unlock a tool for every three you clear.
              </p>
            </header>
          </MacPlayer>
        </div>
      </div>
    </section>
  );
}
