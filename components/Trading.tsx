"use client";
import { useState } from "react";
import MarketChart from "./MarketChart";
import { ScrollStage } from "./ScrollStage";
import { ParticleType } from "./ParticleType";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, ArrowLeft } from "lucide-react";
import { playbooks, type Market } from "@/data/trading";

const glossary = [
  ["VAH", "Value Area High marks the upper boundary of the selected volume area."],
  ["POC", "Point of Control is the price level with the most traded volume in the selected profile."],
  ["VAL", "Value Area Low marks the lower boundary of the selected volume area."],
];

export function Explorer({
  initial = "gbpusd",
  switchable = false,
}: {
  initial?: Market;
  switchable?: boolean;
}) {
  const [market, setMarket] = useState(initial);
  const [scenario, choose] = useState(0);
  const [step, setStep] = useState(0);
  const [fine, setFine] = useState(false);
  const [focus, highlight] = useState(1);
  const book = playbooks[market],
    setup = book.setups[scenario];
  const gold = market === "xauusd";
  function move(index: number) {
    setStep(index);
    setFine(gold ? index === 1 || index === 2 : index > 2);
  }
  return (
    <section className="explorer wrap band">
      <div className="section-top">
        <h2 className="title"><ParticleType>Strategy explorer</ParticleType></h2>
        {switchable && (
          <div className="switch">
            {(["gbpusd", "xauusd"] as const).map((m) => (
              <button
                key={m}
                aria-pressed={market === m}
                onClick={() => {
                  setMarket(m);
                  choose(0);
                  setStep(0);
                  setFine(false);
                }}
              >
                {playbooks[m].name}
              </button>
            ))}
          </div>
        )}
      </div>
      <ScrollStage steps={setup.steps.length} onStep={move}>
      <div className="explore-grid">
        <div>
          <div className="chart-tools">
            <div className="switch">
              {book.setups.map((s, i) => (
                <button
                  key={s.short}
                  aria-pressed={scenario === i}
                  onClick={() => {
                    choose(i);
                    move(0);
                  }}
                >
                  {s.short}
                </button>
              ))}
            </div>
            <div className="switch">
              <button aria-pressed={!fine} onClick={() => setFine(false)}>
                {gold ? "M5" : "M3"}
              </button>
              <button aria-pressed={fine} onClick={() => setFine(true)}>
                M1
              </button>
            </div>
          </div>
          <MarketChart
            key={market + scenario}
            market={market}
            up={setup.up}
            step={step}
            fine={fine}
            focus={focus}
            summary={book.name + " " + setup.name + ". " + setup.steps[step].join(". ")}
          />
          {gold && (
            <div className="glossary">
              <div className="switch">
                {glossary.map(([label], i) => (
                  <button key={label} aria-pressed={focus === i} onClick={() => highlight(i)}>
                    {label}
                  </button>
                ))}
              </div>
              <p aria-live="polite">{glossary[focus][1]}</p>
            </div>
          )}
        </div>
        <div className="sequence">
          <h3>{setup.name}</h3>
          <div>
            {setup.steps.map(([title], i) => (
              <button
                key={title}
                className={step >= i ? "passed" : ""}
                aria-label={"Step " + (i + 1) + ", " + title}
                aria-pressed={i === step}
                onClick={() => move(i)}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          <div aria-live="polite" key={step + market + scenario}>
            <h4>{setup.steps[step][0]}</h4>
            <p>{setup.steps[step][1]}</p>
          </div>
          <div className="step-buttons">
            <button
              className="icon-btn"
              disabled={step === 0}
              onClick={() => move(step - 1)}
              aria-label="Previous step"
            >
              <ArrowLeft />
            </button>
            <button className="text-link" onClick={() => move(step === 4 ? 0 : step + 1)}>
              {step === 4 ? "Replay" : "Next step"}
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
      </ScrollStage>
      <div className="chart-note">
        <p>
          Illustrations show the sequence, with schematic candles, volume and risk zones. Prices and stop
          distances are hypothetical.
        </p>
        {switchable && (
          <Link href={"/trading/" + market} className="text-link">
            {book.name} playbook <ArrowUpRight size={18} />
          </Link>
        )}
      </div>
    </section>
  );
}

export function DecisionTree() {
  const [gbp, setGbp] = useState<boolean | null>(null),
    [gold, setGold] = useState<boolean | null>(null);
  return (
    <section className="decision">
      <h3>Did I trade GBPUSD?</h3>
      <div className="switch">
        <button
          aria-pressed={gbp === true}
          onClick={() => {
            setGbp(true);
            setGold(null);
          }}
        >
          Yes, traded
        </button>
        <button aria-pressed={gbp === false} onClick={() => setGbp(false)}>
          No trade
        </button>
      </div>
      <div aria-live="polite">
        {gbp === null ? (
          <p>Two positions on one GBPUSD setup count as a single trade decision.</p>
        ) : gbp ? (
          <p>Day finished. No gold trade or re-entry, even after a loss.</p>
        ) : (
          <>
            <h3>Does gold qualify in New York?</h3>
            <div className="switch">
              <button aria-pressed={gold === true} onClick={() => setGold(true)}>
                Yes
              </button>
              <button aria-pressed={gold === false} onClick={() => setGold(false)}>
                No
              </button>
            </div>
            <p>
              {gold === null
                ? "Only a documented setup is eligible."
                : gold
                  ? "One XAUUSD setup is eligible. Then stop and journal the day."
                  : "Stay out and record the decision."}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export function Risk({ market }: { market?: Market }) {
  const [stop, setStop] = useState(10),
    [target, setTarget] = useState(20);
  const r = target / stop;
  return (
    <section className="risk wrap band duo">
      <div>
        <h2 className="title"><ParticleType>Risk in R</ParticleType></h2>
        <p>
          One R is the distance from entry to the initial stop. Drag the controls to see how a
          hypothetical reward changes relative to that distance.
        </p>
        {market && <p>{playbooks[market].risk}</p>}
        {market === "gbpusd" && (
          <div className="split-risk">
            <span>
              0.5% <small>TP1 · 2R or 3R</small>
            </span>
            <span>
              0.5% <small>TP2 · Relevant swing</small>
            </span>
          </div>
        )}
      </div>
      <div className="calculator">
        <div className="ratio">
          <output aria-live="polite">{+r.toFixed(2)}R</output>
          <span className="mono">Illustrative reward</span>
        </div>
        <div className="risk-bar" aria-hidden="true">
          <div style={{ width: 100 / (1 + r) + "%" }} />
        </div>
        <label>
          Stop distance <span>{stop} units</span>
          <input type="range" min="5" max="40" value={stop} onChange={(e) => setStop(+e.target.value)} />
        </label>
        <label>
          Target distance <span>{target} units</span>
          <input
            type="range"
            min="5"
            max="80"
            value={target}
            onChange={(e) => setTarget(+e.target.value)}
          />
        </label>
      </div>
    </section>
  );
}

export function TradingIntro(){
  const [market,select]=useState<Market>("gbpusd");
  const gold=market==="xauusd";
  const book=playbooks[market];
  return <section className="market-intro" aria-label="Trading overview">
    <ScrollStage steps={2} onStep={i => select(i === 0 ? "gbpusd" : "xauusd")}>
    <div className="wrap market-grid">
      <div className="market-principle">
        <h2 className="chapter"><ParticleType>One setup</ParticleType><br/><ParticleType>a day</ParticleType></h2>
        <p>I check GBPUSD first. If I take a trade in London, I’m done for the day. I only consider gold in New York if I stayed out of London.</p>
        <Link className="text-link" href="/trading">My trading process <ArrowUpRight size={20}/></Link>
      </div>
      <div className="market-demo">
        <div className="market-switch">
          {(["gbpusd","xauusd"] as const).map(m=><button key={m} onClick={()=>select(m)} aria-pressed={market===m}>{playbooks[m].name}</button>)}
        </div>
        <div key={market} aria-live="polite">
          <MarketChart market={market} compact up={!gold} step={4} fine={false} summary={gold?"Illustrative London high sweep followed by a failed auction during New York":"Illustrative Asian low sweep and bullish reversal in London"}/>
          <Link className="market-next" href={"/trading/"+market}>
            <span><small className="mono">{book.name} playbook</small>{book.title}</span><ArrowUpRight/>
          </Link>
        </div>
      </div>
    </div>
    </ScrollStage>
  </section>
}
