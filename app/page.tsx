import { Hero } from "@/components/Hero";
import { Introduction } from "@/components/Introduction";
import { Manifesto } from "@/components/Manifesto";
import { Modes, Architecture } from "@/components/Explore";
import { Films } from "@/components/Projects";
import { Work } from "@/components/Work";
import { HomeMotion } from "@/components/HomeMotion";
import { TradingIntro } from "@/components/Trading";
import { meta } from "@/lib/site";
export const metadata = meta(
  "/",
  "Full Stack Developer & Trader",
  "Explore Hassan Irfan’s software products, personal trading playbooks and cybersecurity studies in Lahore, Pakistan.",
);
export default function Home() {
  return (
    <div className="folio">
      <HomeMotion />
      <Introduction />
      <Hero />
      <Manifesto />
      <Work />
      <Modes />
      <TradingIntro />
      <Architecture home />
      <Films home />
    </div>
  );
}
