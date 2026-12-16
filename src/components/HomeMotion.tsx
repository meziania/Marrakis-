"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function HomeMotion() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to("[data-portal]", {
        yPercent: 6,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-intro]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      for (const section of document.querySelectorAll(
        ".story,.ingredients,.club,.gallery,.builder",
      )) {
        gsap.from(section.children, {
          y: 32,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 90%", once: true },
        });
      }
    });
    return () => media.revert();
  }, []);
  return null;
}
