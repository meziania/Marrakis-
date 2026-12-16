"use client";
import { useEffect, useRef, useState } from "react";
import { Atelier } from "./Atelier";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/products";
import { useShop } from "./Storefront";
import styles from "./Ritual.module.css";

type Step = { product: Product; verb: string; number: string };
export function Ritual({ steps }: { steps: Step[] }) {
  const { t, money, copy, lang, add } = useShop();
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, show] = useState(false);
  const section = useRef<HTMLElement>(null);
  const gesture = useRef<[number, number] | null>(null);
  const [index, setIndex] = useState(0);
  const manual = useRef<number | null>(null);
  const step = steps[index] ?? steps[0],
    p = step.product;
  function choose(i: number) {
    manual.current = scrollY;
    setIndex((i + steps.length) % steps.length);
  }
  useEffect(() => {
    const root = section.current!;
    const media = matchMedia(
      "(min-width:901px) and (min-height:650px) and (prefers-reduced-motion:no-preference)",
    );
    let frame = 0;
    function sync() {
      frame = 0;
      if (!media.matches || dialog.current?.open) return;
      const box = root.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const track = box.height - innerHeight;
      const progress = Math.min(1, Math.max(0, -box.top / Math.max(track, 1)));
      root.style.setProperty("--pan", String(progress));
      if (
        manual.current !== null &&
        Math.abs(scrollY - manual.current) < innerHeight * 0.32
      )
        return;
      manual.current = null;
      setIndex(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [steps.length]);
  return (
    <section
      ref={section}
      className={styles.track}
      data-ritual
      id="ritual"
      aria-label={t("The ritual|Le rituel|الطقوس")}
    >
      <div className={styles.stage} data-scene={p.id}>
        <div
          className={styles.landscape}
          onTouchStart={(e) => {
            const a = e.touches[0];
            gesture.current = [a.clientX, a.clientY];
          }}
          onTouchEnd={(e) => {
            if (!gesture.current) return;
            const a = e.changedTouches[0],
              dx = a.clientX - gesture.current[0],
              dy = a.clientY - gesture.current[1];
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy))
              choose(index + Math.sign(dx) * (lang === "ar" ? 1 : -1));
            gesture.current = null;
          }}
        >
          {steps.map((s) => (
            <Image
              key={s.product.id}
              fill
              src={"/ritual/" + s.product.id + ".webp"}
              alt=""
              sizes="(max-width:900px) 100vw, 76vw"
              className={s === step ? styles.active : ""}
            />
          ))}
        </div>
        <button
          className={styles.view}
          onClick={() => {
            show(true);
            dialog.current?.showModal();
          }}
        >
          {t("View in 3D|Voir en 3D|عرض ثلاثي الأبعاد")}　360°
        </button>
        <dialog
          className={styles.modal}
          ref={dialog}
          data-lenis-prevent
          onClose={() => show(false)}
        >
          <button
            className={styles.close}
            aria-label={t("Close|Fermer|إغلاق")}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <h3>{copy(p)[0]}</h3>
          {view && <Atelier startIn3D product={p} key={p.id} />}
        </dialog>
        <div className={styles.content}>
          <div className={styles.chapters} data-steps>
            {steps.map((s, i) => (
              <button
                type="button"
                data-step
                key={s.product.id}
                aria-pressed={step === s}
                onClick={() => choose(i)}
              >
                <bdi>{s.number}</bdi> {t(s.verb)}
              </button>
            ))}
          </div>
          <div key={p.id} className={styles.title}>
            <p>{copy(p)[1]}</p>
            <h2>
              {t(
                p.id === "ghassoul"
                  ? "Ghassoul|Ghassoul|الغاسول"
                  : p.id === "nila-bleu"
                    ? "Nila Bleu|Nila bleu|النيلة الزرقاء"
                    : "Aker Fassi & Nila|Aker Fassi et Nila|العكر الفاسي والنيلة",
              )}
            </h2>
            <div>
              {t(
                p.id === "ghassoul"
                  ? "A fine clay that turns silky with warm water.|Une argile fine qui devient soyeuse au contact de l’eau tiède.|طين ناعم يصبح حريرياً مع الماء الدافئ."
                  : p.id === "nila-bleu"
                    ? "A pinch of indigo for the final mask of the ritual.|Une pincée d’indigo pour le dernier masque du rituel.|لمسة من النيلة لقناع ختام الحمّام."
                    : "A rich, grainy scrub for slow circles on damp skin.|Un gommage généreux à masser en cercles sur peau humide.|مقشّر غني للتدليك بحركات دائرية على البشرة المبللة.",
              )}
            </div>
          </div>
          <div className={styles.actions}>
            <Link href={"/product/" + p.slug}>
              {t("Discover|Découvrir|اكتشف")} · {money(p.price)}{" "}
              <svg
                aria-hidden="true"
                width="11"
                height="11"
                viewBox="0 0 12 12"
              >
                <path
                  d="M1 11 11 1M2 1h9v9"
                  fill="none"
                  stroke="currentColor"
                />
              </svg>
            </Link>
            <button onClick={() => add([p])}>
              ＋ {t("Add to bag|Ajouter|أضف للسلة")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
