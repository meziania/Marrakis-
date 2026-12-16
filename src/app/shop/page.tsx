import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { T } from "@/components/Storefront";
import { RitualBuilder } from "@/components/Journal";
import { getVisibleProducts } from "@/lib/store";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop MARRAKISSE Moroccan hammam essentials.",
};

export default async function ShopPage() {
  const products = await getVisibleProducts();

  return (
    <>
      <div className={`container ${styles.page}`}>
        <Reveal className={styles.head}>
          <p className="eyebrow">
            <T>Shop|Boutique|المتجر</T>
          </p>
          <h1 className="section-title">
            <T>The collection|La collection|المجموعة</T>
          </h1>
          <p className="muted" style={{ marginTop: "0.85rem" }}>
            <a href="#builder">
              <T>Build your ritual|Composez votre rituel|صمّم طقوسك</T> ↓
            </a>
          </p>
        </Reveal>
        <div className={styles.grid}>
          {products.map((product) => (
            <Reveal key={product.id}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
      <RitualBuilder />
    </>
  );
}
