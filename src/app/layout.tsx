import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Jost, Manrope } from "next/font/google";
import "./globals.css";
import CookieHinweis, { CookieEinstellungenLink } from "@/components/CookieHinweis";

const ueberschrift = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--schrift-titel", display: "swap" });
const text = Manrope({ subsets: ["latin"], variable: "--schrift-text", display: "swap" });

export const metadata: Metadata = {
  title: "Persönliche Videobotschaft vom Weihnachtsmann",
  description:
    "Der Weihnachtsmann spricht dein Kind mit Namen an, lobt es und zeigt sein Foto in seinem goldenen Buch. Jetzt persönliches Weihnachtsvideo bestellen.",
};

export const viewport: Viewport = { themeColor: "#0d1b33" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${ueberschrift.variable} ${text.variable}`}>
      <body>
        <div className="schnee" aria-hidden />
        <main className="inhalt">{children}</main>
        <footer className="fusszeile">
          <Link href="/">Startseite</Link>
          <Link href="/agb">AGB</Link>
          <Link href="/widerruf">Widerruf</Link>
          <Link href="/datenschutz">Datenschutz</Link>
          <Link href="/impressum">Impressum</Link>
          <CookieEinstellungenLink />
        </footer>
        <CookieHinweis />
      </body>
    </html>
  );
}
