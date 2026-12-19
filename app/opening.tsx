"use client";

import { useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import { islands, basePath, thumb, type Island } from "./islands";
import { Icon } from "./icons";
import { beginOcean } from "./silver-sea";
import { constellation } from "./constellation";

function Insignia({name}:{name:Island["id"]}) {
  const etch = {
    photos:<>
      <rect x="5" y="13" width="46" height="32" rx="4"/><path d="M5 20h15m17 0h14M11 13V9h8v4m4 0 3-5h10l4 5"/>
      <circle cx="28" cy="29" r="13"/><circle cx="28" cy="29" r="9.5"/><path d="M22 30a6 6 0 0 1 7-7m14-6h4"/>
    </>,
    faerie:<>
      <path d="M12 38c10-11-2-26 16-28 18 2 6 17 16 28m-28-3q4-6 4-13t5-9m15 22q-3-7-3-15M24 10a4 4 0 1 1 8 0"/>
      <ellipse cx="28" cy="39" rx="17" ry="3.6"/><path d="M24 42a4 4 0 0 0 8 0M28 42v8M8 16v8m-4-4h8m34-15v10m-5-5h10M6 39q1-6 5-11m39 11q-1-6-5-11"/>
    </>,
    gridwake:<>
      <path d="m5 17 23-13 23 13-23 13zM5 17v25l23 12 23-12V17M28 30v24M5 30l23 12 23-12M17 49V23L40 11M39 48V23L17 11"/>
      <path d="m5 42 23-13 23 13M28 4v25" opacity=".58"/>
    </>,
    roamisle:<>
      <path d="M2 42 20 15l6 9 7-14 21 32zM15 42l11-18m-14 4 7-4 4 5m5-9 4 3 6-4 5 7M7 47h38m-29 5h20"/>
      <circle cx="11" cy="11" r="5"/>
    </>
  };
  return <svg viewBox="0 0 56 56" width="42" height="42" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.45" aria-hidden="true">{etch[name]}</svg>;
}

function landmark(e:PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType!=="mouse") return;
  const r=e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--lens-x",Math.max(28,Math.min(72,(e.clientX-r.left)*100/r.width))+"%");
}

const smooth = (lo:number,hi:number,x:number) => {
  const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
  return a*a*(3-2*a);
};

export default function Opening({children}:{children:ReactNode}) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const root=stage.current!;
    const front=root.querySelector<HTMLElement>(".front")!;
    const poster=root.querySelector<HTMLImageElement>(".plate")!;
    const photo=root.querySelector<HTMLImageElement>(".print img")!;
    const sea=root.querySelector<HTMLCanvasElement>(".sea")!;
    const light=root.querySelector<HTMLCanvasElement>(".lights")!;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let ocean:ReturnType<typeof beginOcean>;
    let field:ReturnType<typeof constellation>;
    let visible=true, frame=0, src="", lost=false;
    const enabled=()=>document.documentElement.dataset.motion==="on" ||
      (document.documentElement.dataset.motion!=="off" && !media.matches);
    const stop=()=>{ ocean?.dispose(); ocean=undefined; field?.dispose(); field=undefined; };
    const position=()=>{
      frame=0;
      if (!visible || document.hidden) return;
      const box=root.getBoundingClientRect();
      const animate=enabled() && Boolean(field);
      const p=animate ? Math.max(0,Math.min(1,-box.top/front.offsetHeight)) : 0;
      root.style.setProperty("--track",String(p));
      root.style.setProperty("--leave",String(smooth(.055,.36,p)));
      root.style.setProperty("--dim",String(smooth(.05,.46,p)));
      root.style.setProperty("--appear",String(smooth(.6,.9,p)));
      // 无 WebGL 或资源加载失败时维持普通文档流，避免滚动中间出现空白页。
      root.dataset.animate=String(animate);
      root.style.setProperty("--type-in",String(smooth(.39,.73,p)));
      root.dataset.leaving=String(p>.28);
      root.dataset.print=String(p>.72);
      if (animate) {
        root.dataset.past=String(p>.53);
        front.inert=p>.53;
      } else {
        delete root.dataset.past;
        front.inert=false;
      }
      ocean?.suspend(p>=.46);
      field?.setProgress(p);
    };
    const scroll=()=>{ if (!frame && visible) frame=requestAnimationFrame(position); };
    const sync=()=>{
      if (src!==poster.currentSrc) { stop(); src=poster.currentSrc; }
      if (!enabled() || !visible || document.hidden || !poster.complete || !poster.naturalWidth || lost) stop();
      else {
        try {
          ocean??=beginOcean(sea,poster);
          field??=constellation(light,poster,photo,front);
        } catch { stop(); }
      }
      if (!enabled()) front.inert=false;
      position();
    };
    const loss=(e:Event)=>{ e.preventDefault();lost=true;sync(); };
    const restore=()=>{ lost=false;sync(); };
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    view.observe(front);
    const changes=new MutationObserver(sync);
    changes.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
    const size=new ResizeObserver(scroll);
    size.observe(front);
    const events=new AbortController(), {signal}=events;
    window.addEventListener("scroll",scroll,{passive:true,signal});
    for (const canvas of [sea,light]) {
      canvas.addEventListener("webglcontextlost",loss,{signal});
      canvas.addEventListener("webglcontextrestored",restore,{signal});
    }
    poster.addEventListener("load",sync,{signal});
    document.addEventListener("visibilitychange",sync,{signal});
    media.addEventListener("change",sync,{signal});
    sync();
    return ()=>{ stop(); cancelAnimationFrame(frame); view.disconnect(); changes.disconnect(); size.disconnect(); events.abort(); };
  },[]);

  return <div ref={stage} className="sequence">
    <section className="front" aria-labelledby="homepage-title" onFocusCapture={e=>{
      if(e.target.matches(":focus-visible") && window.scrollY>e.currentTarget.offsetHeight*.18)
        window.scrollTo({top:0,behavior:"instant"});
    }}>
      <div className="exposure" aria-hidden="true">
        <picture><source media="(max-aspect-ratio: 1/1)" srcSet={basePath+"/breach-tall.webp"}/>
          <img className="plate" width="1839" height="855" decoding="async" fetchPriority="high" src={basePath+"/breach.webp"} alt=""/>
        </picture>
        <canvas className="sea"/>
        <div className="meteor"/><div className="meteor far"/>
      </div>
      <canvas className="lights" aria-hidden="true"/>
      <div className="title-block">
        <h1 id="homepage-title">数字岛屿</h1>
        <div className="subtitle" lang="en"><i/>Digital Islands</div>
        <a href="#photos" className="read"><Icon name="mouse" size={24}/>浏览作品</a>
      </div>
      <nav className="jetty" aria-label="直接访问作品网站">
        {islands.map(work=><a className="direct" key={work.id} href={work.url} target="_blank" rel="noopener noreferrer"
              aria-label={work.title+" · 在新标签页打开"} onPointerMove={landmark}>
          <Insignia name={work.id}/>
          <span>{work.title}<small lang="en">{work.name}</small></span>
          <div className="loupe" aria-hidden="true"><img src={thumb(work.image)} alt="" loading="lazy" fetchPriority="low"/></div>
        </a>)}
      </nav>
    </section>
    {children}
  </div>;
}
