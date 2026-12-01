"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FESTIVE_MESSAGES, currentFestivePhase, type FestivePhase } from "../lib/season";
import { DesktopMegaNavigation, MobileMegaNavigation } from "./MegaNavigation";
import styles from "./MegaNavigation.module.css";
import { BrandLogo } from "./BrandLogo";
import { Icon } from "./Icons";

export function Header({
  ribbon,
}: {
  ribbon?: { text: string; href: string; linkText: string } | null;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ribbonVisible, setRibbonVisible] = useState(false);
  const [phase, setPhase] = useState<FestivePhase | null>(null);
  useEffect(() => {
    setPhase(currentFestivePhase(window.location.search));
  }, []);
  const festive = phase !== null;
  const fm = phase ? FESTIVE_MESSAGES[phase] : null;
  const activeRibbon = fm ? { text: fm.text, href: fm.href, linkText: fm.linkText } : ribbon;
  const ribbonKey = phase ? `fc-ribbon-${phase}-dismissed` : "fc-ribbon-dismissed";
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(ribbonKey) === "1"; } catch {}
    setRibbonVisible(Boolean(activeRibbon) && !dismissed);
  }, [activeRibbon, ribbonKey]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    if (drawerOpen) closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Close drawer on route change and Escape
  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Keep keyboard focus inside the open mobile drawer, and return it to the
  // launcher on Escape. Regular route changes close the drawer separately.
  useEffect(() => {
    if (!drawerOpen) return;
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !drawerRef.current) return;
      const available = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.getClientRects().length > 0);
      if (available.length === 0) return;
      const first = available[0];
      const last = available[available.length - 1];
      if (!drawerRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trapTab);
    return () => document.removeEventListener("keydown", trapTab);
  }, [drawerOpen]);

  const dismissRibbon = () => {
    setRibbonVisible(false);
    try { sessionStorage.setItem(ribbonKey, "1"); } catch {}
  };

  return (
    <>
      {activeRibbon && ribbonVisible && (
        <div className={`ribbon${festive ? " ribbon-festive" : ""}`} role="region" aria-label="Announcement">
          <div className="container ribbon-inner">
            {festive ? (
              <span className="ribbon-star" aria-hidden="true">✦</span>
            ) : (
              <span className="ribbon-dot" aria-hidden="true" />
            )}
            <span>
              {fm ? (
                <>
                  <span className="ribbon-long">{fm.text} </span>
                  <span className="ribbon-short">{fm.short} </span>
                  <Link href={fm.href}>
                    <span className="ribbon-long">{fm.linkText}</span>
                    <span className="ribbon-short">{fm.shortLinkText}</span>
                  </Link>
                </>
              ) : (
                <>
                  {activeRibbon.text}{" "}
                  <Link href={activeRibbon.href}>{activeRibbon.linkText}</Link>
                </>
              )}
            </span>
            <button className="ribbon-close" onClick={dismissRibbon} aria-label="Dismiss announcement">
              <Icon name="x" size={16} />
            </button>
          </div>
        </div>
      )}
      <header className={`site-header${scrolled ? " scrolled" : ""}`}>
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="Flame Connect home">
            <span className="brand-lockup">
              <BrandLogo height={44} priority />
              {/* Festive hat on the flame mark: shown only while <html data-festive> is set. */}
              <svg className="festive-logo-hat" viewBox="0 0 40 30" aria-hidden="true" focusable="false">
                <path d="M6 22 C 10 8, 24 1, 34 6 L 30 22 Z" fill="#F4511E" />
                <path d="M6 22 C 10 8, 24 1, 34 6 L 32.5 12 C 25 9, 15 12, 9 22 Z" fill="#D9431A" opacity="0.35" />
                <rect x="3" y="19.5" width="30" height="7" rx="3.5" fill="#fff" stroke="#E6E9EF" strokeWidth="0.8" />
                <circle cx="35" cy="6.5" r="4" fill="#fff" stroke="#E6E9EF" strokeWidth="0.8" />
              </svg>
            </span>
          </Link>

          <DesktopMegaNavigation />

          <div className="header-actions">
            <Link href="/contact" className="btn btn-outline btn-sm header-talk">
              Talk to us
            </Link>
            <Link href="/assessment" className="btn btn-primary btn-sm">
              <span className="header-cta-text">Free AI assessment</span>
              <span className="only-compact">AI assessment</span>
            </Link>
            <button
              ref={menuBtnRef}
              className={`menu-btn ${styles.mobileTrigger}`}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
        <span className="festive-garland" aria-hidden="true" />
      </header>

      {drawerOpen && <div className="drawer-backdrop open" onClick={() => { setDrawerOpen(false); menuBtnRef.current?.focus(); }} />}
      <div
        ref={drawerRef}
        className={`drawer${drawerOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-head">
          <span className="brand">
            <span className="brand-lockup">
              <BrandLogo height={38} />
            </span>
          </span>
          <button
            ref={closeBtnRef}
            className="menu-btn"
            aria-label="Close menu"
            onClick={() => {
              setDrawerOpen(false);
              menuBtnRef.current?.focus();
            }}
          >
            <Icon name="x" size={20} />
          </button>
        </div>
        <MobileMegaNavigation onNavigate={() => setDrawerOpen(false)} />

        <div className="drawer-cta">
          <Link href="/assessment" className="btn btn-primary">
            Take the free AI assessment
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Talk to us
          </Link>
          <Link className="drawer-signin" href="/services">
            Explore our service lines
          </Link>
        </div>
      </div>
    </>
  );
}
