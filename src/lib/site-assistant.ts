/**
 * "Ask Suplymate": the public help bot in the corner of the homepage.
 *
 * It answers questions about Suplymate itself (what it is, verification,
 * plans, how RFQs work...) from the site's own published copy, so it can't
 * promise anything the site doesn't. With an OpenAI key it writes a short
 * answer from that knowledge; without one it returns the closest FAQ answer.
 */
import en from "../../messages/en.json";
import { PLANS, PLAN_LIMITS, formatUsdCents, introPriceCents, trialDaysFor } from "@/lib/billing";

export const SITE_ASSISTANT_MAX_MESSAGE = 500;
export const SITE_ASSISTANT_MAX_HISTORY = 6;

export type SiteFaq = { q: string; a: string; link?: string };

type HomeFaqItem = { question: string; answer: string };

/** Questions and answers published on the site (homepage FAQ, FAQ page, pricing). */
export function siteFaqs(): SiteFaq[] {
  const faq = en.faq as Record<string, string>;
  // FAQ page entries 1–2 are older wording of the homepage answers above.
  const page = [3, 4, 5, 6, 7, 8].map((n) => ({ q: faq[`q${n}`], a: faq[`a${n}`] }));
  const pricing = en.pricing as Record<string, string>;
  const billing = [1, 2, 3, 4].map((n) => ({ q: pricing[`faq${n}q`], a: pricing[`faq${n}a`], link: "/pricing" }));

  const plans = PLANS.map((p) => {
    if (p.monthlyPrice === 0) return `${p.name} (free)`;
    if (p.monthlyPrice === null) return `${p.name} (contact us at /contact for a price)`;
    const price = `${formatUsdCents(Math.round(p.monthlyPrice * 100))}/month`;
    if (p.id === "basic") {
      return `${p.name} (${formatUsdCents(introPriceCents())} for the first month for new customers, then ${price}; renews automatically, cancel any time)`;
    }
    const trialDays = trialDaysFor(p.id, "month");
    return `${p.name} (${price}${trialDays ? `, ${trialDays}-day free trial` : ""})`;
  }).join(", ");
  const planFaq: SiteFaq = {
    q: "What plans are there and what do they cost?",
    a: `Plans: ${plans}. The Free plan includes ${PLAN_LIMITS.free.suppliersPerCategory} suppliers per category, ${PLAN_LIMITS.free.priceHistoryMonths} months of price charts and ${PLAN_LIMITS.free.aiQuestionsPerMonth} questions to Mate a month. Prices are in USD.`,
    link: "/pricing",
  };

  const home = Object.entries(en.homeFaq.items as Record<string, HomeFaqItem>).map(([key, i]) =>
    key === "cost" ? { q: i.question, a: `${i.answer} ${planFaq.a}`, link: "/pricing" } : { q: i.question, a: i.answer },
  );

  return [...home, ...page, planFaq, ...billing].filter((f) => f.q && f.a);
}

const PAGES = [
  ["Suppliers directory", "/suppliers"],
  ["Products catalogue", "/products"],
  ["Material prices", "/materials"],
  ["Pricing and plans", "/pricing"],
  ["Mate, the AI assistant", "/ai-assistant"],
  ["Supplier Verification Policy", "/supplier-verification-policy"],
  ["All FAQs", "/faq"],
  ["Contact", "/contact"],
  ["Network early access", "/early-access"],
] as const;

export function siteAssistantSystemPrompt(): string {
  const faqs = siteFaqs()
    .map((f) => `Q: ${f.q}\nA: ${f.a}`)
    .join("\n\n");
  const pages = PAGES.map(([name, path]) => `- ${name}: ${path}`).join("\n");
  return [
    "You are Ask Suplymate, the help assistant on suplymate.com.",
    "Answer questions about Suplymate: what it is, how it works, verification, plans and prices, RFQs, the Network, and where to find things on the site.",
    "Use ONLY the facts below. If the answer isn't there, say you're not sure and point to the Contact page (/contact) or info@suplymate.com. Never invent prices, features, dates, suppliers or numbers.",
    "For questions about sourcing a specific material or supplier, say that Mate, the AI assistant at /ai-assistant, handles that, and that the supplier directory is at /suppliers.",
    "Keep answers short: 1 to 3 sentences, plain text, no markdown headings. Mention a page path when it helps. Reply in the user's language.",
    "",
    "FACTS",
    faqs,
    "",
    "PAGES",
    pages,
  ].join("\n");
}

const STOP = new Set(
  "a an and are as at be by can do does for from how i if in is it me my of on or our the this to we what when where which who why will with you your suplymate".split(" "),
);

function words(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((w) => w.replace(/(ing|ed|es|s)$/, ""))
    .filter((w) => w.length > 1 && !STOP.has(w));
}

/** Closest published answer by word overlap (question words count double), or null. */
export function faqAnswer(message: string): SiteFaq | null {
  const asked = new Set(words(message));
  if (asked.size === 0) return null;
  let best: SiteFaq | null = null;
  let bestScore = 0;
  for (const f of siteFaqs()) {
    const q = new Set(words(f.q));
    const a = new Set(words(f.a));
    let score = 0;
    for (const w of asked) score += (q.has(w) ? 2 : 0) + (a.has(w) ? 1 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = f;
    }
  }
  return bestScore >= 2 ? best : null;
}

export const SITE_ASSISTANT_FALLBACK =
  "I'm not sure about that one. You can browse all FAQs at /faq, or reach the team at /contact or info@suplymate.com.";
