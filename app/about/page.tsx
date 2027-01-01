import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { meta } from "@/lib/site";
import { PageTitle } from "@/components/PageTitle";
export const metadata = meta(
  "/about",
  "About",
  "Meet Hassan Irfan, a developer, forex and gold trader, and BS Cyber Security student at the University of Central Punjab in Lahore.",
);
export default function About() {
  return (
    <article className="wrap about">
      <div className="page-head">
        <PageTitle title="Hassan Irfan" form="shield" />
        <p>
          I’m a full stack developer, a forex and gold trader, and a cybersecurity student based in
          Lahore, Pakistan.
        </p>
      </div>
      <div className="duo">
        <Image
          sizes="(max-width: 760px) 90vw, min(42vw, 820px)"
          width={1200}
          height={2131}
          src="/images/hassan-about.webp"
          alt="Hassan Irfan sitting outside with his phone"
          preload
        />
        <div className="prose-list">
          <section>
            <h2>Learning by building</h2>
            <p>
              I like working on problems I can put in someone’s hands. Building a puzzle platform taught
              me to think about the difference between a game, a session and a player’s progress.
            </p>
            <Link href="/projects" className="text-link">
              Explore my work <ArrowUpRight size={18} />
            </Link>
          </section>
          <section>
            <h2>Studying security</h2>
            <p>
              I’m pursuing a BS in Cyber Security at the University of Central Punjab. When I design a
              feature, I try to understand what each part of the system can trust and how it might fail.
            </p>
          </section>
          <section>
            <h2>Outside the editor</h2>
            <p>
              I follow GBPUSD and gold. My trading journal starts with the day’s context and ends with a
              review of the decision, including the days I take no trade.
            </p>
            <Link href="/trading" className="text-link">
              My trading process <ArrowUpRight size={18} />
            </Link>
          </section>
          <section>
            <h2>What I’m exploring</h2>
            <p>
              I’m interested in software architecture, artificial intelligence and entrepreneurship. I’m
              especially curious about how a useful tool grows into a sustainable product.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
