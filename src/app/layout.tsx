import type { Metadata } from "next";
import { Storefront } from "@/components/Storefront";
import { getVisibleProducts } from "@/lib/store";

import { cookies, headers } from "next/headers";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-naskh-arabic";
import "@fontsource/noto-sans-tifinagh";
import "@fontsource/rakkas";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { siteConfig } from "@/lib/config";
import "./globals.css";
import "./studio.css";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Moroccan Hammam Rituals`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isAdmin = pathname.startsWith("/admin");

  const pref = (await cookies()).get("language")?.value;
  const language = !isAdmin && (pref === "ar" || pref === "fr") ? pref : "en";
  return (
    <html lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
      <body>
        <Providers>
          {isAdmin ? (
            children
          ) : (
            <Storefront
              language={language}
              products={await getVisibleProducts()}
            >
              <Header />
              <main className="site-main">{children}</main>
              <Footer />
            </Storefront>
          )}
        </Providers>
      </body>
    </html>
  );
}
