"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { islands, sceneUrl } from "./islands";
import { motionAllowed } from "./play/runtime";
import { Astrolabe } from "./instrument";
import { beginTides } from "./tides";

export default function Seascape({ current }: { current: number }) {
  const water = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const id = islands[current].id;
  const previous = useRef(id);

  useEffect(() => {
    const canvas = water.current!, scene = stage.current!;
    const photo = scene.querySelector<HTMLImageElement>('[data-active="true"] img')!;
    const hero = scene.closest("section")!;
    // 让旧海面淡出后再更新纹理，避免换岛时海天两半不同步。
    let waiting = previous.current !== id;
    previous.current = id;
    let inView = true, lost = false;
    let stop: (() => void) | undefined;
    const sync = () => {
      const enabled = !document.hidden && inView && motionAllowed();
      scene.dataset.still = String(!enabled);
      if (!enabled || lost) {
        stop?.(); stop = undefined;
      } else if (!waiting && photo.complete && photo.naturalWidth && !stop) {
        stop = beginTides(canvas, photo, id === "roamisle" ? .125 : id === "faerie" ? .085 : .018);
      }
    };
    const change = waiting ? window.setTimeout(() => { waiting = false; sync(); }, 480) : undefined;
    const lose = (event: Event) => { event.preventDefault(); lost = true; sync(); };
    const restore = () => { lost = false; sync(); };
    const observeMotion = new MutationObserver(sync);
    observeMotion.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    const intersection = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    intersection.observe(hero);
    photo.addEventListener("load", sync);
    canvas.addEventListener("webglcontextlost", lose);
    canvas.addEventListener("webglcontextrestored", restore);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      stop?.();
      window.clearTimeout(change);
      intersection.disconnect();
      observeMotion.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
      photo.removeEventListener("load", sync);
    };
  }, [id]);

  return (
    <div className="seascape" aria-hidden="true" ref={stage}>
      <div className="panorama" data-island={id}>
        {islands.map((island, index) =>
          <div className="scene" key={island.id} data-scene={island.id} data-active={index === current}>
            <img src={sceneUrl(island.id)} width={1672} height={941} alt="" draggable={false} fetchPriority={index === 0 ? "high" : "low"}/>
            {island.id === "photos" && <div className="beacon"><i /></div>}
            {island.id === "gridwake" && <div className="signal" />}
            {island.id === "faerie" && <div className="fireflies">
              {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: (i * 43 % 100) + "%", top: (i * 29 % 100) + "%", animationDelay: -i * 1.71 + "s" }}/>)}
            </div>}
            <div className="moon-haze"/>
          </div>
        )}
        <Astrolabe index={current} />
        <div className="still-water">
          <img src={sceneUrl(id)} alt="" />
        </div>
        <canvas className="tide" ref={water} />
        <div className="sea-glimmer" key={id} />
        <div className="fog"/>
      </div>
      <div className="constellation">
        {Array.from({ length: 47 }, (_, i) => <i key={i} style={{
          left: (i*137.7 + 9)%100 + "%", top: (i*i*41.83 + 7)%100 + "%",
          "--twinkle": (3.1 + (i * .8) % 4.5) + "s", animationDelay: -i*.85 + "s",
        } as CSSProperties}/>)}
        <span className="meteor"/><span className="meteor faint"/>
      </div>
    </div>
  );
}
