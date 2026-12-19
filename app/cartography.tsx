"use client";

import { useEffect, useRef } from "react";
import { basePath } from "./islands";
import { motionAllowed } from "./play/runtime";
import { beginOcean } from "./atlas-ocean";

export const portrait = "(max-aspect-ratio: 9/10)";

// 位置均相对于对应的原画。close 是特写中心，outline 用于轮廓命中，pin 指向标记位置。
export const charts = [
  [
    { pin:[11.5,58], close:[24,62], outline:"0,57 8,49 20,43 23,43 25,40 27,43 27,50 37,54 42,66 41,78 32,81 25,87 11,81 1,72" },
    { pin:[41.2,22], close:[56,24], outline:"37,34 45,24 51,16 54,9 58,4 60,13 64,21 71,19 75,34 60,39 50,40" },
    { pin:[77,33], close:[86,36], outline:"68,47 74,41 79,34 84,27 85,18 89,18 92,31 100,44 96,54 81,54" },
    { pin:[88,76.8], close:[65,70], outline:"45,72 49,61 57,52 66,51 77,59 84,69 84,76 74,81 66,89 52,80" },
  ],[
    { pin:[18,46], close:[26,49], outline:"0,49 17,44 30,42 48,49 51,53 37,56 21,56 0,52" },
    { pin:[26,34], close:[68,35], outline:"43,39 58,33 70,28 77,33 89,33 94,39 73,41 47,40" },
    { pin:[76,51], close:[77,59], outline:"51,62 67,57 75,51 82,51 98,61 93,65 79,66 62,64" },
    { pin:[81,74], close:[43,75], outline:"7,75 17,70 32,67 56,68 73,75 70,78 50,82 26,81 11,78" },
  ],
] as const;

// 从星星下方的航道出发，绕开海岬，到达每座岛的岸边。
export const courses = [
  ["M623 468 C581 492 511 451 452 531 S476 730 406 789",
    "M623 463 Q588 455 599 409 T614 367",
    "M662 469 Q704 532 797 526 T886 521",
    "M626 470 C571 499 477 493 444 647 S502 900 640 896 S741 778 713 762"],
  ["M257 609 Q202 568 363 562 T447 536",
    "M302 603 C527 548 734 475 553 422",
    "M292 619 Q352 661 465 649 T650 638",
    "M262 624 Q81 647 65 717 T216 832 Q512 879 674 791"],
];

export function Panorama() {
  const water = useRef<HTMLCanvasElement>(null), art = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const canvas = water.current!, plate = art.current!;
    let inView = true, lost = false, src = "";
    let dispose: (() => void) | undefined;
    const sync = () => {
      const active = !document.hidden && inView && !lost && motionAllowed() && plate.complete && plate.naturalWidth;
      if (!active || src !== plate.currentSrc) {
        dispose?.();
        dispose = undefined;
        delete canvas.dataset.running;
      }
      if (active && !dispose) {
        src = plate.currentSrc;
        dispose = beginOcean(canvas, plate);
      }
    };
    const lose = (event: Event) => { event.preventDefault(); lost = true; sync(); };
    const restore = () => { lost = false; sync(); };
    const changes = new MutationObserver(sync);
    changes.observe(document.documentElement, { attributes:true, attributeFilter:["data-motion"] });
    const view = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    view.observe(plate);
    plate.addEventListener("load", sync);
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("webglcontextlost", lose);
    canvas.addEventListener("webglcontextrestored", restore);
    sync();
    return () => {
      view.disconnect(); changes.disconnect(); dispose?.();
      plate.removeEventListener("load", sync);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
    };
  }, []);

  return <div className="art" aria-hidden="true">
    <picture>
      <source media={portrait} srcSet={`${basePath}/archipelago-portrait.webp`} />
      <img ref={art} width={1672} height={941} alt="" src={`${basePath}/archipelago.webp`} fetchPriority="high" draggable="false" />
    </picture>
    <canvas className="ocean" ref={water}/>
    <div className="beacon"><i/><i/></div>
    <div className="spire"/>
    <div className="wisp"/><div className="wisp distant"/>
    <div className="stardust">
      {Array.from({ length: 44 }, (_,i) => <i key={i} style={{
        left:(i*37.32+2)%100+"%", top:(i*13.9+1.6)%98+"%", animationDelay:-i*.71+"s",
        animationDuration:4+i%5+"s",
      }} />)}
    </div>
  </div>;
}
