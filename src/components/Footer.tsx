import Link from "next/link";
import { T } from "./Storefront";
import { instagramUrl, whatsappBaseUrl } from "@/lib/config";
export function Footer() {
  return (
    <footer className="signature">
      <Link href="/">MARRAKISSÉ</Link>
      <div>
        <Link href="/shop">
          <T>Shop|Boutique|المتجر</T>
        </Link>
        <Link href="/about">
          <T>Our story|La maison|قصتنا</T>
        </Link>
        <Link href="/loyalty">
          <T>Loyalty|Fidélité|الوفاء</T>
        </Link>
        <a href={whatsappBaseUrl}>WhatsApp</a>
        <a href={instagramUrl}>Instagram</a>
      </div>
      <small>
        © 2026 MARRAKISSÉ　·　
        <a href="https://cx-systems.vercel.app/">CX Systems</a>　·　
        <Link href="/admin">Admin</Link>
      </small>
    </footer>
  );
}
