"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/products";
import { whatsappBaseUrl } from "@/lib/config";

type Bag = Record<string, number>;
type Panel = "bag" | "quick" | "settings" | "sent" | null;
export type Language = "en" | "fr" | "ar";
const translate = (lang: Language) => (value: string) => {
  const parts = value.split("|");
  return parts[{ en: 0, fr: 1, ar: 2 }[lang]] ?? parts[0];
};
export const productText: Record<string, string[]> = {
  "aker-fassi-nila": [
    "Aker Fassi & Blue Nila|Aker Fassi et Nila bleu|العكر الفاسي والنيلة الزرقاء",
    "Body polish|Gommage corps|مقشّر الجسم",
    "A grainy blend of Aker Fassi, blue nila and plant oils for a gentle body scrub.|Un gommage aux huiles végétales, à l’aker fassi et au nila bleu pour une peau douce.|مقشر للجسم يجمع العكر الفاسي والنيلة الزرقاء والزيوت النباتية لملمس ناعم.",
    "Massage onto damp skin and rinse. Use once or twice a week.|Masser sur peau humide puis rincer, une à deux fois par semaine.|دلّكي البشرة المبللة ثم اشطفيها، مرة أو مرتين في الأسبوع.",
  ],
  ghassoul: [
    "Herbal Ghassoul|Ghassoul aux plantes|غاسول بالأعشاب",
    "Hair & body clay|Argile cheveux et corps|طين للشعر والجسم",
    "Moroccan mineral clay infused with herbs and flowers for hair and body.|Une argile marocaine infusée de plantes et de fleurs pour le corps et les cheveux.|طين مغربي معدني منقوع بالأعشاب والزهور للعناية بالشعر والجسم.",
    "Mix with warm water. Apply briefly, rinse and moisturise.|Mélanger avec de l’eau tiède. Laisser poser brièvement, rincer et hydrater.|اخلطيه بماء دافئ واتركيه قليلاً على الشعر أو الجسم ثم اشطفي ورطّبي.",
  ],
  "nila-bleu": [
    "Nila Bleu|Nila bleu|النيلة الزرقاء",
    "Mineral powder|Poudre minérale|مسحوق معدني",
    "An indigo powder used in traditional Moroccan hammam blends.|Une poudre indigo utilisée dans les mélanges traditionnels du hammam marocain.|مسحوق أزرق يُستعمل في خلطات الحمّام المغربي التقليدية.",
    "Prepare your mask according to the instructions on the jar.|Préparer le masque selon les indications du pot.|حضّري القناع وفق التعليمات المدونة على العبوة.",
  ],
};
function useStudio(products: Product[], language: Language) {
  const [lang, setLang] = useState(language),
    [currency, setCurrency] = useState("MAD"),
    [rate, setRate] = useState(1),
    [fxError, fxFail] = useState(false);
  const [bag, setBag] = useState<Bag>({}),
    [panel, show] = useState<Panel>(null),
    [selected, pick] = useState<Product | null>(null);
  const t = translate(lang);
  const path = usePathname();
  useEffect(() => {
    const handle = requestAnimationFrame(() =>
      show(path === "/cart" ? "bag" : null),
    );
    return () => cancelAnimationFrame(handle);
  }, [path]);
  useEffect(() => {
    const restore = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("marrakisse.bag") || "{}",
        );
        setBag(
          Object.fromEntries(
            products
              .filter(
                (p) =>
                  Number.isInteger(saved[p.id]) &&
                  saved[p.id] > 0 &&
                  saved[p.id] <= 20,
              )
              .map((p) => [p.id, saved[p.id]]),
          ),
        );
        const code = localStorage.getItem("marrakisse.currency");
        if (code && ["EUR", "AED", "USD"].includes(code)) setCurrency(code);
      } catch {}
    };
    const handle = requestAnimationFrame(restore);
    window.addEventListener("storage", restore);
    return () => {
      cancelAnimationFrame(handle);
      window.removeEventListener("storage", restore);
    };
  }, [products]);
  useEffect(() => {
    if (currency === "MAD") return;
    const cancel = new AbortController();
    fetch("https://open.er-api.com/v6/latest/MAD", { signal: cancel.signal })
      .then((r) => r.json())
      .then((data) => {
        const value = data.rates?.[currency];
        if (
          !Number.isFinite(value) ||
          value <= 0 ||
          Date.now() - data.time_last_update_unix * 1000 > 7 * 86400000
        )
          throw Error();
        if (!cancel.signal.aborted) setRate(value);
      })
      .catch(() => {
        if (!cancel.signal.aborted) {
          setCurrency("MAD");
          setRate(1);
          fxFail(true);
        }
      })
      .finally(() => clearTimeout(timer));
    const timer = setTimeout(() => {
      if (!cancel.signal.aborted) {
        cancel.abort();
        setCurrency("MAD");
        setRate(1);
        fxFail(true);
      }
    }, 9000);
    return () => {
      clearTimeout(timer);
      cancel.abort();
    };
  }, [currency]);
  function changeCurrency(code: string) {
    if (code !== currency) {
      setRate(1);
      setCurrency(code);
      fxFail(false);
      try {
        localStorage.setItem("marrakisse.currency", code);
      } catch {}
    }
  }
  function changeLanguage(code: Language) {
    document.cookie =
      "language=" + code + "; Path=/; SameSite=Lax; Max-Age=31536000";
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
    setLang(code);
  }
  function save(next: Bag) {
    setBag(next);
    try {
      localStorage.setItem("marrakisse.bag", JSON.stringify(next));
    } catch {}
  }
  function add(list: Product[]) {
    const next = { ...bag };
    for (const p of list) next[p.id] = Math.min(20, (next[p.id] || 0) + 1);
    save(next);
    show("bag");
  }
  function quick(p: Product) {
    pick(p);
    show("quick");
  }
  function money(value: number) {
    return rate === 1
      ? value + " DH"
      : "≈ " + (value * rate).toFixed(2) + " " + currency;
  }
  function copy(p: Product) {
    const row = productText[p.id];
    return row && lang !== "en"
      ? row.map(t)
      : [p.name, p.subtitle, p.description, p.howToUse || ""];
  }
  const lines = products.filter((p) => bag[p.id] > 0);
  const count = lines.reduce((n, p) => n + bag[p.id], 0);
  const total = lines.reduce((n, p) => n + bag[p.id] * p.price, 0);
  return {
    bag,
    save,
    add,
    quick,
    selected,
    panel,
    show,
    lang,
    changeLanguage,
    currency,
    changeCurrency,
    fxError,
    rate,
    t,
    money,
    copy,
    lines,
    count,
    total,
    products,
  };
}
const Context = createContext<ReturnType<typeof useStudio> | null>(null);
export function useShop() {
  const ctx = useContext(Context);
  if (!ctx) throw Error("Missing shop");
  return ctx;
}
export function T({ children }: { children: string }) {
  return useShop().t(children);
}
export function Storefront({
  products,
  language,
  children,
}: {
  products: Product[];
  language: Language;
  children: ReactNode;
}) {
  const studio = useStudio(products, language);
  const path = usePathname();
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setPast(scrollY > innerHeight * 0.6);
      document.documentElement.style.setProperty(
        "--read",
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <Context.Provider value={studio}>
      <div className="read" />
      {children}
      {past && (
        <a
          className="contact"
          href={whatsappBaseUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M4 17a10 10 0 1 1 3 3l-5 2z" />
            <path d="M8 7q-2 6 7 10l2-2-3-2-1 1-3-3 1-1-2-3Z" />
          </svg>
        </a>
      )}
      <Panels key={path} />
    </Context.Provider>
  );
}
function Panels() {
  const {
    panel,
    show,
    t,
    selected: p,
    copy,
    money,
    add,
    lang,
    changeLanguage,
    currency,
    changeCurrency,
    fxError,
    rate,
    bag,
    lines,
    save,
    total,
  } = useShop();
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, busy] = useState(false),
    [error, fail] = useState(""),
    [receipt, setReceipt] = useState("");
  useEffect(() => {
    const d = ref.current!;
    if (panel) {
      d.showModal();
      d.scrollTop = 0;
      d.querySelector("button")?.focus();
    } else d.close();
  }, [panel]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    busy(true);
    fail("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          items: lines.map((p) => ({
            productId: p.id,
            quantity: bag[p.id],
            unitPrice: p.price,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        fail(
          response.status === 409
            ? "Price changed. Reload the page.|Prix modifié. Rechargez la page.|تغير السعر. أعد تحميل الصفحة."
            : "Check your details and retry.|Vérifiez vos coordonnées et réessayez.|تحقق من بياناتك وحاول مجدداً.",
        );
        return;
      }
      setReceipt(result.orderId + " · " + result.total + " DH");
      save({});
      show("sent");
    } catch {
      fail(
        "Connection interrupted. Check with us before retrying.|Connexion interrompue. Contactez-nous avant de réessayer.|انقطع الاتصال. تواصل معنا قبل إعادة الطلب.",
      );
    } finally {
      busy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      className="drawer"
      data-lenis-prevent
      aria-label={t("Boutique|Boutique|المتجر")}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) show(null);
      }}
      onClick={(e) => {
        if (!pending && e.target === ref.current) {
          const box = ref.current.getBoundingClientRect();
          if (e.clientX < box.left || e.clientX > box.right) show(null);
        }
      }}
    >
      <button
        disabled={pending}
        className="dismiss"
        aria-label={t("Close|Fermer|إغلاق")}
        onClick={() => show(null)}
      >
        ×
      </button>
      {panel === "settings" && (
        <>
          <h2>{t("Preferences|Préférences|التفضيلات")}</h2>
          <label>
            {t("Language|Langue|اللغة")}
            <select
              value={lang}
              onChange={(e) => changeLanguage(e.target.value as Language)}
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
            </select>
          </label>
          <label>
            {t("Display currency|Devise affichée|عملة العرض")}
            <select
              value={currency}
              onChange={(e) => changeCurrency(e.target.value)}
            >
              {["MAD", "EUR", "AED", "USD"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <p>
            {t(
              "Estimates only. Orders in MAD.|Estimation uniquement. Commandes en MAD.|الأسعار تقريبية. الطلب بالدرهم المغربي.",
            )}{" "}
            <a href="https://www.exchangerate-api.com/">ExchangeRate-API</a>
          </p>
          {fxError && (
            <p role="alert">
              {t("Rates unavailable|Taux indisponibles|الصرف غير متاح")}
            </p>
          )}
          {currency !== "MAD" && (
            <p role="status">
              {rate === 1 ? "…" : "1 MAD ≈ " + rate.toFixed(4) + " " + currency}
            </p>
          )}
          <button className="btn btn-primary" onClick={() => show(null)}>
            {t("Done|Valider|تم")}
          </button>
        </>
      )}
      {panel === "quick" && p && (
        <>
          <Image
            className="quickPic"
            src={p.image}
            width={400}
            height={400}
            alt=""
          />
          <h2>{copy(p)[0]}</h2>
          <p>{copy(p)[2]}</p>
          <button className="btn btn-primary" onClick={() => add([p])}>
            {t("Add to bag|Ajouter au panier|أضف للسلة")} · {money(p.price)}
          </button>
          <Link onClick={() => show(null)} href={"/product/" + p.slug}>
            {t("View product|Voir le produit|اكتشف المنتج")} →
          </Link>
        </>
      )}
      {panel === "sent" && (
        <>
          <h2>{t("Request received|Demande reçue|تلقّينا طلبك")}</h2>
          <p dir="ltr">{receipt}</p>
          <p>
            {t(
              "We’ll confirm delivery on WhatsApp.|Nous confirmerons la livraison sur WhatsApp.|سنتواصل معك عبر واتساب لتأكيد التوصيل.",
            )}
          </p>
          <Link href="/loyalty" onClick={() => show(null)}>
            {t("Find my card|Voir ma carte|بطاقتي")}
          </Link>
        </>
      )}
      {panel === "bag" && (
        <>
          <h2>{t("Your bag|Votre panier|سلّتك")}</h2>
          {!lines.length ? (
            <>
              <p>
                {t("Your bag is empty.|Votre panier est vide.|سلّتك فارغة.")}
              </p>
              <Link href="/shop" onClick={() => show(null)}>
                {t(
                  "Explore the collection|Découvrir la collection|اكتشف المجموعة",
                )}
              </Link>
            </>
          ) : (
            <>
              {lines.map((item) => (
                <div className="line" key={item.id}>
                  <Image src={item.image} alt="" width={86} height={86} />
                  <div>
                    <strong>{copy(item)[0]}</strong>
                    <div className="qty">
                      {[-1, 1].map((delta) => (
                        <span key={delta}>
                          <button
                            disabled={
                              pending || (delta === 1 && bag[item.id] >= 20)
                            }
                            aria-label={
                              (delta === 1 ? "+" : "−") + " " + copy(item)[0]
                            }
                            onClick={() =>
                              save({ ...bag, [item.id]: bag[item.id] + delta })
                            }
                          >
                            {delta === 1 ? "+" : "−"}
                          </button>
                          {delta === -1 && bag[item.id]}
                        </span>
                      ))}
                      <button
                        disabled={pending}
                        onClick={() => save({ ...bag, [item.id]: 0 })}
                      >
                        {t("Remove|Retirer|حذف")}
                      </button>
                    </div>
                  </div>
                  <bdi>{money(item.price * bag[item.id])}</bdi>
                </div>
              ))}
              <strong>
                {t("Subtotal|Sous-total|المجموع")} · {total} DH{" "}
                {rate !== 1 && money(total)}
              </strong>
              <p>
                {t(
                  "We confirm your order and delivery fee on WhatsApp. No online payment.|Commande et frais de livraison confirmés sur WhatsApp. Aucun paiement en ligne.|نؤكد طلبك ورسوم الشحن عبر واتساب. لا يوجد دفع إلكتروني.",
                )}
              </p>
              <form onSubmit={submit}>
                <label>
                  {t("Name|Nom|الاسم")}
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </label>
                <label>
                  WhatsApp
                  <input
                    dir="ltr"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    pattern="[+]?[0-9]{8,15}"
                    placeholder="+212600000000"
                  />
                </label>
                <label>
                  {t("Email|E-mail|البريد الإلكتروني")}
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={120}
                  />
                </label>
                {error && <p role="alert">{t(error)}</p>}
                <button disabled={pending} className="btn btn-primary">
                  {pending
                    ? "…"
                    : t("Request order|Envoyer la demande|إرسال الطلب")}
                </button>
              </form>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
