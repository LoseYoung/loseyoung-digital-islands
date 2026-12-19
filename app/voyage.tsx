"use client";

import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PLAY_EVENT } from "./play/runtime";
import { islands, sceneUrl } from "./islands";
import { Brand, Icon } from "./icons";
import CatalogueMotion from "./catalogue-motion";
import SeaSound from "./sea-sound";
import StarSkipping from "./star-skipping";
import Seascape from "./seascape";

const FluidCursor = lazy(() => import("./fluid-cursor"));
const subscribe = () => () => {};
const sections = [["top", "Islands"], ["islands", "Playground"], ["about", "About"]] as const;

export default function Voyage() {
  const [current, select] = useState(0);
  const [visited, setVisited] = useState(false);
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string>("top");
  const [launched, setLaunched] = useState<string[]>([]);
  const menu = useRef<HTMLButtonElement>(null);
  const touch = useRef<{x: number; y: number} | null>(null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const island = islands[current];

  const move = (step: number) => select(i => (i + step + islands.length) % islands.length);

  useEffect(() => {
    const links = sections.map(([id]) => document.getElementById(id)!);
    const update = () => {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const active = links.filter(element => element.getBoundingClientRect().top <= innerHeight * .4);
      if (scrollY > innerHeight * .3 && matchMedia("(pointer: fine)").matches) setVisited(true);
      setSection(bottom ? "about" : active.at(-1)?.id ?? "top");
    };
    const navigate = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (open) menu.current?.focus();
        setOpen(false); return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || open ||
          scrollY > innerHeight * .5 || document.querySelector("dialog[open]") ||
          (event.target instanceof HTMLElement && event.target.closest("input,select,textarea,[contenteditable]"))) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }
    };
    const remember = (event: Event) => {
      const id = (event as CustomEvent).detail;
      if (id === "star") return;
      setLaunched(list => list.includes(id) ? list : list.concat(id));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("keydown", navigate);
    window.addEventListener(PLAY_EVENT, remember);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", navigate);
      window.removeEventListener(PLAY_EVENT, remember);
    };
  }, [open]);

  const launch = () => {
    const target = document.getElementById(island.id);
    target?.querySelector<HTMLButtonElement>(".cover-launch")?.click();
  };

  return <>
    {visited && <Suspense fallback={null}><FluidCursor /></Suspense>}
    <header className="masthead" data-solid={section !== "top" || open}>
      <div className="shell head-inner">
        <Brand />
        <nav id="navigation" aria-label="主导航" data-open={open} lang="en">
          {sections.map(([id, label]) =>
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)} aria-current={section === id ? "location" : undefined}>{label}</a>
          )}
        </nav>
        <div className="tools" hidden={!ready}>
          <SeaSound />
          <CatalogueMotion />
          <button ref={menu} type="button" className="menu" aria-expanded={open} aria-controls="navigation"
            onClick={() => setOpen(v => !v)} aria-label={open ? "关闭导航" : "打开导航"}><Icon name={open ? "close" : "more"} /></button>
        </div>
      </div>
    </header>
    <section className="hero" aria-label="数字岛屿" aria-roledescription="岛屿轮播"
      onTouchStart={event => {
        const start = event.touches[0];
        touch.current = event.touches.length === 1 && !(event.target as Element).closest("button,a")
          ? { x: start.clientX, y: start.clientY } : null;
      }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const end = event.changedTouches[0], dx = end.clientX - touch.current.x;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - touch.current.y) * 1.5) move(dx < 0 ? 1 : -1);
        touch.current = null;
      }} onTouchCancel={() => { touch.current = null; }} onClick={() => setOpen(false)}>
      <Seascape current={current} />
      <StarSkipping />
      <div className="hero-main shell">
        <div aria-live="polite" aria-atomic="true" className="feature">
          <div className="identity" key={island.id}>
            <p className="kicker"><span className="star-rule"><Icon name="star" size={15} /></span>{island.label}<span className="slash">/</span><span lang="en">{island.category}</span></p>
            <h1 lang="en" className={island.id}>{island.title[0]}{island.name.includes(" ") && " "}<em>{island.title[1]}</em></h1>
            <p className="intro">{island.description}</p>
          </div>
        </div>
        <div className="hero-actions">
          <a className="sail" href={island.url} target="_blank" rel="noopener noreferrer" aria-label={`${island.name} · 在新标签页打开`}>
            <Icon name="compass" size={21}/>进入岛屿
          </a>
          <button className="sample" type="button" hidden={!ready} onClick={launch} aria-controls={`play-${island.id}`}>
            <span><Icon name="play" size={17} /></span>{launched.includes(island.id) ? "继续" : "试玩"}{island.experiment}
          </button>
        </div>
      </div>
      <div className="deck shell" role="group" aria-label="选择岛屿">
        <button type="button" className="step" hidden={!ready} onClick={() => move(-1)} aria-label="上一座岛屿"><Icon name="previous"/></button>
        <div className="stops" style={{ "--index": current } as React.CSSProperties}>
          {islands.map((item, i) =>
            <a className="stop" href={`#${item.id}`} key={item.id} aria-label={`${item.name} · ${item.label}`} aria-current={current === i ? "true" : undefined}
              onClick={e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                select(i);
              }}>
              <span className="track"><Icon name="star" size={12}/></span>
              <span className="thumb"><img src={sceneUrl(item.id)} width="1672" height="941" alt="" decoding="async" /></span>
              <span className="stop-info"><span lang="en">{item.id === "faerie" ? item.title[0] : item.name}</span><span>{item.label}</span></span>
            </a>
          )}
        </div>
        <button className="step" hidden={!ready} type="button" onClick={() => move(1)} aria-label="下一座岛屿"><Icon name="next"/></button>
      </div>
    </section>
  </>;
}
