import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Camera, Search } from "lucide-react";
import { auth } from "@/auth";
import { localeRedirect } from "@/i18n/redirect";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { INDUSTRY_BY_ID } from "@/data/industries";
import {
  NETWORK_FILTERS,
  NETWORK_LIMITS,
  NETWORK_POST_KINDS,
  clampPageSize,
  getNetworkSidebar,
  listNetworkPosts,
  parseNetworkFilter,
} from "@/lib/network";
import { NetworkComposer } from "@/components/network/Composer";
import { ExampleBadge } from "@/components/network/ExampleBadge";
import { PostCard } from "@/components/network/PostCard";
import { FollowButton } from "@/components/network/FollowButton";
import { Avatar, KIND_STYLE, authorLabel, timeAgo } from "@/components/network/shared";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "networkApp" });
  const meta = await getTranslations({ locale, namespace: "metadata" });
  return { title: meta("titleTemplate", { title: t("metaTitle") }), robots: { index: false, follow: false } };
}

type SearchParams = Promise<{ f?: string; q?: string; limit?: string }>;

export default async function NetworkPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return await localeRedirect("/login?callbackUrl=/network");

  const sp = await searchParams;
  const filter = parseNetworkFilter(sp.f);
  const q = (sp.q ?? "").trim().slice(0, 100);
  const limit = clampPageSize(sp.limit);

  const [t, locale, viewer] = await Promise.all([
    getTranslations("networkApp"),
    getLocale(),
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, company: true, image: true, industry: true, jobTitle: true },
    }),
  ]);
  if (!viewer) return await localeRedirect("/login?callbackUrl=/network");

  const [{ posts, hasMore }, sidebar] = await Promise.all([
    listNetworkPosts(userId, { filter, q, limit, viewerIndustry: viewer.industry }),
    getNetworkSidebar(userId, viewer.industry),
  ]);
  const now = Date.now();
  const industryName = sidebar.industry ? INDUSTRY_BY_ID.get(sidebar.industry as never)?.name : null;

  const href = (next: { f?: string; q?: string; limit?: number }) => {
    const params = new URLSearchParams();
    const f = next.f ?? filter;
    const query = next.q ?? q;
    if (f !== "all") params.set("f", f);
    if (query) params.set("q", query);
    if (next.limit && next.limit !== NETWORK_LIMITS.pageSize) params.set("limit", String(next.limit));
    const s = params.toString();
    return s ? `/network?${s}` : "/network";
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <div className="relative overflow-hidden bg-[radial-gradient(130%_120%_at_50%_0%,#14366A_0%,#0B1E3D_55%,#060E1F_100%)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Suplymate</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">{t("subtitle")}</p>
          <form action="/network" method="get" className="mt-6 flex max-w-xl items-center gap-2 rounded-full border border-white/10 bg-white/10 p-1.5 pl-4">
            <Search className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
            {filter !== "all" && <input type="hidden" name="f" value={filter} />}
            <input
              name="q"
              defaultValue={q}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
            <button className="rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-[#06213F] transition hover:bg-sky-300">{t("search")}</button>
          </form>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)_280px] lg:px-8">
        {/* Left: you */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <Link href="/settings/account" aria-label={viewer.image ? t("changePhoto") : t("addPhoto")} className="group relative shrink-0">
                <Avatar author={viewer} size={52} />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-sky-600 text-white transition group-hover:bg-sky-700">
                  <Camera className="h-3 w-3" aria-hidden />
                </span>
              </Link>
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{authorLabel(viewer)}</p>
                <p className="truncate text-xs text-ink-dim">{viewer.jobTitle || industryName || t("you")}</p>
                <Link href="/settings/account" className="mt-0.5 inline-block text-xs font-semibold text-sky-700 hover:underline">
                  {viewer.image ? t("changePhoto") : t("addPhoto")}
                </Link>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
              {[
                [t("posts"), sidebar.me.posts],
                [t("followers"), sidebar.me.followers],
                [t("followingCount"), sidebar.me.following],
              ].map(([label, n]) => (
                <div key={label as string}>
                  <dt className="text-[11px] text-ink-dim">{label}</dt>
                  <dd className="font-display text-lg font-bold text-ink">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>

        {/* Middle: feed */}
        <main className="min-w-0 space-y-4">
          <NetworkComposer me={viewer} defaultIndustry={viewer.industry} />

          <nav aria-label={t("title")} className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5">
            {NETWORK_FILTERS.map((f) => (
              <Link
                key={f}
                href={href({ f, limit: undefined })}
                aria-current={f === filter ? "page" : undefined}
                className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  f === filter ? "bg-[#0B1E3D] text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t(`filters.${f}`)}
              </Link>
            ))}
          </nav>

          {filter === "industries" && !sidebar.industry && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {t("setIndustry")}{" "}
              <Link href="/settings/business" className="font-semibold underline">{t("settings")}</Link>
            </p>
          )}

          {posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-ink">{q ? t("noResults") : t("emptyTitle")}</p>
              {!q && <p className="mt-1 text-sm text-ink-muted">{t("emptyBody")}</p>}
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} viewerId={userId} timeLabel={timeAgo(post.createdAt, locale, now)} />)
          )}

          {hasMore && (
            <div className="text-center">
              <Link href={href({ limit: Math.min(limit + NETWORK_LIMITS.pageSize, NETWORK_LIMITS.maxPageSize) })} scroll={false} className="inline-flex rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {t("loadMore")}
              </Link>
            </div>
          )}
        </main>

        {/* Right: industry + who to follow */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-ink">{t("thisWeek")}</h2>
            {sidebar.industry ? (
              <>
                <p className="mt-1 text-xs text-ink-dim">{industryName}</p>
                <ul className="mt-3 space-y-2">
                  {NETWORK_POST_KINDS.map((k) => (
                    <li key={k} className="flex items-center justify-between text-sm">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${KIND_STYLE[k]}`}>{t(`kinds.${k}`)}</span>
                      <span className="font-display font-bold text-ink">{sidebar.thisWeek[k]}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-xs text-ink-muted">
                {t("setIndustry")}{" "}
                <Link href="/settings/business" className="font-semibold text-cyan hover:underline">{t("settings")}</Link>
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-ink">{t("toFollow")}</h2>
            {sidebar.suggestions.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">{t("noSuggestions")}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {sidebar.suggestions.map((s) => (
                  <li key={s.id} className="flex items-center gap-2.5">
                    <Avatar author={s} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{authorLabel(s)}</p>
                      <ExampleBadge userId={s.id} />
                      <p className="truncate text-[11px] text-ink-dim">{s.location || (s.industry && INDUSTRY_BY_ID.get(s.industry as never)?.name) || ""}</p>
                    </div>
                    <FollowButton userId={s.id} initial={false} compact />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
