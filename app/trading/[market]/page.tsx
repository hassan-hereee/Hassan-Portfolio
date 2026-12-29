import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { playbooks, type Market } from "@/data/trading";
import { Explorer, Risk } from "@/components/Trading";
import { meta } from "@/lib/site";
import { ParticleType } from "@/components/ParticleType";
import { PageTitle } from "@/components/PageTitle";

type Props = { params: Promise<{ market: string }> };
export function generateStaticParams() {
  return Object.keys(playbooks).map((market) => ({ market }));
}
function getMarket(value: string): Market {
  if (value !== "gbpusd" && value !== "xauusd") notFound();
  return value;
}
export async function generateMetadata({ params }: Props) {
  const market = getMarket((await params).market),
    book = playbooks[market];
  return meta("/trading/" + market, book.name + " · " + book.title, book.summary);
}
export default async function PlaybookPage({ params }: Props) {
  const market = getMarket((await params).market),
    book = playbooks[market],
    gold = market === "xauusd";
  const other = gold ? "gbpusd" : "xauusd";
  return (
    <article>
      <div className="page-head wrap trading-head">
        <Link className="text-link" href="/trading">
          <ArrowLeft size={18} />
          Trading playbook
        </Link>
        <PageTitle title={book.name} form="candles" />
        <p>{book.title}</p>
        <div className="disclaimer">
          Personal playbook · Educational illustrations only. No investment advice or trading signals.
        </div>
      </div>
      <div className="wrap duo prep">
        <div>
          <h2>{book.period}</h2>
          <p>{book.summary}</p>
          <p>
            I check high-impact news and bank holidays before the session. One setup ends my trading day,
            whatever the result. No re-entry or revenge trades.
          </p>
        </div>
        <ol>
          {book.prep.map((item, i) => (
            <li key={item}>
              <span className="mono">0{i + 1}</span>
              {item}
            </li>
          ))}
        </ol>
      </div>
      <Explorer initial={market} />
      <section className="contrast">
        <div className="wrap band setups">
          <h2 className="title"><ParticleType>Entry conditions</ParticleType></h2>
          <div className="duo">
            {book.setups.map((s) => (
              <section key={s.name}>
                <h3>{s.name}</h3>
                <ol>
                  {s.steps.map(([name, text]) => (
                    <li key={name}>{text}</li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </section>
      <Risk market={market} />
      <div className="wrap notes">
        {gold && (
          <section>
            <h2>Gold positioning research</h2>
            <p>
              I use the CFTC’s COMEX Gold Legacy Futures-Only report, market code 088691, for broader
              context. I track non-commercial longs and shorts, net positioning and its weekly change,
              plus open interest and its weekly change. This research is separate from the entry
              checklist.
            </p>
          </section>
        )}
        <section>
          <h2>Open parameters</h2>
          <p>These details remain unconfirmed in my December 18, 2026 trading manual.</p>
          <ul>
            {book.pending.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      <Link className="wrap next-study" href={"/trading/" + other}>
        <span className="mono">Other playbook</span>
        <span>
          {playbooks[other].name} <ArrowRight />
        </span>
      </Link>
    </article>
  );
}
