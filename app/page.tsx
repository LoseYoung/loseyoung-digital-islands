import { Brand, Icon } from "./icons";
import { islands, basePath } from "./islands";
import Voyage from "./voyage";
import PlayableCover from "./playable-cover";

export default function Home() {
  return (
    <main id="top">
      <a className="skip-link" href="#islands">跳至互动目录</a>
      <Voyage />
      <section id="islands" className="collection shell" aria-labelledby="gallery-title">
        <header className="gallery-heading">
          <div>
            <p className="kicker" lang="en"><Icon name="star" size={14} /> Interactive collection</p>
            <h2 id="gallery-title" lang="en">Island <em>Playground</em></h2>
          </div>
          <p>四座岛，四种玩法。<br />随时收起，回来接着玩。</p>
        </header>
        <div className="island-grid">
          {islands.map((island) => (
            <article id={island.id} key={island.id} className="island-entry" aria-label={island.label}>
              <PlayableCover island={island} basePath={basePath} />
              <div className="island-copy">
                <div>
                  <h3>{island.experiment}</h3>
                  <p>{island.hint}</p>
                </div>
                <a className="island-caption" href={island.url} target="_blank" rel="noopener noreferrer"
                  aria-label={`${island.name} · 在新标签页打开`}>
                  {island.label} <Icon name="link" size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="about" id="about" aria-labelledby="note-title">
        <div className="shell">
          <p className="kicker" lang="en"><Icon name="star" size={14} /> About the islands</p>
          <h2 id="note-title" lang="en">Somewhere between<br />real and <em>imagined.</em></h2>
          <p>我是 LoseYoung。照片里有我走过的地方，<br className="wide-break" />游戏里有我想象的世界，还有些旅程，刚刚画在纸上。<br className="wide-break" />我把它们放在同一片海上，叫作「数字岛屿」。</p>
        </div>
      </section>
      <footer className="site-footer shell">
        <Brand />
        <span lang="en">© 2026 LoseYoung</span>
        <a className="top-link" href="#top">回到海面 <Icon name="up" size={16} /></a>
      </footer>
    </main>
  );
}
