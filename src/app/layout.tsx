import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Shell from "../components/Shell";
import { getAllMeta } from "../lib/content";
import { SITE } from "../lib/site";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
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
      <body className={poppins.variable}>
        <Shell meta={meta} buildDate={buildDate}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
