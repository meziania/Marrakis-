import { Ritual } from "@/components/Ritual";
import Link from "next/link";
import { BrandFilm } from "@/components/BrandFilm";
import { Hero } from "@/components/Hero";
import { HomeMotion } from "@/components/HomeMotion";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { getVisibleProducts } from "@/lib/store";
import {
  Story,
  Ingredients,
  RitualBuilder,
  Journal,
  Evidence,
  type Proof,
} from "@/components/Journal";
import { T } from "@/components/Storefront";

import styles from "./home.module.css";
const approved: Proof[] = [];

export const dynamic = "force-dynamic";

const ritualOrder = [
  { id: "aker-fassi-nila", verb: "Exfoliate|Exfolier|تقشير" },
  { id: "ghassoul", verb: "Purify|Purifier|تنقية" },
  { id: "nila-bleu", verb: "Reveal|Révéler|إشراقة" },
];

export default async function HomePage() {
  const products = await getVisibleProducts();
  const steps = ritualOrder.flatMap((step, index) => {
    const product = products.find((item) => item.id === step.id);
    return product
      ? [{ ...step, product, number: String(index + 1).padStart(2, "0") }]
      : [];
  });

  return (
    <>
      <Hero hasRitual={steps.length > 0} />
      <Story />
      {steps.length > 0 && (
        <>
          <HomeMotion />
          <Ritual steps={steps} />
        </>
      )}

      <BrandFilm />

      <section className="section">
        <div className="container">
          <Reveal>
            <div className={styles.productsHead}>
              <div>
                <p className="eyebrow">
                  <T>The boutique|La boutique|المتجر</T>
                </p>
                <h2 className="section-title">
                  <T>The collection|La collection|المجموعة</T>
                </h2>
              </div>
              <Link href="/shop" className="btn btn-outline">
                <T>View all|Tout voir|عرض الكل</T>
              </Link>
            </div>
          </Reveal>
          <div className={styles.grid}>
            {products.map((product) => (
              <Reveal key={product.id}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Ingredients />
      <Evidence entries={approved} />
      <RitualBuilder />
      <Journal />
    </>
  );
}
