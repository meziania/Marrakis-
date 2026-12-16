"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/lib/config";
import styles from "./BrandFilm.module.css";

export function BrandFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const film = videoRef.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
    });
    observer.observe(film);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.film} aria-label="Brand film">
      <div>
        <p className="eyebrow">The collection on film</p>
        <h2>Clay, petals &amp; blue nila</h2>
      </div>
      <video ref={videoRef} controls playsInline muted preload="none"
        aria-label="The three Marrakissé jars on a rotating stone plinth"
        poster="/videos/collection.jpg" src={siteConfig.videos.ritualFilm} />
    </section>
  );
}
