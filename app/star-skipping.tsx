"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";
import { mountStar } from "./play/star-engine";

const subscribe = () => () => {};

export default function StarSkipping() {
  const root = useRef<HTMLDivElement>(null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [message, setMessage] = useState("");
  useEffect(() => { if (!ready || !root.current) return; return mountStar(root.current, setMessage); }, [ready]);
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 6500);
    return () => window.clearTimeout(timeout);
  }, [message]);
  return (
    <div className="star-skipping" ref={root} hidden={!ready} data-play-surface>
      <canvas className="star-canvas" aria-hidden="true" />
      <button type="button" className="throw-star" aria-label="摘一颗星：拖拽后松开投掷，或按 Enter 打水漂" title="轻点或拖拽星光，在海上打水漂" aria-describedby="star-instructions">
        <span className="star-glyph" aria-hidden="true"><Icon name="star" size={25}/></span>
        <span className="star-label">摘一颗星</span>
      </button>
      <p key={message} id="star-instructions" className="star-feedback" aria-live="polite" data-visible={Boolean(message)}>{message}</p>
    </div>
  );
}
