"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="wrap page-head band">
      <h1 className="title">This page didn’t load</h1>
      <p>Try again or return to the homepage.</p>
      <div className="actions">
        <button className="cta" onClick={reset}>
          Try again
        </button>
        <Link className="text-link" href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
