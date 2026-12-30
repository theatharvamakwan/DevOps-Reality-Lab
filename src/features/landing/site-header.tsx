"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon, type IconName } from "../mission-workspace/icons";
import { Arrow, DownChevron } from "./navigation-icons";
import "./landing.css";

const destinations: { href: string; title: string; description: string; icon: IconName }[] = [
  { href: "/missions", title: "Mission library", description: "Investigate hands-on engineering tickets", icon: "terminal" },
  { href: "/simulations", title: "Simulations", description: "Explore visual production workflows", icon: "activity" },
  { href: "/learning-paths", title: "Learning paths", description: "Follow a guided study sequence", icon: "book" },
];

export function ExploreMenu({ variant = "nav" }: { variant?: "nav" | "hero" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return <div className={`explore-menu explore-${variant}`} ref={root}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false); }}>
    <button ref={trigger} type="button" className="explore-trigger" aria-expanded={open} aria-controls={id}
      onClick={() => setOpen(!open)}>
      Start exploring {variant === "nav" ? <DownChevron /> : <Arrow />}
    </button>
    <div id={id} className="explore-popover" role="group" aria-label="Explore learning areas" hidden={!open}>
      <div className="explore-popover-label">CHOOSE A LEARNING AREA</div>
      {destinations.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
        <span className="explore-option-icon"><Icon name={item.icon} /></span>
        <span><strong>{item.title}</strong><small>{item.description}</small></span><Arrow />
      </Link>)}
    </div>
  </div>;
}

export function SiteHeader() {
  return <header className="landing-header">
    <div className="landing-nav landing-wrap">
      <Link href="/" className="landing-brand" aria-label="DevOps Reality Lab home">
        <span className="landing-mark"><Icon name="layers" /></span>
        <span>DevOps Reality Lab<small>by theatharvamakwan</small></span>
      </Link>
      <nav aria-label="Site navigation"><ExploreMenu /></nav>
    </div>
  </header>;
}
