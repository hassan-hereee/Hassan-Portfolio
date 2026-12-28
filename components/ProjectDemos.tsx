"use client";

import { ArrowLeft, ArrowRight, Lightbulb, RotateCcw } from "lucide-react";
import { useId, useRef, useState } from "react";

const solution = [
  1, 2, 3, 4,
  3, 4, 1, 2,
  2, 1, 4, 3,
  4, 3, 2, 1,
];
const blanks = [2, 5, 11, 12];
const guests = ["Guest A", "Guest B"];

export function PuzzleSession() {
  const [guest, changeGuest] = useState(0);
  const [hints, setHints] = useState([0, 0]);
  const used = hints[guest];
  const update = (count: number) =>
    setHints(previous => previous.map((value, i) => i === guest ? count : value));

  return (
    <section className="session-demo" aria-label="Two players, one puzzle">
      <div className="session-copy">
        <h2>Two players, one puzzle</h2>
        <p>Reveal a number, then switch guests. Each player keeps their own hints on the same example board.</p>
        <div className="demo-options" role="group" aria-label="Active player">
          {guests.map((name, i) => (
            <button key={name} aria-pressed={guest === i} onClick={() => changeGuest(i)}>{name}</button>
          ))}
        </div>
      </div>
      <div className="session-board">
        <div className="mini-sudoku" role="img" aria-label={`${guests[guest]}’s example Sudoku, ${4 - used} empty cells`}>
          {solution.map((number, i) => {
            const hint = blanks.indexOf(i);
            return (
              <span key={i} data-hint={hint >= 0 ? (hint < used ? "shown" : "empty") : undefined}>
                {hint < used && <b>{number}</b>}
              </span>
            );
          })}
        </div>
        <div className="session-actions">
          <output aria-live="polite">{used} of 4 hints used</output>
          <button className="demo-action" disabled={used === blanks.length} onClick={() => update(used + 1)}>
            <Lightbulb size={17} /> Use hint
          </button>
          <button className="demo-reset" onClick={() => update(0)} disabled={!used}>
            <RotateCcw size={15} /> Reset guest
          </button>
        </div>
      </div>
    </section>
  );
}

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const amountLabel = (amount: number) => `$${amount.toLocaleString("en-US")}`;
const interest = .06 / 12;

export function LoanDemo() {
  const [amount, setAmount] = useState(25000);
  const [months, setMonths] = useState(24);
  const [showTerms, compare] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const id = useId();
  const monthly = amount * interest / (1 - (1 + interest) ** -months);

  return (
    <section className="loan-demo" aria-label="Explore a sample loan">
      <div>
        <h2>Explore a sample loan</h2>
        <p>Try a different amount or repayment period. This example uses a fixed 6% APR with no fees. It’s an illustration only. No inquiry is sent.</p>
      </div>
      <div className="loan-control">
        <div hidden={showTerms}>
          <label className="mono" htmlFor={id}>Borrowing amount</label>
          <output htmlFor={id}>{amountLabel(amount)}</output>
          <input id={id} ref={slider} type="range" min={5000} max={50000} step={1000}
            value={amount} aria-valuetext={amountLabel(amount)}
            onChange={event => setAmount(event.currentTarget.valueAsNumber)} />
          <div className="range-ends"><span>$5,000</span><span>$50,000</span></div>
          <button className="demo-action" onClick={() => {
            compare(true);
            requestAnimationFrame(() => options.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus());
          }}>
            Compare terms <ArrowRight size={18} />
          </button>
        </div>
        <div hidden={!showTerms}>
          <span className="mono">{amountLabel(amount)} · Monthly estimate</span>
          <output aria-live="polite"><span key={months}>{dollars.format(monthly)}</span></output>
          <div ref={options} className="demo-options" role="group" aria-label="Repayment period">
            {[12, 24, 36].map(term =>
              <button key={term} onClick={() => setMonths(term)} aria-pressed={months === term}>{term} months</button>
            )}
          </div>
          <button className="demo-reset" onClick={() => {
            compare(false);
            requestAnimationFrame(() => slider.current?.focus());
          }}>
            <ArrowLeft size={16} /> Edit amount
          </button>
        </div>
      </div>
    </section>
  );
}
