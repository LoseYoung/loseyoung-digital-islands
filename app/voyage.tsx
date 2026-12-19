"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { islands, sceneUrl } from "./islands";
import { Brand, Compass, Icon } from "./icons";
import { Emblem } from "./instrument";
import { Panorama, charts, courses, portrait } from "./cartography";
import CatalogueMotion from "./catalogue-motion";
import SeaSound from "./sea-sound";
import StarSkipping from "./star-skipping";

const subscribe = () => () => {};
const watchAspect = (notify: () => void) => {
  const ratio = matchMedia(portrait);
  ratio.addEventListener("change", notify);
  return () => ratio.removeEventListener("change", notify);
};
const home = { z:1, x:0, y:0 };
const moves = [1, 1.45, 2, 2.6];

function fit(x:number, y:number, z:number) {
  const bound = (v:number) => Math.min(0, Math.max(100 - z*100, v));
  return {x:bound(x), y:bound(y), z};
}

function Directory({ close, choose }:{ close:()=>void; choose:(i:number)=>void }) {
  const [preview, show] = useState(0);
  return <>
    <div className="index-art" aria-hidden="true">
      {islands.map(({id},i) => <img src={sceneUrl(id)} key={id} alt="" data-current={i===preview} />)}
    </div>
    <div className="index-copy">
      <header><span>群岛目录</span><button aria-label="关闭目录" onClick={close}><Icon name="close" size={26}/></button></header>
      <nav aria-label="岛屿目录">
        {islands.map(({id, name, label},i) => <a href={"#"+id} key={id} onFocus={() => show(i)} onPointerEnter={() => show(i)}
          data-current={i===preview} onClick={e => {e.preventDefault(); close(); choose(i);}}>
          <Emblem id={id}/><span><b lang="en">{name}</b><small>{label}</small></span><Icon name="arrow" size={25}/>
        </a>)}
      </nav>
      <a className="index-play" href="#islands" onClick={close}>互动展厅 <Icon name="down" size={18}/></a>
    </div>
  </>;
}

export default function Voyage() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const tall = useSyncExternalStore(watchAspect, () => matchMedia(portrait).matches, () => false);
  const [selected, select] = useState<number | null>(null);
  const [view, setView] = useState(home);
  const [quiet,setQuiet] = useState(false);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<number | null>(null);
  const drag = useRef<{x:number;y:number;id:number;start:typeof home} | null>(null);
  const touch = useRef<{x:number;y:number} | null>(null);
  const moved = useRef(false);
  const atlas = useRef<HTMLDivElement>(null);
  const active = selected !== null;
  const island = selected === null ? null : islands[selected];
  const chart = charts[tall ? 1 : 0];
  const [cx, cy] = chart[selected ?? 0].close;
  const west = cx < 50;
  // 特写优先给建筑留出空间，文字随岛的位置换边。竖屏统一把动作放在拇指可及的下部。
  const scale = tall ? 1.92 : 1.77;
  const focused = fit((tall ? 50 : west ? 32 : 68)-cx*scale,(tall ? 33 : 49)-cy*scale,scale);
  // 最南端的港湾允许越过画面底边，超出部分落在下方实色的文字区。
  const camera = !active ? view : tall && selected === 3 ? {...focused, y:31-cy*scale} : focused;
  const zoom = (step:number) => {
    const z = moves[Math.min(moves.length - 1, Math.max(0, moves.indexOf(view.z)+step))];
    setView(fit(50+(view.x-50)*z/view.z,50+(view.y-50)*z/view.z,z));
  };
  const reset = () => { select(null); setView(home); setQuiet(false); };
  const choose = (i:number) => {
    setQuiet(false);
    select((i + islands.length) % islands.length);
    if (window.scrollY > 0) window.scrollTo({top:0, behavior:"instant"});
  };
  const cycle = (step:number) => choose((selected ?? (step===1 ? -1 : 0)) + step);
  const begin = (e:PointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (active && e.pointerType==="touch") touch.current=e.isPrimary ? {x:e.clientX,y:e.clientY} : null;
    if (active || view.z===1 || e.button!==0 || !e.isPrimary) return;
    drag.current = { x:e.clientX, y:e.clientY, id:e.pointerId, start:view };
  };
  const pan = (e:PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId!==d.id) return;
    const dx=e.clientX-d.x, dy=e.clientY-d.y;
    if (!moved.current && Math.hypot(dx,dy)<6) return;
    if (!moved.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      moved.current = true; setDragging(true);
    }
    setView(fit(d.start.x+100*dx/e.currentTarget.clientWidth, d.start.y+100*dy/e.currentTarget.clientHeight,d.start.z));
  };
  const end = () => { drag.current=null; setDragging(false); touch.current=null; };
  const finish = (e:PointerEvent<HTMLDivElement>) => {
    if (active && touch.current) {
      const dx = e.clientX-touch.current.x, dy = e.clientY-touch.current.y;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.6)) {
        moved.current=true;
        cycle(dx<0 ? 1 : -1);
      }
    }
    end();
  };
  // 横甩后 Chrome 可能把下一次轻触当作停止惯性滚动。只接管明确的横向切岛，
  // 保留竖向页面滚动和多指缩放。
  useEffect(() => {
    const node = atlas.current;
    if (!active || !node) return;
    const swipe = (event: TouchEvent) => {
      const start = touch.current;
      if (!start || event.touches.length !== 1 || !event.cancelable) return;
      const point = event.touches[0];
      if (Math.abs(point.clientX-start.x)>Math.max(8, Math.abs(point.clientY-start.y)*1.6)) event.preventDefault();
    };
    node.addEventListener("touchmove", swipe, {passive:false});
    return () => node.removeEventListener("touchmove", swipe);
  }, [active]);
  useEffect(() => {
    const handle = (event:KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || document.querySelector("dialog[open]") || window.scrollY > innerHeight*.55 ||
          (event.target instanceof HTMLElement && event.target.closest("input,select,textarea,[contenteditable]"))) return;
      if (event.key==="Escape") reset();
      if (event.key==="ArrowLeft" || event.key==="ArrowRight") {
        event.preventDefault(); cycle(event.key==="ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });
  useEffect(() => {
    if (selected !== null) document.querySelector<HTMLElement>(".sail")?.focus({preventScroll:true});
    else if (previous.current !== null) atlas.current?.querySelectorAll<HTMLElement>(".pin")[previous.current]?.focus({preventScroll:true});
    previous.current=selected;
  }, [selected]);
  useEffect(() => {
    if (!quiet) return;
    document.querySelector<HTMLElement>(".exit-view")?.focus({preventScroll:true});
    return () => document.querySelector<HTMLElement>(".clear-view")?.focus({preventScroll:true});
  }, [quiet]);
  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow="hidden";
    return () => {document.documentElement.style.overflow=previousOverflow;};
  }, [open]);
  const launch = () => {
    if (!island) return;
    reset();
    document.getElementById(island.id)?.querySelector<HTMLButtonElement>(".cover-launch")?.click();
  };
  return <section className="hero" aria-label="数字岛屿" data-island={island?.id} data-quiet={quiet} data-detail={active} data-west={west} data-zoomed={view.z>1}>
    <header className="masthead" inert={quiet}>
      <div onClick={reset}><Brand /></div>
      <div className="tools" hidden={!ready}>
        <SeaSound/><CatalogueMotion/>
        <button className="menu" aria-haspopup="dialog" aria-label="打开群岛目录" onClick={() => setOpen(true)}>
          <span>目录</span><Icon name="more" size={24}/>
        </button>
      </div>
    </header>
    <div className="map-title">
      <h1 lang="en">Digital <em>Islands</em></h1>
      <div className="nameplate">数字岛屿</div>
    </div>
    <div className="world-map" ref={atlas} data-dragging={dragging}
      onPointerDown={begin} onPointerMove={pan} onPointerUp={finish} onPointerCancel={end} onLostPointerCapture={end}
      onClick={e => { if (moved.current && e.detail) return; if (active) reset(); }}>
      <div className="atlas-camera" style={{ transform:`translate(${camera.x}%,${camera.y}%) scale(${camera.z})`, "--inverse":1/camera.z } as CSSProperties}>
        <Panorama />
        <div className="map-choices" inert={active || quiet}>
          {islands.map(({id,label,name}, i) =>
            <div className="location" key={id} data-place={id}>
              <svg className="approach" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                <path d={courses[0][i]} className="wide"/>
                <path d={courses[1][i]} className="tall"/>
              </svg>
              <svg className="terrain" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {charts.map((c,k)=><polygon key={k} className={k===0?"wide":"tall"} points={c[i].outline}
                  onClick={() => {if (!moved.current) choose(i);}} />)}
              </svg>
              <a className="pin" href={"#"+id} aria-label={"探索"+label} data-id={id} draggable={false}
                style={{"--px":charts[0][i].pin[0]+"%","--py":charts[0][i].pin[1]+"%","--mx":charts[1][i].pin[0]+"%","--my":charts[1][i].pin[1]+"%"} as CSSProperties}
                onClick={e=>{ e.preventDefault(); if (!moved.current || e.detail===0) choose(i); }}>
                <span className="pin-symbol"><Emblem id={id}/></span>
                <span className="pin-name">{label}<small lang="en">{name}</small></span>
              </a>
            </div>)}
        </div>
      </div>
    </div>
    <div className="map-edges" aria-hidden="true"/>
    <div className="map-trim" inert={active || quiet}>
      {view.z===1 && <StarSkipping/>}
      <div className="map-bottom">
        <div className="wind"><Compass/><span hidden={!ready}>{view.z>1 ? "拖动查看海图" : "选择岛屿探索"}</span></div>
        <a className="descend" href="#islands"><span>互动展厅</span><Icon name="down" size={19}/></a>
        <div className="map-controls" hidden={!ready}>
          <button className="zoom-out" title="缩小" aria-label="缩小" disabled={view.z===1} onClick={()=>zoom(-1)}><Icon name="minus"/></button>
          <button className="zoom-in" title="放大" aria-label="放大" disabled={view.z===moves.at(-1)} onClick={()=>zoom(1)}><Icon name="plus"/></button>
          {view.z>1 ? <button className="reset-map" title="重置海图" aria-label="重置海图" onClick={reset}><Icon name="focus" size={19}/></button>
            : <button className="clear-view" title="隐藏界面，观赏海景" aria-label="隐藏界面，观赏海景" onClick={()=>setQuiet(true)}><Icon name="expand" size={18}/></button>}
        </div>
      </div>
    </div>
    {quiet && <button className="exit-view" title="显示界面" aria-label="显示界面" onClick={reset}><Icon name="close"/></button>}
    {island && <section className="landfall" aria-label={island.label}>
      <button className="back-map" onClick={reset}><Icon name="back"/>返回海图</button>
      <div className="detail" key={island.id} aria-live="polite">
        <div className="island-category"><Emblem id={island.id}/><span lang="en">{island.category}</span></div>
        <h2>{island.label}</h2><p lang="en">{island.name}</p>
        <div className="arrive">
          <a className="sail" href={island.url} target="_blank" rel="noopener noreferrer" aria-label={`进入岛屿 · ${island.label} · 在新标签页打开`}>进入岛屿<Icon name="north" size={18}/></a>
          <button className="sample" onClick={launch}><Icon name="play" size={15}/>试玩{island.experiment}</button>
        </div>
      </div>
      <div className="island-turn">
        <button className="go-prev" aria-label="上一座岛" onClick={()=>cycle(-1)}><Icon name="back" /></button>
        <span>0{(selected ?? 0)+1}<i/>04</span>
        <button className="go-next" aria-label="下一座岛" onClick={()=>cycle(1)}><Icon name="arrow"/></button>
      </div>
    </section>}
    <dialog className="directory" aria-label="群岛目录" ref={dialog} onClose={()=>setOpen(false)}>
      {open && <Directory close={()=>dialog.current?.close()} choose={choose}/>}
    </dialog>
  </section>;
}
