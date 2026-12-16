"use client";

import { useShop } from "./Storefront";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { instagramUrl, siteConfig } from "@/lib/config";
import styles from "./Header.module.css";

export function Header() {
  const { t, show, count, lang, currency } = useShop();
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
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={styles.brand}
          aria-label={siteConfig.name}
        >
          <svg
            width="32"
            height="32"
            viewBox="-20 -20 40 40"
            fill="none"
            stroke="currentColor"
            aria-hidden
          >
            {[0, 45, 90, 135].map((angle) => (
              <path
                key={angle}
                transform={`rotate(${angle})`}
                d="M0 -19 L6 -7 L0 19 L-6 7 Z"
              />
            ))}
            <circle r="13" />
          </svg>
          <bdi>{siteConfig.name}</bdi>
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          <Link href="/shop">{t("Shop|Boutique|المتجر")}</Link>
          <Link href="/loyalty">{t("Loyalty|Fidélité|الوفاء")}</Link>
          <Link href="/about">{t("About|Maison|قصتنا")}</Link>
        </nav>

        <div className={styles.actions}>
          <button
            className="lang"
            onClick={() => {
              setOpen(false);
              show("settings");
            }}
          >
            {lang.toUpperCase()} <span>· {currency}</span>
          </button>
          <button
            className="basket"
            aria-label={t("Bag|Panier|السلة") + " " + count}
            onClick={() => {
              setOpen(false);
              show("bag");
            }}
          >
            <svg
              width="23"
              height="25"
              viewBox="0 0 24 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden
            >
              <path d="M4 8h16l2 16H2zM8 10V6a4 4 0 018 0v4" />
            </svg>
            {count}
          </button>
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
            {t("Shop|Boutique|المتجر")}
          </Link>
          <Link href="/loyalty" onClick={() => setOpen(false)}>
            {t("Loyalty|Fidélité|الوفاء")}
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            {t("About|Maison|قصتنا")}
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
