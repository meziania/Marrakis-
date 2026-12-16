import { Detail } from "@/components/Detail";
import { T } from "@/components/Storefront";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/data/products";
import { getProductFromStore, getVisibleProducts } from "@/lib/store";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductFromStore(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.tagline,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductFromStore(slug);
  if (!product) notFound();
  const others = (await getVisibleProducts()).filter(
    (item) => item.id !== product.id,
  );

  return (
    <div className={`container ${styles.page}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.image,
            sku: product.id,
            brand: { "@type": "Brand", name: "MARRAKISSÉ" },
            offers: {
              "@type": "Offer",
              priceCurrency: "MAD",
              price: product.price,
              url: "/product/" + product.slug,
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Detail product={product} />
      {others.length > 0 && (
        <section className={styles.related}>
          <h2 className="section-title">
            <T>Also in the collection|À découvrir aussi|من المجموعة أيضاً</T>
          </h2>
          <div className={styles.relatedGrid}>
            {others.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
