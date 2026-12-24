import { Link } from "@/i18n/navigation";
import { parseInlineLinks } from "@/lib/inline-links";

/** Article text with its `[words](/page)` links rendered. */
export default function InlineLinks({ text }: { text: string }) {
  return parseInlineLinks(text).map((part, i) =>
    part.href ? (
      <Link key={i} href={part.href} className="font-medium text-cyan underline underline-offset-4 transition hover:text-teal">
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}
