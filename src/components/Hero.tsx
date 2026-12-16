"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/config";
import styles from "./Hero.module.css";

export function Hero({ hasRitual }: { hasRitual: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const film = video.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
      else if (!motion.matches && !paused.current) void film.play().catch(() => {});
    });
    const stop = () => { if (motion.matches) film.pause(); };
    motion.addEventListener("change", stop);
    observer.observe(film);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
    };
  }, []);

  return (
    <section className={styles.hero}>
      <video ref={video} src={siteConfig.videos.heroBg} poster="/videos/hammam.jpg"
        muted playsInline loop preload="none" aria-hidden="true"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className={styles.copy}>
        <p>Moroccan skincare</p>
        <h1>The art of<br/><em>hammam</em></h1>
        <div>Discover the clays, oils and botanicals of Morocco’s bathing ritual.</div>
        <Link href="/shop">Shop the collection <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden>
          <path d="M3 15 15 3M3 3h12v12" fill="none" stroke="currentColor" strokeWidth="1.5"/>
        </svg></Link>
      </div>
      <div className={styles.foot}>
        {hasRitual ? <a href="#ritual">↓　 Explore the ritual</a> : <span/>}
        <button type="button" onClick={() => {
          const film = video.current!;
          paused.current = !film.paused;
          if (paused.current) film.pause();
          else void film.play().catch(() => {});
        }} aria-label={playing ? "Pause film" : "Play film"}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
            <path d={playing ? "M4 2h2v12H4z M10 2h2v12h-2z" : "M4 2l10 6-10 6z"}/>
          </svg>
        </button>
      </div>
    </section>
  );
}
