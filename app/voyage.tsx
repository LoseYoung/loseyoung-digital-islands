"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PLAY_EVENT } from "./play/runtime";
import { islands, sceneUrl } from "./islands";
import { Brand, Icon } from "./icons";
import { Horizon } from "./instrument";
import CatalogueMotion from "./catalogue-motion";
import SeaSound from "./sea-sound";
import StarSkipping from "./star-skipping";
import Seascape from "./seascape";

const subscribe = () => () => {};

export default function Voyage() {
  const [current, select] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [solid, setSolid] = useState(false);
  const [launched, setLaunched] = useState<string[]>([]);
  const menu = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLButtonElement>(null);
  const touch = useRef<{x: number; y: number} | null>(null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const island = islands[current];

  const move = (step: number) => select(i => (i + step + islands.length) % islands.length);

  useEffect(() => {
    const update = () => setSolid(scrollY > 50);
    const navigate = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || scrollY > innerHeight * .5 ||
          document.querySelector("dialog[open]") ||
          (event.target instanceof HTMLElement && event.target.closest("input,select,textarea,[contenteditable]"))) return;
      if (event.key === "Escape") setQuiet(false);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }
    };
    const remember = (event: Event) => {
      const id = (event as CustomEvent).detail;
      if (id !== "star") setLaunched(list => list.includes(id) ? list : list.concat(id));
    };
    update();
    window.addEventListener("scroll", update, { passive:true });
    window.addEventListener("keydown", navigate);
    window.addEventListener(PLAY_EVENT, remember);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", navigate);
      window.removeEventListener(PLAY_EVENT, remember);
    };
  }, []);

  useEffect(() => {
    if (!quiet) return;
    window.scrollTo({ top:0, behavior:"instant" });
    document.querySelector<HTMLButtonElement>(".return-view")?.focus({ preventScroll:true });
    return () => view.current?.focus({ preventScroll:true });
  }, [quiet]);

  const launch = () => document.getElementById(island.id)?.querySelector<HTMLButtonElement>(".cover-launch")?.click();
  const closeMenu = () => menu.current?.close();

  return <>
    <header className="masthead" data-solid={solid} inert={quiet}>
      <div className="shell head-inner">
        <Brand />
        <div className="tools" hidden={!ready}>
          <SeaSound />
          <CatalogueMotion />
          <button type="button" className="view-toggle" ref={view} aria-label="纯观景模式" title="纯观景模式" onClick={() => setQuiet(true)}>
            <Icon name="focus" size={20}/>
          </button>
          <button type="button" className="menu" aria-haspopup="dialog" aria-controls="navigation"
            onClick={() => menu.current?.showModal()} aria-label="打开导航">
            <span>目录</span><Icon name="more" size={26}/>
          </button>
        </div>
      </div>
    </header>
    <dialog ref={menu} className="directory" id="navigation" aria-label="岛屿目录" onClick={e => { if(e.target===e.currentTarget) closeMenu(); }}>
      <div className="shell">
        <header><span>岛屿目录</span><button aria-label="关闭导航" onClick={closeMenu}><Icon name="close" size={26}/></button></header>
        <nav aria-label="主导航">
          {islands.map((item,i) => <a key={item.id} href="#top" onClick={() => { select(i); closeMenu(); }} aria-current={current===i ? "true":undefined}>
            <img src={sceneUrl(item.id)} alt="" width={1672} height={941} loading="lazy"/>
            <span lang="en">{item.name}</span><small>{item.label}</small>
          </a>)}
          <a href="#islands" onClick={closeMenu}><Icon name="play"/><span lang="en">Playground</span><small>互动展厅</small></a>
        </nav>
      </div>
    </dialog>
    <section className="hero" data-quiet={quiet} aria-label="数字岛屿" aria-roledescription="岛屿轮播"
      onTouchStart={event => {
        const start = event.touches[0];
        touch.current = event.touches.length === 1 && !(event.target as Element).closest("button,a,.deck")
          ? { x: start.clientX, y: start.clientY } : null;
      }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const end = event.changedTouches[0], dx = end.clientX - touch.current.x;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - touch.current.y) * 1.5) move(dx < 0 ? 1 : -1);
        touch.current = null;
      }} onTouchCancel={() => { touch.current = null; }}>
      <Seascape current={current} />
      <button type="button" className="return-view" hidden={!quiet} onClick={() => setQuiet(false)} aria-label="退出观景模式" title="退出观景模式"><Icon name="close"/></button>
      <div className="exhibit" inert={quiet}>
        <button type="button" className="lunar-switch" hidden={!ready} onClick={() => move(1)}
          aria-label={`转动星盘，切换到${islands[(current+1)%islands.length].label}`}>
          <span>切换岛屿</span>
        </button>
        <StarSkipping />
        <div className="hero-main shell">
          <div aria-live="polite" aria-atomic="true" className="feature">
            <div className="identity" key={island.id}>
              <p className="legend">{island.label}<span lang="en">{island.category}</span></p>
              <h1 lang="en" className={island.id}>{island.title[0]}{island.name.includes(" ") && " "}<em>{island.title[1]}</em></h1>
            </div>
          </div>
          <div className="hero-actions">
            <a className="sail" href={island.url} target="_blank" rel="noopener noreferrer" aria-label={`${island.name} · 在新标签页打开`}>
              <Icon name="compass" size={20}/>进入岛屿
            </a>
            <button className="sample" type="button" hidden={!ready} onClick={launch} aria-controls={`play-${island.id}`}>
              <Icon name="play" size={15}/>{launched.includes(island.id) ? "继续" : "试玩"}{island.experiment}
            </button>
          </div>
        </div>
        <Horizon current={current} select={select} ready={ready}/>
        <a className="explore" href="#islands"><span className="scroll-thread"/>互动展厅</a>
      </div>
    </section>
  </>;
}
