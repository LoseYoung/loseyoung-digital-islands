"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { islands,art,thumb,type Island } from "./islands";
import { Icon } from "./icons";

function Visit({work,children}:{work:Island;children:ReactNode}) {
  return <a className="visit" href={work.url} target="_blank" rel="noopener noreferrer"
    aria-label={work.title+" · 在新标签页打开"}>{children}<Icon name="open" size={16}/></a>;
}

function Caption({work}:{work:Island}) {
  return <div className="caption"><i/>{work.title} <span lang="en">{work.name}</span></div>;
}

type Gallery = { index:number; count:number; step:(direction:number)=>void };
function Zoom({src,title,children,gallery}:{src:string;title:string;children:ReactNode;gallery?:Gallery}) {
  const panel=useRef<HTMLDialogElement>(null);
  const [detail,zoom]=useState(false);
  useEffect(()=>zoom(false),[src]);
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  return <>
    <button className="inspect" disabled={!ready} aria-label={"放大查看"+title} onClick={()=>panel.current?.showModal()}>
      {children}<span className="zoom-badge"><Icon name="lens"/></span>
    </button>
    <dialog aria-label={title} className="lightbox" ref={panel} onClose={()=>zoom(false)}
      onClick={e=>{ if (e.target===panel.current) panel.current.close(); }}>
      <div className="glass-head"><span aria-live="polite">{title}</span>
        {gallery && <div className="turn">
          <button aria-label="上一张" onClick={()=>gallery.step(-1)}>上一张</button>
          <span>{gallery.index+1} / {gallery.count}</span>
          <button aria-label="下一张" onClick={()=>gallery.step(1)}>下一张</button>
        </div>}
        <button className="close" aria-label="关闭大图" onClick={()=>panel.current?.close()}><Icon name="close" size={26}/></button>
      </div>
      <button className="picture-scale" aria-label={detail?"适应屏幕":"查看细节"} onClick={e=>{
        const area=e.currentTarget, r=area.firstElementChild!.getBoundingClientRect();
        const x=e.detail ? (e.clientX-r.left)/r.width : .5;
        const y=e.detail ? (e.clientY-r.top)/r.height : .5;
        zoom(!detail);
        if (!detail) requestAnimationFrame(()=>{
          area.scrollTo({left:area.scrollWidth*x-area.clientWidth/2,top:area.scrollHeight*y-area.clientHeight/2});
        });
      }} aria-pressed={detail}>
        <img key={src} src={src} alt={title} loading="lazy" decoding="async" />
      </button>
    </dialog>
  </>;
}

export function Photograph() {
  const work=islands[0];
  return <>
    <span id="photos" tabIndex={-1} className="photo-anchor"/>
    <section className="photo-layout" aria-label={work.title} onFocusCapture={e=>{
      const anchor=document.getElementById("photos");
      if (anchor && e.target.matches(":focus-visible") && anchor.getBoundingClientRect().top>90)
        anchor.scrollIntoView({behavior:"instant"});
    }}>
      <div className="print">
        <Zoom src={art("tokyo")} title="东京塔">
          <img width="640" height="960" alt="阴天下的东京塔，红白塔身穿过街角的电线" src={art("tokyo")} decoding="async"/>
        </Zoom>
      </div>
      <div className="phototext">
        <Caption work={work}/>
        <h2 lang="en">Tokyo <em>Tower</em></h2>
        <p>东京塔</p>
        <Visit work={work}>进入摄影展</Visit>
      </div>
    </section>
  </>;
}

const forest=[
  ["forest","灯笼森林","林间灯火环绕着一扇树洞深处的门"],
  ["meadow","阿瓦隆草甸","草甸与溪水之间的小径通向圆顶凉亭"],
  ["court","卡美洛钟庭","白石圆庭前方悬着金色的大钟"],
];
const arenas=[
  ["echo","回响分身","金色的回响分身沿着浮岛之间的轨迹飞奔"],
  ["relay","坠光中继站","夕阳落入中继站上方的断环"],
  ["docks","雾港堆栈","薄雾与港口的吊机"],
  ["garden","断层花园","断裂的浮岛上生长着巨大的花朵"],
];

function Portfolio({work,stills}:{work:Island;stills:string[][]}) {
  const [current,show]=useState(0);
  const [ready,setReady]=useState(false);
  const start=useRef<{x:number;y:number} | null>(null);
  useEffect(()=>setReady(true),[]);
  const [id,title,alt]=stills[current];
  const step=(direction:number)=>show(i=>(i+direction+stills.length)%stills.length);
  return <figure className="portfolio" onKeyDown={e=>{
    if(e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
    if(e.target instanceof HTMLElement && e.target.closest(".picture-scale[aria-pressed=true]")) return;
    e.preventDefault();
    const next=(current+(e.key==="ArrowLeft"?-1:1)+stills.length)%stills.length;
    show(next);
    if(e.target instanceof HTMLElement && e.target.closest(".choices"))
      e.currentTarget.querySelectorAll<HTMLButtonElement>(".choices button")[next]?.focus({preventScroll:true});
  }} onTouchCancel={()=>{start.current=null;}} onTouchStart={e=>{
    start.current=null;
    if(e.target instanceof HTMLElement && e.target.closest(".picture-scale[aria-pressed=true]")) return;
    const point=e.touches[0]; start.current=e.touches.length===1 ? {x:point.clientX,y:point.clientY} : null;
  }} onTouchEnd={e=>{
    const a=start.current; if(!a || e.touches.length) return;
    start.current=null;
    const dx=e.changedTouches[0].clientX-a.x,dy=e.changedTouches[0].clientY-a.y;
    if(Math.abs(dx)>Math.max(45,1.8*Math.abs(dy))) step(dx<0?1:-1);
  }}>
    <div className="frame">
      <Zoom src={art(id)} title={title} gallery={{index:current,count:stills.length,step}}>
        <img key={id} src={art(id)} alt={alt} style={{backgroundImage:"url("+thumb(id)+")"}} loading="lazy" decoding="async"/>
      </Zoom>
    </div>
    <figcaption className="choices" aria-label={work.title+"画面"} hidden={!ready}>
      {stills.map(([slug,name],i)=><button key={slug} onClick={()=>show(i)} aria-pressed={current===i}>
        <img alt="" src={thumb(slug)} loading="lazy" fetchPriority="low" decoding="async"/><span>{name}</span>
      </button>)}
    </figcaption>
  </figure>;
}

const itinerary=[
  [["14:00","阳朔入住"],["16:00","沿滨江路散步"],["18:00","一起吃本地菜"]],
  [["09:30","慢骑遇龙河"],["12:00","村边午餐与午休"],["15:00","河边拍照，自由活动"]],
  [["09:00","早餐与散步"],["11:00","整理行李，退房"],["13:00","出发去车站"]],
];

function Itinerary() {
  const [day,pick]=useState(1);
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  return <div className="itinerary">
    <div className="days" hidden={!ready} aria-label="切换示例行程日期">
      {["第一天","第二天","第三天"].map((item,i)=><button key={item} aria-pressed={i===day} onClick={()=>pick(i)}>{item}</button>)}
    </div>
    <ol aria-live="polite">
      {itinerary[day].map(([time,item])=><li key={time}><time>{time}</time>{item}</li>)}
    </ol>
  </div>;
}

export function Projects() {
  const [,faerie,gridwake,roam]=islands;
  return <>
    <section className="panel fairy" id="faerie" aria-label={faerie.title}>
      <div className="project-copy">
        <Caption work={faerie}/>
        <h2>风与星的<br/><em>巡礼</em></h2>
        <p>从妖精不列颠的海岸出发，穿过六座城镇，敲响巡礼之钟。</p>
        <Visit work={faerie}>进入妖精国</Visit>
      </div>
      <Portfolio work={faerie} stills={forest}/>
    </section>
    <section className="panel grid" id="gridwake" aria-label={gridwake.title}>
      <div className="project-copy">
        <Caption work={gridwake}/>
        <h2 lang="en">Grid<em>wake</em></h2>
        <p>回响分身会重演你刚才的突进。回到起点，和六秒前的自己并肩作战。</p>
        <Visit work={gridwake}>进入栅域余烬</Visit>
      </div>
      <Portfolio work={gridwake} stills={arenas}/>
    </section>
    <section className="panel travel" id="roamisle" aria-label={roam.title}>
      <figure className="river" style={{backgroundImage:"url("+thumb("river")+")"}}>
        <img width="1000" height="1333" src={art("river")} alt="漓江上的山峰与浅滩" loading="lazy" fetchPriority="low"/>
        <figcaption>© Mgmoscatello · <a href="https://commons.wikimedia.org/wiki/File:Guilin_li_river.jpg" target="_blank" rel="noopener noreferrer">Guilin li river</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a></figcaption>
      </figure>
      <div className="project-copy">
        <Caption work={roam}/>
        <h2>阳朔三日</h2>
        <p>三人同行 · 协作行程示例</p>
        <Itinerary/>
        <div className="links"><Visit work={roam}>打开途屿</Visit>
          <a className="demo-link" href={roam.url+"demo"} target="_blank" rel="noopener noreferrer">查看完整示例</a>
        </div>
      </div>
    </section>
  </>;
}
