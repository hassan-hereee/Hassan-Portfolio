"use client";

import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

const preference = "(prefers-reduced-motion: reduce)";
const change = "portfolio:motion";
const canMove = () => !window.matchMedia(preference).matches && document.documentElement.dataset.motion !== "off";
const serverSnapshot = () => true;

function subscribe(notify: () => void) {
  const query = window.matchMedia(preference);
  query.addEventListener("change", notify);
  window.addEventListener(change, notify);
  return () => {
    window.removeEventListener(change, notify);
    query.removeEventListener("change", notify);
  };
}

export function useMotionEnabled() {
  return useSyncExternalStore(subscribe, canMove, serverSnapshot);
}

export function MotionSwitch(){
  const on=useMotionEnabled();
  const label=on?"Pause animations":"Resume animations";
  return <button type="button" aria-label={label} title={label} className="motion-switch" onClick={()=>{
    const choice = on ? "off" : "on";
    document.documentElement.dataset.motion = choice;
    try {
      localStorage.setItem(change, choice);
    } catch {
      // Private browsing may disable storage. Keep the in-page control usable.
    }
      window.dispatchEvent(new Event(change));
  }}>
    <svg aria-hidden="true" viewBox="0 0 40 40" className="motion-track">
      <circle cx="20" cy="20" r="17" strokeDasharray="2 4.3" stroke="currentColor" fill="none" strokeWidth="1.65"/>
    </svg>
    {on?<Pause size={13} fill="currentColor"/>:<Play size={13} fill="currentColor"/>}
  </button>
}
