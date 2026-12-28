import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Pointer } from "@/components/Shell";
import { Footer } from "@/components/Footer";
import { ProjectSelection } from "@/components/ProjectSelection";
import { Smooth } from "@/components/Smooth";
import { SiteMotion } from "@/components/SiteMotion";
import { site, socials } from "@/lib/site";
import "./globals.css";
import "./hero.css";
import "./sections.css";
import "./trading.css";
import "./home.css";
import "./motion.css";

const display = localFont({
  src: "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  variable: "--anton",
  weight: "400",
  display: "swap",
});
const body = localFont({
  src: "../node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2",
  variable: "--public",
  weight: "100 900",
  display: "swap",
});
const mono = localFont({
  src: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
  variable: "--plex",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: site,
  title: { default: "Hassan Irfan", template: "%s | Hassan Irfan" },
  description: "Hassan Irfan, full stack developer and trader in Lahore, Pakistan.",
};
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Hassan Irfan",
  url: site.href,
  image: new URL("/images/hassan.jpg", site).href,
  jobTitle: "Full Stack Developer",
  sameAs: Object.values(socials),
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={[body.variable, display.variable, mono.variable].join(" ")}
      data-scroll-behavior="smooth"
    >
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("portfolio:motion")==="off")document.documentElement.dataset.motion="off"}catch{}` }} />
        <script type="application/ld+json">{JSON.stringify(person).replace(/</g, "\\u003c")}</script>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <ProjectSelection>
          <main id="main">{children}</main>
        </ProjectSelection>
        <Footer />
        <SiteMotion />
        <Pointer />
        <Smooth />
      </body>
    </html>
  );
}
