"use client";

import { useEffect, useRef, useState } from "react";
import { T, useShop } from "./Storefront";
import { siteConfig } from "@/lib/config";
import styles from "./BrandFilm.module.css";

export function BrandFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { t } = useShop();
  const [playing, setPlaying] = useState(false);
  const pausedByUser = useRef(false);
  useEffect(() => {
    const film = videoRef.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (
        !visible ||
        document.hidden ||
        motion.matches ||
        pausedByUser.current
      ) {
        film.pause();
      } else {
        void film.play().catch(() => {
          /* Keep the play button available. */
        });
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) film.dataset.revealed = "true";
      sync();
    });
    observer.observe(film);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      film.pause();
    };
  }, []);

  return (
    <section className={styles.film} aria-label="Brand film">
      <div>
        <p className="eyebrow">
          <T>The collection on film|La collection en images|المجموعة في فيلم</T>
        </p>
        <h2>
          <T>
            Clay, petals &amp; blue nila|Argile, pétales et nila|الطين والبتلات
            والنيلة
          </T>
        </h2>
      </div>
      <div className={styles.frame}>
        <video
          ref={videoRef}
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          playsInline
          muted
          preload="none"
          aria-label={t(
            "The collection on film|La collection en images|المجموعة في فيلم",
          )}
          poster="/videos/collection.jpg"
        >
          <source
            media="(max-width:700px)"
            src="/videos/ritual-film-small.mp4"
          />
          <source src={siteConfig.videos.ritualFilm} />
        </video>
        <button
          type="button"
          className={styles.toggle}
          aria-label={
            playing
              ? t("Pause film|Mettre en pause|إيقاف مؤقت")
              : t("Play film|Lire le film|تشغيل الفيديو")
          }
          onClick={() => {
            const film = videoRef.current!;
            pausedByUser.current = !film.paused;
            if (pausedByUser.current) film.pause();
            else
              void film.play().catch(() => {
                film.controls = true;
              });
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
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
