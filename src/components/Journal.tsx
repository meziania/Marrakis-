"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { T, useShop, productText } from "./Storefront";
import { instagramUrl } from "@/lib/config";

export function Story() {
  return (
    <section className="story container section">
      <div>
        <p className="eyebrow">
          <T>The house|La maison|دار مراكيسه</T>
        </p>
        <h2>
          <T>A slower kind of care|Le temps du soin|لحظات للعناية</T>
        </h2>
      </div>
      <div>
        <p>
          <T>
            Warm water, a handful of clay, a quiet moment. Marrakissé brings the
            textures of the Moroccan hammam into your daily routine.|De l’eau
            chaude, une poignée d’argile, un moment de calme. Marrakissé invite
            les textures du hammam marocain dans votre quotidien.|ماء دافئ وحفنة
            من الطين ولحظة هدوء. مع مراكيسه، ترافقك طقوس الحمّام المغربي في
            عنايتك اليومية.
          </T>
        </p>
        <Link href="/about">
          <T>Our story|Notre histoire|قصتنا</T> →
        </Link>
      </div>
    </section>
  );
}
export function RitualBuilder() {
  const { t, products, copy, add, money } = useShop();
  const options = products.filter((p) => productText[p.id]);
  const [ids, set] = useState<string[]>([]);
  const chosen = options.filter((p) => ids.includes(p.id));
  if (!options.length) return null;
  return (
    <section className="builder" id="builder">
      <div className="container">
        <div>
          <p className="eyebrow">
            {t("Your selection|Votre sélection|اختياراتك")}
          </p>
          <h2>{t("Build your ritual|Composez votre rituel|صمّم طقوسك")}</h2>
          <p>
            {t(
              "What would you like to do? Select one or more.|De quoi avez-vous envie ? Choisissez une ou plusieurs étapes.|ما الذي ترغب به؟ اختر خطوة واحدة أو أكثر.",
            )}
          </p>
          <div className="options">
            {options.map((p) => (
              <button
                key={p.id}
                aria-pressed={ids.includes(p.id)}
                onClick={() =>
                  set(
                    ids.includes(p.id)
                      ? ids.filter((i) => i !== p.id)
                      : [...ids, p.id],
                  )
                }
              >
                {t(
                  p.id === "ghassoul"
                    ? "Cleanse hair & body|Purifier corps et cheveux|تنظيف الشعر والجسم"
                    : p.id === "nila-bleu"
                      ? "Mix a mask|Préparer un masque|تحضير قناع"
                      : "Exfoliate|Exfolier|تقشير الجسم",
                )}
              </button>
            ))}
          </div>
          <button
            className="linkBtn"
            onClick={() => set(options.map((p) => p.id))}
          >
            {t(
              "Select the full set|Choisir le coffret complet|اختيار المجموعة الكاملة",
            )}
          </button>
        </div>
        <div className="selection">
          {(chosen.length ? chosen : options).map((p) => (
            <div key={p.id}>
              <Image src={p.image} alt="" width={72} height={72} />
              <span>{copy(p)[0]}</span>
              <bdi>{money(p.price)}</bdi>
            </div>
          ))}
          <button
            className="btn btn-primary"
            disabled={!chosen.length}
            onClick={() => add(chosen)}
          >
            {!chosen.length
              ? t("Choose a step|Choisir une étape|اختر خطوة")
              : t("Add selection|Ajouter la sélection|أضف الاختيارات") +
                " · " +
                money(chosen.reduce((a, p) => a + p.price, 0))}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Ingredients() {
  const { products, t, copy } = useShop();
  return (
    <section className="ingredients container section">
      <h2>{t("Raw materials|Les matières|المكوّنات")}</h2>
      <div>
        {products
          .filter((p) => productText[p.id])
          .map((p, i) => (
            <details key={p.id} name="material" open={i === 0}>
              <summary>{copy(p)[0]}</summary>
              <p>{t(productText[p.id][2])}</p>
              <Link href={"/product/" + p.slug}>
                {t("Discover|Découvrir|اكتشف")} →
              </Link>
            </details>
          ))}
      </div>
    </section>
  );
}
export function Journal() {
  return (
    <>
      <section className="club">
        <p className="eyebrow">MARRAKISSÉ</p>
        <h2>
          <T>The loyalty club|Le cercle fidélité|نادي الوفاء</T>
        </h2>
        <p>
          <T>
            Each confirmed order adds a stamp to your digital card.|Chaque
            commande confirmée ajoute un tampon à votre carte digitale.|كل طلب
            مؤكد يضيف ختماً إلى بطاقتك الرقمية.
          </T>
        </p>
        <Link className="btn btn-gold" href="/loyalty">
          <T>Find my card|Ma carte|بطاقتي</T>
        </Link>
      </section>
      <section className="gallery">
        <a href={instagramUrl}>Instagram 　@Marrakisse0 ↗</a>
        <div>
          {["2.6", "4.2", "7.5"].map((n) => (
            <a href={instagramUrl} key={n} aria-label="Instagram">
              <Image
                src={"/videos/story-" + n + ".jpg"}
                width={600}
                height={430}
                sizes="33vw"
                alt=""
              />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
export type Proof = {
  review?: { quote: string; author: string; verified: true };
  comparison?: {
    before: string;
    after: string;
    caption: string;
    consented: true;
  };
};
export function Evidence({ entries }: { entries: Proof[] }) {
  const [position, move] = useState(50);
  if (!entries.length) return null;
  return (
    <section className="section container">
      {entries.map(({ review, comparison }, i) => (
        <div className="proof" key={i}>
          {comparison?.consented && (
            <figure>
              <div>
                <Image src={comparison.after} fill alt="After" />
                <Image
                  src={comparison.before}
                  fill
                  alt="Before"
                  style={{ clipPath: "inset(0 " + (100 - position) + "% 0 0)" }}
                />
                <input
                  dir="ltr"
                  type="range"
                  aria-label="Before / After"
                  value={position}
                  onChange={(e) => move(Number(e.target.value))}
                />
              </div>
              <figcaption>{comparison.caption}</figcaption>
            </figure>
          )}
          {review?.verified && (
            <blockquote>
              “{review.quote}”<br />
              <small>
                {review.author} ·{" "}
                <T>Verified purchase|Achat vérifié|شراء موثّق</T>
              </small>
            </blockquote>
          )}
        </div>
      ))}
    </section>
  );
}
