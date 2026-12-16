"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { instagramUrl, siteConfig } from "@/lib/config";
import styles from "./Header.module.css";

export function Header() {
  const home = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`${styles.header} ${home && !scrolled && !open ? styles.clear : styles.headerScrolled}`}
    >
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={siteConfig.name}>
          <svg width="32" height="32" viewBox="-20 -20 40 40" fill="none" stroke="currentColor" aria-hidden>
            {[0,45,90,135].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0 -19 L6 -7 L0 19 L-6 7 Z"/>)}
            <circle r="13" />
          </svg>
          {siteConfig.name}
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          <Link href="/shop">Shop</Link>
          <Link href="/loyalty">Loyalty</Link>
          <Link href="/about">About</Link>
        </nav>

        <div className={styles.actions}>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            aria-label="Instagram"
          >
            Instagram
          </a>
          <button
            type="button"
            className={`${styles.menuBtn} ${open ? styles.menuBtnOpen : ""}`}
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <div className={styles.mobile}>
          <Link href="/shop" onClick={() => setOpen(false)}>
            Shop
          </Link>
          <Link href="/loyalty" onClick={() => setOpen(false)}>
            Loyalty
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            About
          </Link>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            Instagram
          </a>
        </div>
      )}
    </header>
  );
}
