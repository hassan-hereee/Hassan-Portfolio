// A fan of paths between two Bézier curves. Only the parent moves; the
// browser can reuse the painted artwork throughout the scroll.
export function Signal() {
  return (
    <svg className="signal" aria-hidden="true" viewBox="0 0 840 760" fill="none">
      <g stroke="currentColor" strokeWidth="1.1">
        {Array.from({ length: 38 }, (_, i) => (
          <path key={i} opacity={0.25 + i / 56}
            d={`M${90 - 1.7 * i} 773C${-38 + 4 * i} ${441 - 4 * i} ${486 - i * 6} ${698 - i * 13} ${646 - i * 3} ${282 - i * 2}S${854 + 3 * i} ${-19 + 8 * i} 969 ${10 + i * 11}`}
          />
        ))}
      </g>
      <g stroke="currentColor">
        <path opacity=".6" strokeDasharray="1 6" d="M56 600A372 372 0 1 1 814 337" />
        <path opacity=".8" d="M119 183v22m-11-11h22M743 521v22m-11-11h22" />
      </g>
    </svg>
  );
}

export function TraceLine() {
  return (
    <svg className="trace-line" aria-hidden="true" viewBox="0 0 880 340" fill="none" stroke="currentColor">
      <path className="trace-path" strokeWidth="1.6" pathLength="1" d="M20 244C84 318 220 322 377 285C580 237 789 114 873 0" />
      <path d="M220 322 580 237" strokeDasharray="3 4" />
      <g fill="currentColor" stroke="none">
        <circle cx="220" cy="322" r="3.5" />
        <circle cx="580" cy="237" r="3.5" />
        <rect x="372" y="280" width="10" height="10" />
      </g>
      <circle cx="20" cy="244" r="6" fill="var(--bg)" strokeWidth="2" />
    </svg>
  );
}
