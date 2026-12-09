import { c } from "./cx";

/**
 * Logo marks for the fictional example companies in the Network teaser.
 * The posts are examples, so they use made-up companies rather than real
 * suppliers' logos (a real logo next to an invented offer would read as an
 * endorsement).
 */
const MARKS: Record<string, { bg: string; path: React.ReactNode }> = {
  // Sandline Contracting — dunes
  sandline: {
    bg: "#B45309",
    path: (
      <>
        <path d="M3 17c3-4 5-6 8-6s4 2 6 2 3-1 4-2v8H3z" fill="#fff" />
        <path d="M3 13c2-3 4-5 7-5 2 0 3 1 4 1" stroke="#FDE7C7" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  // Arcmill Steel — coil
  arcmill: {
    bg: "#3B1F7A",
    path: (
      <>
        <circle cx="12" cy="12" r="7" stroke="#fff" strokeWidth="2.2" fill="none" />
        <circle cx="12" cy="12" r="3" fill="#7DD3FC" />
        <path d="M12 5h7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  // Brightfield Infra — rising sun over a beam
  brightfield: {
    bg: "#1D4ED8",
    path: (
      <>
        <path d="M6 15a6 6 0 0 1 12 0" fill="#FDE68A" />
        <path d="M4 17h16" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12 5v2M6.5 7.5l1.4 1.4M17.5 7.5l-1.4 1.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  // Voltara Cables — bolt
  voltara: {
    bg: "#0F766E",
    path: <path d="M13.5 3 6 13.5h5L10 21l8-11h-5z" fill="#fff" />,
  },
  // Stonebay Cement — stacked blocks
  stonebay: {
    bg: "#5B3FB8",
    path: (
      <>
        <rect x="5" y="13" width="14" height="5" rx="1" fill="#fff" />
        <rect x="7.5" y="7" width="9" height="5" rx="1" fill="#DDD6FE" />
      </>
    ),
  },
};

export function ExampleLogo({ id, size }: { id: string; size?: "lg" }) {
  const mark = MARKS[id];
  if (!mark) return <span className={c("av")}>{id.slice(0, 2).toUpperCase()}</span>;
  return (
    <span className={c(`av logo ${size ?? ""}`)} style={{ background: mark.bg }} aria-hidden>
      <svg viewBox="0 0 24 24" width="70%" height="70%">
        {mark.path}
      </svg>
    </span>
  );
}
