"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Product } from "@/data/products";
import { productText, useShop } from "./Storefront";

export function Atelier({
  product,
  hero = false,
}: {
  product: Product;
  hero?: boolean;
}) {
  const { t, copy } = useShop();
  const [view, setView] = useState(false),
    [open, setOpen] = useState(false),
    [failed, fail] = useState(false),
    [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(0);
  const lid = useRef(false);
  useEffect(() => {
    if (!view) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import("./jar")
      .then(({ renderJar }) => {
        if (disposed) return;
        cleanup = renderJar(canvas.current!, product.id, angle, lid);
        setReady(true);
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [view, product.id]);
  const toggle = () => {
    setReady(false);
    setView(!view);
  };
  if (!productText[product.id])
    return (
      <Image src={product.image} alt={product.name} width={650} height={650} />
    );
  return (
    <div
      className={"atelier " + (hero ? "inHero " : "") + (view ? "viewing" : "")}
      data-jar={product.id}
    >
      {(!hero || view) && (
        <div className="vessel">
          {(!view || failed) && (
            <Image
              src={product.image}
              alt={copy(product)[0]}
              width={690}
              height={690}
              sizes="(max-width:700px) 85vw, 40vw"
            />
          )}
          {view && !failed && (
            <canvas
              ref={canvas}
              aria-label={copy(product)[0] + " 360°"}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") angle.current += 0.4;
                if (e.key === "ArrowLeft") angle.current -= 0.4;
              }}
            />
          )}
          {view && !ready && !failed && (
            <span className="loading">MARRAKISSÉ</span>
          )}
        </div>
      )}
      <div className="tools">
        {view && ready && (
          <>
            <button
              aria-label={t("Rotate left|Tourner à gauche|دوران لليسار")}
              onClick={() => (angle.current -= 0.8)}
            >
              ←
            </button>
            <button
              onClick={() => {
                lid.current = !open;
                setOpen(!open);
              }}
            >
              {open
                ? t("Close jar|Refermer|إغلاق العبوة")
                : t("Open jar|Ouvrir|فتح العبوة")}
            </button>
            <button
              aria-label={t("Rotate right|Tourner à droite|دوران لليمين")}
              onClick={() => (angle.current += 0.8)}
            >
              →
            </button>
          </>
        )}
        {failed ? (
          <small>{t("3D unavailable|3D indisponible|العرض غير متاح")}</small>
        ) : null}
        {(!failed || hero) && (
          <button
            aria-label={view && hero ? t("Close|Fermer|إغلاق") : undefined}
            onClick={toggle}
          >
            {view
              ? hero
                ? "×"
                : t("Photo|Photo|صورة")
              : t("View in 3D|Voir en 3D|عرض ثلاثي الأبعاد") + "　360°"}
          </button>
        )}
      </div>
    </div>
  );
}
