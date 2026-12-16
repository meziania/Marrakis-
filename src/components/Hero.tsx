"use client";

import { useShop } from "./Storefront";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/config";
import styles from "./Hero.module.css";

export function Hero({ hasRitual }: { hasRitual: boolean }) {
  const { t } = useShop();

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
    <section data-intro className={styles.hero}>
      <div className={styles.light} aria-hidden="true" />
      <div className={styles.copy}>
        <p>{t("Moroccan skincare|Soins du Maroc|عناية مغربية")}</p>
        <h1>
          {t("The art of|L’art du|فنّ")
            .split(" ")
            .map((word, i) => (
              <span key={i} style={{ animationDelay: i * 0.09 + "s" }}>
                {word}{" "}
              </span>
            ))}
          <em>{t("hammam|hammam|الحمّام")}</em>
        </h1>
        <div>
          {t(
            "A Moroccan bathing ritual, from the first handful of clay to the last rinse.|Un rituel marocain, de la première poignée d’argile au dernier rinçage.|طقوس مغربية من أول حفنة طين إلى آخر قطرة ماء.",
          )}
        </div>
        <div className={styles.actions}>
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

          {hasRitual && (
            <a href="#ritual">{t("The ritual|Le rituel|الطقوس")} ↓</a>
          )}
        </div>
      </div>
      <div className={styles.arch}>
        <div className={styles.frame}>
          <video
            data-portal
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
          <button
            type="button"
            onClick={() => {
              const film = video.current!;
              paused.current = !film.paused;
              if (paused.current) film.pause();
              else void film.play().catch(() => {});
            }}
            aria-label={
              playing
                ? t("Pause film|Pause|إيقاف")
                : t("Play film|Lecture|تشغيل")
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
        <svg
          className={styles.sun}
          viewBox="-60 -60 120 120"
          aria-hidden
          fill="none"
          stroke="currentColor"
        >
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${9 * i})`}
              d={i % 5 === 0 ? "M0 25V56" : "M0 26V44"}
            />
          ))}
          <circle r="22" />
          <path
            d="M0 -20 Q0 0 20 0 Q0 0 0 20 Q0 0 -20 0 Q0 0 0 -20"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className={styles.origin} aria-hidden="true">
        <span lang="ar">مراكيسه</span>
        <i />
        <span lang="zgh">ⵎⴰⵔⵔⴰⴽⵉⵙⵙⵉ</span>
      </div>
    </section>
  );
}
