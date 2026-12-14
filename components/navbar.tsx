"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Work", id: "work" },
  { label: "Playground", id: "playground" },
  { label: "Contact", id: "contact" },
];

function isPinnedStoryActive(reducedMotion: boolean) {
  const story = document.getElementById("story");
  if (!story || reducedMotion || window.innerWidth <= 760) return false;
  const top = story.getBoundingClientRect().top + window.scrollY;
  const end = top + story.offsetHeight - window.innerHeight;
  return window.scrollY >= top && window.scrollY <= end;
}

export function scrollToSection(id: string, reducedMotion: boolean) {
  const target = document.getElementById(id);
  if (!target) return;

  const storyIndex = target.getAttribute("data-story-index");
  const panelIndex = storyIndex === null ? -1 : Number(storyIndex);
  const story = document.getElementById("story");
  const desktopStory = window.innerWidth > 760 && !reducedMotion;

  if (desktopStory && story && Number.isInteger(panelIndex) && panelIndex >= 0) {
    const top = story.getBoundingClientRect().top + window.scrollY + panelIndex * window.innerHeight;
    window.scrollTo({ top, behavior: "smooth" });
    return;
  }

  target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!isPinnedStoryActive(reducedMotion)) return;

      const story = document.getElementById("story");
      if (!story) return;
      const top = story.getBoundingClientRect().top + window.scrollY;
      const scrollRange = Math.max(1, story.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, (window.scrollY - top) / scrollRange));
      const panel = Math.round(progress * 4);
      const section = panel === 0 ? "home" : panel < 3 ? "about" : panel === 3 ? "work" : "playground";
      setActive((current) => current === section ? current : section);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [reducedMotion]);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isPinnedStoryActive(reducedMotion)) return;
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (current?.target.id) setActive(current.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.1, 0.3, 0.55] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [reducedMotion]);

  function handleNavigation(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    setMenuOpen(false);
    scrollToSection(id, reducedMotion);
  }

  return (
    <header className="experience-nav-wrap">
      <div className={`experience-navbar${scrolled ? " is-scrolled" : ""}`}>
        <a
          className="experience-brand"
          href="#home"
          onClick={(event) => handleNavigation(event, "home")}
          aria-label="ABUBAKR.DEV home"
        >
          ABUBAKR<span>.</span>DEV
        </a>
        <nav className="experience-nav-links" aria-label="Main navigation">
          {links.map((link, index) => (
            <a
              href={`#${link.id}`}
              key={link.id}
              className={active === link.id ? "active" : ""}
              aria-current={active === link.id ? "location" : undefined}
              onClick={(event) => handleNavigation(event, link.id)}
            >
              <span className="nav-link-number">0{index + 1}</span>{link.label}
            </a>
          ))}
        </nav>
        <div className="experience-nav-actions">
          <ThemeToggle />
          <a className="experience-nav-cta" href="#contact" onClick={(event) => handleNavigation(event, "contact")}>
            Let’s talk <ArrowUpRight size={14} />
          </a>
          <button
            className="experience-mobile-menu icon-action"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="experience-mobile-panel"
            aria-label="Mobile navigation"
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
          >
            {links.map((link, index) => (
              <a
                href={`#${link.id}`}
                key={link.id}
                className={active === link.id ? "active" : ""}
                aria-current={active === link.id ? "location" : undefined}
                onClick={(event) => handleNavigation(event, link.id)}
              >
                <span>0{index + 1}</span>{link.label}<ArrowUpRight size={14} />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
