import { redirect } from "@/i18n/navigation";

/** There is no separate search page: `/search?q=…` opens the supplier directory. */
export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ locale }, { q }] = await Promise.all([params, searchParams]);
  const term = (Array.isArray(q) ? q[0] : q)?.trim();
  redirect({ href: term ? { pathname: "/suppliers", query: { q: term } } : "/suppliers", locale });
}
