import type { NetworkAuthor, NetworkPostKind } from "@/lib/network";

export const KIND_STYLE: Record<NetworkPostKind, string> = {
  offer: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  request: "bg-sky-50 text-sky-700 ring-sky-200",
  discussion: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  update: "bg-amber-50 text-amber-700 ring-amber-200",
};

export function authorLabel(a: Pick<NetworkAuthor, "company" | "name">): string {
  return a.company?.trim() || a.name?.trim() || "Suplymate member";
}

export function Avatar({ author, size = 40 }: { author: Pick<NetworkAuthor, "company" | "name" | "image">; size?: number }) {
  const label = authorLabel(author);
  const initials = label
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  if (author.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={author.image} alt="" width={size} height={size} className="shrink-0 rounded-xl object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#14366A] to-[#0B1E3D] font-display font-bold text-sky-200"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials || "S"}
    </span>
  );
}

/** "5m", "3h", "2d", or a short date — computed on the server so it never mismatches on hydration. */
export function timeAgo(iso: string, locale: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  if (min < 1) return rtf.format(0, "minute");
  if (min < 60) return rtf.format(-min, "minute");
  const h = Math.floor(min / 60);
  if (h < 24) return rtf.format(-h, "hour");
  const d = Math.floor(h / 24);
  if (d < 7) return rtf.format(-d, "day");
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(iso));
}
