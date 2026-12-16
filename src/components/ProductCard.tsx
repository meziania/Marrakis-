"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
import { productText, useShop } from "./Storefront";
import styles from "./ProductCard.module.css";
export function ProductCard({ product: p }: { product: Product }) {
  const { quick, copy, money, t, add } = useShop();
  const [name, sub] = copy(p);
  return (
    <article className={styles.card}>
      <Link href={"/product/" + p.slug}>
        <div className={styles.media} data-jar={p.id}>
          <Image
            className={productText[p.id] ? styles.cover : undefined}
            src={productText[p.id] ? "/ritual/" + p.id + ".webp" : p.image}
            alt={name}
            fill
            sizes="(max-width:900px) 85vw, 30vw"
          />
        </div>
        <div className={styles.meta} style={{ paddingTop: 18 }}>
          <p className={styles.subtitle}>{sub}</p>
          <h3 className={styles.name}>{name}</h3>
          <p>{money(p.price)}</p>
        </div>
      </Link>
      <div className="cardBtns">
        <button onClick={() => quick(p)}>
          {t("Quick view|Aperçu|نظرة سريعة")}
        </button>
        <button onClick={() => add([p])}>＋ {t("Add|Ajouter|أضف")}</button>
      </div>
    </article>
  );
}
