import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { meta } from "@/lib/site";
import { ParticleType } from "@/components/ParticleType";
import { playbooks, daily } from "@/data/trading";
import { Explorer, Risk, DecisionTree } from "@/components/Trading";
import { PageTitle } from "@/components/PageTitle";

export const metadata = meta(
  "/trading",
  "Trading playbook",
  "A personal trading process for GBPUSD in London and gold in New York. Explore session context, liquidity, volume profiles and risk.",
);
export default function TradingPage() {
  return (
    <>
      <div className="wrap page-head trading-head">
        <PageTitle title="Trading" form="candles" />
        <p>
          One setup a day. I plan my risk before I look at reward and review how closely I followed my
          process.
        </p>
        <div className="disclaimer">
          Personal study notes for education only. No investment advice or trading signals.
        </div>
      </div>
      <div className="wrap book-links">
        {Object.entries(playbooks).map(([slug, book]) => (
          <Link key={slug} className="book-link" href={"/trading/" + slug}>
            <div>
              <span className="mono">
                {book.priority} · {book.period}
              </span>
              <h2>{book.name}</h2>
              <p>{book.title}</p>
            </div>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
      <Explorer switchable />
      <section className="contrast">
        <div className="wrap band">
          <div className="section-top">
          <h2 className="title"><ParticleType>The trading day</ParticleType></h2>
            <span className="mono">TradingView / MetaTrader 5</span>
          </div>
          <div className="duo daily">
            <ol>
              {daily.map(([title, copy]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </li>
              ))}
            </ol>
            <DecisionTree />
          </div>
        </div>
      </section>
      <Risk />
    </>
  );
}
