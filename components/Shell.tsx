"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Check, Copy, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { email, navigation } from "@/lib/site";
import { TraceMark, World } from "./Identity";
import { MotionSwitch, useMotionEnabled } from "./Motion";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const motion = useMotionEnabled();
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("navigating");
    let timeout = 0;
    const begin = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element)?.closest("a");
      if (
        !link ||
        link.download ||
        link.hasAttribute("download") ||
        link.target ||
        link.origin !== location.origin ||
        link.pathname === location.pathname
      )
        return;
      html.classList.add("navigating");
      clearTimeout(timeout);
      timeout = window.setTimeout(() => html.classList.remove("navigating"), 5000);
    };
    document.addEventListener("click", begin, true);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("click", begin, true);
    };
  }, [path]);
  useEffect(() => {
    const scroll = () => {
      const mast = header.current;
      if (!mast) return;
      mast.classList.toggle("scrolled", window.scrollY > 24);
      if (motion) {
        const distance = document.documentElement.scrollHeight - innerHeight;
        mast.style.setProperty("--read", String(distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0));
      } else {
        mast.style.removeProperty("--read");
      }
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const size = new ResizeObserver(scroll);
    size.observe(document.body);
    return () => {
      size.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, [path, motion]);
  return (
    <header
      className="mast front"
      ref={header}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap flex items-center justify-between">
        <Link className="logo" href="/" onClick={() => setOpen(false)} aria-label="Hassan Irfan home">
          <TraceMark />
        </Link>
        <button
          ref={trigger}
          className="mobile-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 28 28" width="28" height="28" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1 10H27" /><path d="M1 18H27" />
          </svg>
        </button>
        <nav className={open ? "nav open" : "nav"} id="navigation" aria-label="Main navigation">
          {navigation.map(([title, url], index) => (
            <Link
              key={url}
              style={{ animationDelay: index * 40 + "ms" }}
              href={url}
              aria-current={
                path === url || (url !== "/" && path.startsWith(url + "/")) ? "page" : undefined
              }
              onClick={() => setOpen(false)}
            >
              {title} <ArrowUpRight className="nav-arrow" aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <MotionSwitch/>
        <Link
          href="/contact"
          className="talk"
          onClick={() => setOpen(false)}
          aria-current={path === "/contact" ? "page" : undefined}
        >
          Let’s talk <ArrowUpRight size={17} />
        </Link>
      </div>
    </header>
  );
}

export function LocalTime({ children }: { children?: React.ReactNode }) {
  const [time, setTime] = useState("");
  const motion = useMotionEnabled();
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: motion ? "2-digit" : undefined,
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, motion ? 1000 : 30000);
    return () => clearInterval(timer);
  }, [motion]);
  return (
    <div className="location mono">
      <World /> Lahore, Pakistan <span /> <time>{time || "UTC +05:00"}</time>
      {children}
    </div>
  );
}

export function CopyEmail() {
  const [label, setLabel] = useState("Copy email");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span className="copy">
      <button
        aria-label="Copy email"
        title="Copy email"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setLabel("Email copied");
          } catch {
            setLabel("Select the address to copy it manually");
          }
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setLabel("Copy email"), 3000);
        }}
      >
        {label === "Email copied" ? <Check /> : <Copy />}
      </button>
      <span role="status">{label !== "Copy email" && label}</span>
    </span>
  );
}

export function BackToTop() {
  return (
    <a href="#top" className="inline-flex items-center gap-2">
      Back to top <ArrowUp size={16} />
    </a>
  );
}

export function Pointer() {
  const target = useRef<HTMLDivElement>(null);
  const motion = useMotionEnabled();
  const path = usePathname();
  useEffect(() => {
    const el = target.current;
    if (!el || !motion || !matchMedia("(any-pointer: fine)").matches) return;
    // Only the small action label lives in the DOM. Never shift the hit target.
    const hide = () => { if (el.textContent) el.textContent = ""; };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return hide();
      const action = e.target.closest<HTMLElement>("[data-cursor],a,button,video,input,dialog");
      const label = action?.dataset.cursor ?? (action?.getAttribute("target") === "_blank" ? "External" : "");
      if (!label) return hide();
      const x = e.clientX > innerWidth - 150 ? `calc(${e.clientX - 16}px - 100%)` : `${e.clientX + 16}px`;
      const y = e.clientY > innerHeight - 60 ? e.clientY - 50 : e.clientY + 16;
      if (el.textContent !== label) el.textContent = label;
      el.style.transform = `translate3d(${x},${y}px,0)`;
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", move, { passive: true });
    document.addEventListener("pointerdown", hide);
    document.addEventListener("pointerleave", hide);
    document.addEventListener("toggle", hide, true);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("toggle", hide, true);
      window.removeEventListener("blur", hide);
    };
  }, [motion, path]);
  return <div ref={target} className="cursor" aria-hidden="true" />;
}
