"use client";
import { useShop } from "@/components/Storefront";
export default function Cart() {
  const { show, t } = useShop();
  return (
    <div className="container section" style={{ marginTop: "var(--nav-h)" }}>
      <button className="btn btn-primary" onClick={() => show("bag")}>
        {t("Open bag|Ouvrir le panier|فتح السلة")}
      </button>
    </div>
  );
}
