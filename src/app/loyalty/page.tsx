import { T } from "@/components/Storefront";
import type { Metadata } from "next";
import { FindLoyaltyCard } from "@/components/FindLoyaltyCard";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Loyalty",
  description:
    "Find your MARRAKISSÉ loyalty card with the phone number used to order.",
};

export default function LoyaltyPage() {
  return (
    <div className={`container ${styles.page}`}>
      <p className="eyebrow">
        <T>Loyalty|Fidélité|الوفاء</T>
      </p>
      <h1 className="section-title">
        <T>Your card|Votre carte|بطاقتك</T>
      </h1>
      <p className={styles.lead}>
        <T>
          Enter your WhatsApp number to see your stamps after
          confirmation.|Saisissez votre numéro WhatsApp pour retrouver vos
          tampons après confirmation.|أدخل رقم واتساب لرؤية الأختام بعد تأكيد
          الشراء.
        </T>
      </p>
      <FindLoyaltyCard />
    </div>
  );
}
