export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 76 40" fill="currentColor" className="mark">
      <g transform="translate(8.3 0) skewX(-12)">
        <path d="M0 0H13V14H28V0H41V40H28V25H13V40H0ZM47 0H60V40H47Z" />
      </g>
      <circle cx="70" cy="34.5" r="5.5" fill="var(--copper)" />
    </svg>
  );
}

export function Cross() {
  return <span className="reg" aria-hidden="true" />;
}
