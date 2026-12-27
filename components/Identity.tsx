export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 76 40" fill="currentColor" className="mark">
      <g transform="translate(8.3 0) skewX(-12)">
        <path d="M0 0H13V14H28V0H41V40H28V25H13V40H0ZM47 0H60V40H47Z" />
      </g>
      <circle cx="70" cy="34.5" r="5.5" fill="var(--acid)" />
    </svg>
  );
}

export function Cross() {
  return <span className="reg" aria-hidden="true" />;
}

// Both halves use the same 100 × 100 coordinate system as the files in
// the CrushSVG case study. Keep the solid mark in place if either fails.
export function TraceMark() {
  return (
    <span className="trace-mark" aria-hidden="true">
      <Mark />
      <svg viewBox="10 30 79 40" className="trace-source">
        <image width="100" height="100" href="/projects/traced.svg" />
        <image width="100" height="100" href="/projects/source.png" />
      </svg>
    </span>
  );
}

export function World() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.35" fill="none" aria-hidden="true">
      <g transform="rotate(28 12 12)">
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.6" ry="10" />
        <path d="M2 12h20M4 6.4q8 3.4 16 0M4 17.6q8-3.4 16 0" />
      </g>
    </svg>
  );
}

export function Rosette() {
  return (
    <svg viewBox="-50 -50 100 100" className="rosette" fill="currentColor" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${30 * i})`} d="M-6-48H7L3-7H-3Z" />
      ))}
    </svg>
  );
}
