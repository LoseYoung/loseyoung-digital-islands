"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { islands, type Island } from "./islands";
import { Icon } from "./icons";

const engravings = {
  photos: <>
    <path d="M22 51h20m-16-3 3-27h6l3 27m-9-24h6m-7 11 8-4m-9 12 10-5M27 21v-8l5-4 5 4v8zm0-8h10m-5-7V3M20 14l-11-3m11 7H5m15 4-9 3m33-11 11-3m-11 7h15m-15 4 9 3"/>
    <path d="M7 54q6-3 12 0t12 0 12 0 12 0M14 59q4-2 9 0t10 0 10 0 8 0"/>
    <path strokeWidth="3" d="M32 17v1"/>
  </>,
  faerie: <>
    <path d="M12 52C6 29 18 17 32 6c15 12 26 23 20 46M21 55V35q1-12 11-18 10 6 11 18v20m-28 1V36q0-12 17-26 17 14 17 26v20M7 55h15m20 0h15M25 59h14"/>
    <path d="M36 29a7 7 0 1 1-9 8 7 7 0 0 0 9-8ZM15 44l-9-7m43 11 9-9M10 40v-7m43 11 1-8M32 12V3"/>
  </>,
  gridwake: <>
    <path d="M7 53 16 49V32l7-6v23l4-2V15l5-7 5 7v32l4 2V26l7 6v17l9 4zM32 3v42M19 36v9m26-9v9m-29 12h32m-22 4h12"/>
    <path d="M24 13A19 19 0 0 0 13 34m38 0a19 19 0 0 0-11-21M17 12l-3-4m33 4 3-4M11 20l-5-3m47 3 5-3"/>
  </>,
  roamisle: <>
    <path d="M6 45q24 5 52-1l-9 8H16zm30 0V6M32 12C26 23 19 33 9 41l23-1zm8 6q10 10 13 22H40zM19 38l10-14M36 9l-9-2 9-3M8 56q6-3 12 0t12 0 12 0 12 0M21 61q5-2 10 0t11 0"/>
    <path d="m18 13 1.4 4.5L24 19l-4.6 1.5L18 25l-1.6-4.5L12 19l4.4-1.5z"/>
  </>,
};
export function Emblem({ id }: { id: Island["id"] }) {
  return <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{engravings[id]}</svg>;
}

const gem = "M0-12Q1-1 9 0 1 1 0 12-1 1-9 0-1-1 0-12Z";

// 刻度按角度排列，让月晕和外圈可以反向转动。
export function Astrolabe({ index }: { index: number }) {
  return <svg className="astrolabe" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
    <g className="wheel" style={{ transform: `rotate(${index * 90}deg)` }}>
      <circle r="124" strokeOpacity=".52" strokeWidth=".85"/>
      <circle r="151" strokeOpacity=".65" strokeWidth="1" strokeDasharray=".6 6" strokeLinecap="round"/>
      <g className="orbit">
        <circle r="142" strokeWidth=".75" strokeOpacity=".55" strokeDasharray="136 90 8 96 186 45 12 55 130 134"/>
        <circle cx="142" r="4" fill="currentColor" stroke="none"/>
        <circle cy="-142" r="6" fill="#15243a" strokeWidth="1.6"/>
        <circle cx="-142" r="3" fill="currentColor"/>
        <path d={gem} fill="currentColor" transform="rotate(42) translate(0 -142)"/>
        <path d={gem} fill="currentColor" transform="rotate(-58) translate(0 -142)"/>
      </g>
    </g>
    <g strokeOpacity=".8">
      {Array.from({ length: 60 }, (_, i) =>
        <path key={i} d={i%15===0 ? "M0-116v-28" : i%5===0 ? "M0-118v-12" : "M0-118v-4"} transform={`rotate(${i * 6})`}/>)}
    </g>
    <path d="M-200 0h89m222 0h89M0-174v55" strokeOpacity=".6"/>
    <g fill="currentColor" stroke="none">
      <path d={gem} transform="translate(-170) scale(.64)"/><path d={gem} transform="translate(170) scale(.64)"/>
      <path d={gem} transform="translate(0 -171)"/>
    </g>
  </svg>;
}

type SelectorProps = { current: number; select: (next: number) => void; ready: boolean };
const point = (fraction: number) => 11 + 96 * (fraction * 2 - 1) ** 2;
export function Horizon({ current, select, ready }: SelectorProps) {
  const pointer = useRef<{start: number; id: number; active: boolean} | null>(null);
  const position = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX-rect.left)/rect.width));
    select(Math.min(islands.length-1, Math.floor(x*islands.length)));
  };
  const n = islands.length;
  return <div className="deck" role="group" aria-label="选择岛屿">
    <button className="step" hidden={!ready} onClick={() => select((current+n-1)%n)} aria-label="上一座岛屿"><Icon name="previous"/></button>
    <div className="stops"
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || e.ctrlKey || e.metaKey) return;
        pointer.current = { start:e.clientX, id:e.pointerId, active:false };
      }}
      onPointerMove={e => {
        const drag = pointer.current;
        if (drag?.id !== e.pointerId || !e.buttons) return;
        if (!drag.active && Math.abs(e.clientX-drag.start) < 7) return;
        drag.active = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        position(e);
      }}
      onLostPointerCapture={e => { if (e.target === e.currentTarget) pointer.current = null; }}
      onPointerCancel={() => { pointer.current = null; }}
      onPointerUp={e => { if (pointer.current?.active) position(e); pointer.current = null; }}>
      <svg className="arc" viewBox="0 0 1000 124" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="arc-light">
            <stop stopColor="currentColor" stopOpacity="0"/><stop offset=".18" stopColor="currentColor" stopOpacity=".6"/>
            <stop offset=".5" stopColor="currentColor"/><stop offset=".82" stopColor="currentColor" stopOpacity=".6"/>
            <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d="M0 107Q500 -85 1000 107" stroke="url(#arc-light)" vectorEffect="non-scaling-stroke"/>
        <path d="M0 115Q500 -77 1000 115" stroke="url(#arc-light)" strokeOpacity=".3" strokeWidth=".65" vectorEffect="non-scaling-stroke"/>
        <g stroke="currentColor">
          {Array.from({length:121},(_,i) => {
            const t=i/120;
            return <path key={i} opacity={Math.min(1, t*9, (1-t)*9)*.58} vectorEffect="non-scaling-stroke"
              d={`M${(t*1000).toFixed(2)} ${(point(t)-4).toFixed(2)} l${((t-.5)*5).toFixed(2)} -${i%10===0?17:i%5===0?10:4}`}/>;
          })}
        </g>
      </svg>
      <span className="pole"><Icon name="star" size={16}/></span>
      <span className="indicator" aria-hidden="true" style={{
        left: ((current + .5)/n * 100) + "%",
        "--height": (point((current+.5)/n)/124*100) + "%",
      } as CSSProperties}><Icon name="star" size={13}/></span>
      {islands.map((island, i) => <a key={island.id} className="stop" href={`#${island.id}`} draggable={false}
        aria-current={current===i?"true":undefined} aria-label={`${island.label} · ${island.name}`}
        style={{ "--height": (point((i+.5)/n)/124*100) + "%" } as CSSProperties}
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          select(i);
        }}>
        <span className="seal"><Emblem id={island.id}/></span>
        <span>{island.label}</span>
      </a>)}
    </div>
    <button className="step" hidden={!ready} onClick={() => select((current+1)%n)} aria-label="下一座岛屿"><Icon name="next"/></button>
  </div>;
}
