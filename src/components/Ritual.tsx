"use client";

import { Atelier } from "./Atelier";
import { useShop } from "./Storefront";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { type Product } from "@/data/products";
import styles from "./Ritual.module.css";

type Step = { product: Product; verb: string; number: string };

export function Ritual({ steps }: { steps: Step[] }) {
  const { copy, t, money } = useShop();
  const [index, select] = useState(0);
  const section = useRef<HTMLElement>(null);
  const manual = useRef(false);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion:reduce), (max-width:800px)").matches
    )
      return;
    const update = () => {
      const el = section.current;
      if (
        !el ||
        manual.current ||
        el.querySelector(".viewing") ||
        el.contains(document.activeElement)
      )
        return;
      const { top, height } = el.getBoundingClientRect();
      if (top > innerHeight || top + height < 0) return;
      const progress = (innerHeight * 0.68 - top) / height;
      select(
        Math.max(
          0,
          Math.min(
            steps.length - 1,
            Math.floor((progress - 0.42) * steps.length * 1.85),
          ),
        ),
      );
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [steps.length]);
  const active = steps[index] ?? steps[0];
  const { product } = active;
  return (
    <section
      ref={section}
      id="ritual"
      className={styles.ritual}
      data-ritual
      aria-label="Explore the ritual"
    >
      <div className={styles.inner}>
        <div>
          <div data-ritual-copy>
            <p className="eyebrow">{t("The ritual|Le rituel|الطقوس")}</p>
            <h2>{t("Inside the hammam|Au hammam|داخل الحمّام")}</h2>
          </div>
          <div data-steps>
            {steps.map((step, i) => (
              <button
                key={step.product.id}
                data-step
                aria-pressed={active === step}
                onClick={() => {
                  manual.current = true;
                  select(i);
                }}
                type="button"
              >
                <small>{step.number}</small>
                {t(step.verb)}
                <span aria-hidden>{step === active ? "✦" : "+"}</span>
              </button>
            ))}
          </div>
        </div>
        <div data-arch className={styles.stage} aria-live="polite">
          <Atelier key={product.id} product={product} />
          <Link href={`/product/${product.slug}`} key={product.slug}>
            <h3>{copy(product)[0]}</h3>
            <p>
              {t("View product|Voir le produit|اكتشف المنتج")}　·　
              {money(product.price)}　→
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
