import { Brand, Icon } from "./icons";
import { islands, basePath } from "./islands";
import Voyage from "./voyage";
import PlayableCover from "./playable-cover";

export default function Home() {
  return (
    <main id="top">
      <a className="skip-link" href="#islands">跳至互动展厅</a>
      <Voyage />
      <section id="islands" className="collection" aria-labelledby="gallery-title">
        <header className="gallery-heading shell">
          <h2 id="gallery-title" lang="en"><em>Playground</em></h2>
          <div className="nameplate">互动展厅</div>
        </header>
        <div className="island-grid">
          {islands.map((island,index) => (
            <article id={island.id} key={island.id} className="island-entry" aria-label={island.label}>
              <PlayableCover island={island} basePath={basePath} />
              <div className="island-copy">
                <span className="cover-number" aria-hidden="true">0{index+1}</span>
                <h3>{island.experiment}</h3>
                <p>{island.hint}</p>
              </div>
              <a className="island-caption" href={island.url} target="_blank" rel="noopener noreferrer"
                aria-label={`${island.name} · 在新标签页打开`} lang="en">{island.name}<Icon name="north" size={17}/></a>
            </article>
          ))}
        </div>
      </section>
      <footer className="site-footer shell">
        <Brand />
        <span lang="en">© 2026 LoseYoung</span>
        <a className="top-link" href="#top">返回海图 <Icon name="up"/></a>
      </footer>
    </main>
  );
}
