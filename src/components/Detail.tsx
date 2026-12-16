"use client";
import { useShop } from "./Storefront";
import { Atelier } from "./Atelier";
import type { Product } from "@/data/products";
export function Detail({ product: p }: { product: Product }) {
  const { t, copy, add, money, lang } = useShop();
  const [name, sub, story, use] = copy(p);
  return (
    <div className="detail">
      <Atelier product={p} />
      <div>
        <p className="eyebrow">{sub}</p>
        <h1>{name}</h1>
        <p>{story}</p>
        <div className="buy">
          <button className="btn btn-primary" onClick={() => add([p])}>
            {t("Add to bag|Ajouter au panier|أضف للسلة")} · {money(p.price)}
          </button>
        </div>
        {use && (
          <details open>
            <summary>
              {t("How to use|Conseils d’utilisation|طريقة الاستعمال")}
            </summary>
            <p>{use}</p>
          </details>
        )}
        {lang === "en" && !!p.benefits.length && (
          <details>
            <summary>Benefits</summary>
            <ul>
              {p.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary>{t("Delivery|Livraison|التوصيل")}</summary>
          <p>
            {t(
              "We confirm your address, fees and delivery time by WhatsApp before dispatch.|Nous confirmons votre adresse, les frais et le délai sur WhatsApp avant l’envoi.|نؤكد العنوان والرسوم وموعد التوصيل عبر واتساب قبل الشحن.",
            )}
          </p>
        </details>
      </div>
    </div>
  );
}
