"use client";

import { useShop } from "./Storefront";
import { useState } from "react";
import { LoyaltyCard, type LoyaltySnapshot } from "@/components/LoyaltyCard";
import styles from "./FindLoyaltyCard.module.css";

export function FindLoyaltyCard() {
  const { t, lang } = useShop();
  const [phone, setPhone] = useState("");
  const [loyalty, setLoyalty] = useState<LoyaltySnapshot | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setLoyalty(null);

    try {
      const response = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        loyalty: LoyaltySnapshot | null;
      };
      if (!response.ok || !result.ok) {
        setMessage("Check the number.|Vérifiez le numéro.|تحقق من الرقم.");
        return;
      }
      if (!result.loyalty) {
        setMessage(
          "No card yet.|Aucune carte pour ce numéro.|لا توجد بطاقة لهذا الرقم.",
        );
        return;
      }
      setLoyalty(result.loyalty);
    } catch {
      setMessage("Try again.|Réessayez.|حاول مجدداً.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <form className={styles.form} onSubmit={(event) => void lookup(event)}>
        <label>
          WhatsApp
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+971..."
            inputMode="tel"
            required
          />
        </label>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "…" : t("Show my card|Voir ma carte|عرض بطاقتي")}
        </button>
      </form>
      {message && <p className={styles.message}>{t(message)}</p>}
      {loyalty && (
        <div className={styles.card}>
          <LoyaltyCard {...loyalty} lang={lang} />
        </div>
      )}
    </div>
  );
}
