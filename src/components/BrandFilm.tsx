"use client";

import { useEffect, useRef } from "react";
import { T } from "./Storefront";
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
      <video
        ref={videoRef}
        controls
        playsInline
        muted
        preload="none"
        aria-label="The three Marrakissé jars on a rotating stone plinth"
        poster="/videos/collection.jpg"
      >
        <source media="(max-width:700px)" src="/videos/ritual-film-small.mp4" />
        <source src={siteConfig.videos.ritualFilm} />
      </video>
    </section>
  );
}
