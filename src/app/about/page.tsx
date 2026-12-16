import { T } from "@/components/Storefront";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { instagramUrl, siteConfig, whatsappBaseUrl } from "@/lib/config";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of MARRAKISSE — Moroccan hammam rituals for modern care.",
};

export default function AboutPage() {
  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.layout}>
        <Reveal className={styles.copy}>
          <p className="eyebrow">
            <T>Our story|Notre histoire|قصتنا</T>
          </p>
          <h1 className="section-title">{siteConfig.name}</h1>
          <p>
            <T>
              In a Moroccan hammam, the ritual begins with warmth. Water softens
              the clay, hands work the scrub, and a little indigo powder colours
              the bowl.|Au hammam marocain, tout commence par la chaleur. L’eau
              assouplit l’argile, les mains travaillent le gommage et un peu de
              poudre indigo colore le bol.|في الحمّام المغربي يبدأ كل شيء بالدفء.
              يلين الطين بالماء وتوزّع الأيدي المقشّر وتلوّن النيلة الوعاء بالأزرق.
            </T>
          </p>
          <p>
            <T>
              Marrakissé brings these textures home through Aker Fassi, herbal
              ghassoul and blue nila.|Marrakissé réunit ces textures chez vous
              avec l’aker fassi, le ghassoul aux plantes et le nila bleu.|تجمع
              مراكيسه هذه المكوّنات في بيتك من خلال العكر الفاسي والغاسول
              بالأعشاب والنيلة الزرقاء.
            </T>
          </p>
          <div className={styles.links}>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              @{siteConfig.instagramHandle}
            </a>
            <a
              href={`${whatsappBaseUrl}?text=${encodeURIComponent(
                "Hello MARRAKISSE!",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              WhatsApp
            </a>
            <Link href="/shop" className="btn btn-outline">
              <T>Shop|Boutique|المتجر</T>
            </Link>
          </div>
        </Reveal>
        <Reveal className={styles.media} y={50}>
          <Image
            src="/products/ghassoul.jpg"
            alt="Herbal-Infused Ghassoul"
            fill
            sizes="(max-width: 900px) 100vw, 40vw"
            style={{ objectFit: "cover" }}
          />
        </Reveal>
      </div>
    </div>
  );
}
