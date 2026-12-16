import { Ritual } from "@/components/Ritual";
import Link from "next/link";
import { BrandFilm } from "@/components/BrandFilm";
import { Hero } from "@/components/Hero";
import { HomeMotion } from "@/components/HomeMotion";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { getVisibleProducts } from "@/lib/store";
import { homeCollectionTitle } from "@/lib/collection";
import { instagramUrl, siteConfig } from "@/lib/config";
import styles from "./home.module.css";

export const dynamic = "force-dynamic";

const ritualOrder = [
  { id: "aker-fassi-nila", verb: "Exfoliate" },
  { id: "ghassoul", verb: "Purify" },
  { id: "nila-bleu", verb: "Reveal" },
];

export default async function HomePage() {
  const products = await getVisibleProducts();
  const steps = ritualOrder.flatMap((step, index) => {
    const product = products.find((item) => item.id === step.id);
    return product ? [{ ...step, product, number: String(index + 1).padStart(2, "0") }] : [];
  });

  return (
    <>
      <Hero hasRitual={steps.length > 0} />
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
                <p className="eyebrow">Collection</p>
                <h2 className="section-title">{homeCollectionTitle(products.length)}</h2>
              </div>
              <Link href="/shop" className="btn btn-outline">
                View all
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

      <section className={styles.ctaBand}>
        <Reveal>
          <p className="eyebrow">Follow the journey</p>
          <h2>Rituals shared on Instagram</h2>
          <p>
            Behind-the-scenes, hammam moments, and new drops — @{siteConfig.instagramHandle}
          </p>
          <div className={styles.ctaActions}>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold"
            >
              Visit Instagram
            </a>
            <Link href="/shop" className="btn btn-outline">
              Shop now
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
