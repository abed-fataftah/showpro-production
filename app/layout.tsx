import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import "../styles/global.css";
import { Header } from "../components/Header/Header";
import { Footer } from "../components/Footer/Footer";
import { PhoneBar } from "../components/PhoneBar/PhoneBar";
import { ScrollFX } from "../components/client/ScrollFX/ScrollFX";
import { getSiteUrl } from "../lib/site-url";
import { seo } from "../content/seo";
import { siteSettings } from "../content/site-settings";

// Both faces are downloaded at build time and served from this origin (CSP: font-src 'self').
const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: siteSettings.businessName,
  description: seo.home.description,
  applicationName: siteSettings.businessName,
  openGraph: { siteName: siteSettings.businessName, type: "website", locale: "en", images: [{ url: "/" + seo.home.ogImage, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <PhoneBar />
        <ScrollFX />
      </body>
    </html>
  );
}