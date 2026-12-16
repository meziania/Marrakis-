"use client";

import { Atelier } from "./Atelier";
import { useShop } from "./Storefront";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/config";
import styles from "./Hero.module.css";

export function Hero({ hasRitual }: { hasRitual: boolean }) {
  const { t, products } = useShop();
  const first = products.find((p) => p.id === "aker-fassi-nila");
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const film = video.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
      else if (!motion.matches && !paused.current)
        void film.play().catch(() => {});
    });
    const stop = () => {
      if (motion.matches) film.pause();
    };
    motion.addEventListener("change", stop);
    observer.observe(film);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
    };
  }, []);

  return (
    <section className={styles.hero}>
      <video
        ref={video}
        poster="/videos/hammam.jpg"
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source media="(max-width:700px)" src="/videos/hero-bg-small.mp4" />
        <source src={siteConfig.videos.heroBg} />
      </video>
      <div className="dust" aria-hidden="true" />
      <div className={styles.copy}>
        <p>{t("Moroccan skincare|Soins du Maroc|عناية مغربية")}</p>
        <h1>
          {t("The art of|L’art du|فنّ")}
          <br />
          <em>{t("hammam|hammam|الحمّام")}</em>
        </h1>
        <div>
          {t(
            "Discover the clays, oils and botanicals of Morocco’s bathing ritual.|Argiles, huiles et plantes au cœur du bain marocain.|اكتشف الطين والزيوت والنباتات في قلب طقوس الحمّام المغربي.",
          )}
        </div>
        <Link
          className="heroMagnet"
          href="/shop"
          onPointerMove={(e) => {
            if (
              e.pointerType !== "mouse" ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.translate =
              (e.clientX - b.left - b.width / 2) * 0.09 +
              "px " +
              (e.clientY - b.top - b.height / 2) * 0.18 +
              "px";
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.translate = "";
          }}
        >
          {t("Shop the collection|Voir la collection|اكتشف المجموعة")}{" "}
          <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden>
            <path
              d="M3 15 15 3M3 3h12v12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </Link>
      </div>
      {first && <Atelier hero product={first} />}
      <div className={styles.foot}>
        {hasRitual ? (
          <a href="#ritual">
            ↓　 {t("Explore the ritual|Le rituel|اكتشف الطقوس")}
          </a>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => {
            const film = video.current!;
            paused.current = !film.paused;
            if (paused.current) film.pause();
            else void film.play().catch(() => {});
          }}
          aria-label={
            playing ? t("Pause film|Pause|إيقاف") : t("Play film|Lecture|تشغيل")
          }
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden
          >
            <path
              d={playing ? "M4 2h2v12H4z M10 2h2v12h-2z" : "M4 2l10 6-10 6z"}
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
