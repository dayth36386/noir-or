import type { Metadata, Viewport } from "next";
import {
  Bodoni_Moda,
  Chonburi,
  IBM_Plex_Sans_Thai,
  Instrument_Sans,
} from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import "../globals.css";
import ChapterNav from "@/components/ChapterNav";
import HeaderControls from "@/components/HeaderControls";
import SceneLayer from "@/components/SceneLayer";
import ScrollDirector from "@/components/ScrollDirector";
import { hasLang, LANGS, UI } from "@/lib/i18n";
import { THEME_BOOT } from "@/lib/theme";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

// Thai companions: Chonburi shares Bodoni's high-contrast Didone stroke, Plex Sans Thai keeps body text plain and looped
const chonburi = Chonburi({
  variable: "--font-chonburi",
  subsets: ["thai"],
  weight: "400",
});

const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai"],
  weight: ["400", "500"],
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  return {
    title: UI[lang].title,
    description: UI[lang].description,
    alternates: { languages: { th: "/th", en: "/en" } },
  };
}

export const viewport: Viewport = {
  themeColor: "#121013",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();

  return (
    <html
      lang={lang}
      // data-theme is owned by the boot script and the theme toggle, never by React
      suppressHydrationWarning
      className={`${bodoni.variable} ${instrument.variable} ${chonburi.variable} ${plexThai.variable}`}
    >
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {THEME_BOOT}
        </Script>
        {/* the 3D stage lives in the layout so it stays put when the language changes */}
        <SceneLayer lang={lang} />
        <ScrollDirector />
        <div className="reading-band" aria-hidden />

        <header className="site-header fixed inset-x-0 top-0 z-20">
          <div className="page-grid">
            <div className="col-span-full flex items-center justify-between gap-6 py-4">
              <a href="#top" className="font-display text-2xl text-ink">
                Noir &amp; Or
              </a>
              <div className="flex items-center gap-7">
                <div className="hidden md:block">
                  <ChapterNav lang={lang} />
                </div>
                <HeaderControls lang={lang} />
              </div>
            </div>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
