"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice, type Product } from "@/data/products";
import styles from "./Ritual.module.css";

type Step = { product: Product; verb: string; number: string };

export function Ritual({ steps }: { steps: Step[] }) {
  const [index, select] = useState(0);
  const active = steps[index] ?? steps[0];
  const { product } = active;
  return (
    <section id="ritual" className={styles.ritual} data-ritual aria-label="Explore the ritual">
      <div className={styles.inner}>
        <div>
          <div data-ritual-copy>
            <p className="eyebrow">The ritual</p>
            <h2>Inside the hammam</h2>
          </div>
          <div data-steps>
            {steps.map((step, i) => (
              <button key={step.product.id} data-step aria-pressed={active === step}
                onClick={() => select(i)} type="button">
                <small>{step.number}</small>{step.verb}
                <span aria-hidden>{step === active ? "✦" : "+"}</span>
              </button>
            ))}
          </div>
        </div>
        <div data-arch className={styles.stage} aria-live="polite">
          <Link href={`/product/${product.slug}`} key={product.id}>
            <Image src={product.image} alt="" width={600} height={600} sizes="(max-width:700px) 65vw, 340px"/>
            <h3>{product.name}</h3>
            <p>View product　·　{formatPrice(product.price)}　→</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
