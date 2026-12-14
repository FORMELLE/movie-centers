import type { Metadata } from "next";
import { Crimson_Text, Poppins } from "next/font/google";
import "./globals.css";
import Shell from "../components/Shell";
import { getAllMeta } from "../lib/content";
import { SITE } from "../lib/site";

// Poppins : habillage du site (menus, titres de colonnes, pastilles...)
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// Crimson Text : texte des billets (articles, événements, images et sons)
const crimson = Crimson_Text({
  variable: "--font-crimson",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://superstes.fr"),
  title: { default: SITE.name, template: `%s — ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    title: SITE.name,
    description: SITE.description,
    url: "https://superstes.fr",
    siteName: SITE.name,
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const meta = getAllMeta();
  const buildDate = new Date().toISOString().slice(0, 10);

  return (
    <html lang="fr">
      <body className={`${poppins.variable} ${crimson.variable}`}>
        <Shell meta={meta} buildDate={buildDate}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
