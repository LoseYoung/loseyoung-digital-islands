import { Brand, Icon } from "./icons";
import { islands, basePath } from "./islands";
import { Emblem } from "./instrument";
import Voyage from "./voyage";
import PlayableCover from "./playable-cover";

export default function Home() {
  return (
    <main id="top">
      <a className="skip-link" href="#islands">跳至互动展厅</a>
      <Voyage />
      <section id="islands" className="collection shell" aria-labelledby="gallery-title">
        <header className="gallery-heading">
          <p className="legend">互动展厅</p>
          <h2 id="gallery-title" lang="en">Island <em>Playground</em></h2>
        </header>
        <div className="island-grid">
          {islands.map(island => (
            <article id={island.id} key={island.id} className="island-entry" aria-label={island.label}>
              <PlayableCover island={island} basePath={basePath} />
              <div className="island-copy">
                <Emblem id={island.id}/>
                <div>
                  <h3>{island.experiment}</h3>
                  <p>{island.hint}</p>
                  <a className="island-caption" href={island.url} target="_blank" rel="noopener noreferrer"
                    aria-label={`${island.name} · 在新标签页打开`} lang="en">{island.name}<Icon name="link"/></a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <footer className="site-footer shell">
        <Brand />
        <span lang="en">© 2026 LoseYoung</span>
        <a className="top-link" href="#top">回到海面</a>
      </footer>
    </main>
  );
}
