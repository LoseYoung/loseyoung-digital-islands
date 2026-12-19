"use client";

import { useState, useEffect, useRef } from "react";
import { Wordmark, Icon } from "./icons";
import { islands, art } from "./islands";
import CatalogueMotion from "./catalogue-motion";
import SeaSound from "./sea-sound";

export default function Navigation() {
  const panel = useRef<HTMLDialogElement>(null);
  const [preview,setPreview] = useState(0);
  const [ready,setReady] = useState(false);
  const head = useRef<HTMLElement>(null);

  useEffect(() => {
    setReady(true);
    const measure = () => {
      if (!head.current) return;
      head.current.dataset.scrolled=String(window.scrollY > innerHeight*.55);
      const travel = document.getElementById("roamisle");
      head.current.dataset.light=String(travel && travel.getBoundingClientRect().top < 36 && travel.getBoundingClientRect().bottom > 40);
    };
    measure();
    window.addEventListener("scroll",measure,{passive:true});
    return ()=>window.removeEventListener("scroll",measure);
  },[]);

  const close=()=>panel.current?.close();
  return <>
    <header className="nav" ref={head}>
      <Wordmark/>
      <div className="tools" hidden={!ready}>
        <SeaSound/><CatalogueMotion/>
        <button className="browse" aria-haspopup="dialog" aria-label="打开作品目录" onClick={()=>panel.current?.showModal()}>
          <span>作品目录</span><Icon name="menu" size={28}/>
        </button>
      </div>
    </header>
    <dialog ref={panel} className="directory" aria-label="作品目录">
      <div className="menu-head"><span>作品目录</span><button aria-label="关闭目录" onClick={close}><Icon name="close" size={30}/></button></div>
      <div className="directory-body">
        <div className="menu-preview" aria-hidden="true">
          {islands.map((work,i)=><img src={art(work.image)} alt="" key={work.id} loading="lazy" data-on={i===preview}/>)}
        </div>
        <nav>
          {islands.map((work,i)=><a href={"#"+work.id} key={work.id} onClick={close}
            onPointerEnter={()=>setPreview(i)} onFocus={()=>setPreview(i)} data-on={i===preview}>
            <span lang="en">{work.name}</span><b>{work.title}</b></a>)}
        </nav>
      </div>
      <a className="menu-home" href="#home" onClick={close}>返回首页</a>
    </dialog>
  </>;
}
