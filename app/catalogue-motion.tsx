"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Icon } from "./icons";

const key = "digital-islands-motion";
const change = "digital-islands-motion-change";
let fallback: string | null = null;

function readPreference() {
  let choice = fallback;
  try { choice = localStorage.getItem(key) ?? fallback; } catch { /* private browsing */ }
  return choice ? choice === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function subscribe(notify: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", notify);
  window.addEventListener("storage", notify);
  window.addEventListener(change, notify);
  return () => {
    media.removeEventListener("change", notify);
    window.removeEventListener("storage", notify);
    window.removeEventListener(change, notify);
  };
}

export default function CatalogueMotion() {
  const enabled = useSyncExternalStore(subscribe, readPreference, () => true);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = enabled ? "on" : "off";
    return () => { delete root.dataset.motion; };
  }, [enabled]);

  const toggle = () => {
    fallback = enabled ? "off" : "on";
    try { localStorage.setItem(key, fallback); } catch { /* keep session preference */ }
    window.dispatchEvent(new Event(change));
  };
  const label = enabled ? "暂停页面动效" : "开启页面动效";
  return <button className="motion-toggle" onClick={toggle} aria-label={label} title={label} aria-pressed={enabled}>
    <Icon name={enabled ? "pause" : "play"} size={19} />
  </button>;
}
