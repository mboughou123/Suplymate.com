import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { localeRedirect } from "@/i18n/redirect";
import { Link } from "@/i18n/navigation";
import { getNetworkPost } from "@/lib/network";
import { ExampleBadge } from "@/components/network/ExampleBadge";
import { PostCard } from "@/components/network/PostCard";
import { ReplyBox } from "@/components/network/ReplyBox";
import { Avatar, authorLabel, timeAgo } from "@/components/network/shared";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "networkApp" });
  const meta = await getTranslations({ locale, namespace: "metadata" });
  return { title: meta("titleTemplate", { title: t("metaTitle") }), robots: { index: false, follow: false } };
}

export default async function NetworkPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return await localeRedirect(`/login?callbackUrl=/network/${encodeURIComponent(id)}`);

  const [t, locale, data] = await Promise.all([getTranslations("networkApp"), getLocale(), getNetworkPost(userId, id)]);
  const now = Date.now();

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link href="/network" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("back")}
        </Link>

        {!data ? (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-ink-muted">{t("notFound")}</p>
        ) : (
          <div className="mt-4 space-y-4">
            <PostCard post={data.post} viewerId={userId} timeLabel={timeAgo(data.post.createdAt, locale, now)} full />

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-ink">{t("replies", { count: data.replies.length })}</h2>
              {data.replies.length > 0 && (
                <ul className="mt-4 space-y-4">
                  {data.replies.map((r) => (
                    <li key={r.id} className="flex gap-3">
                      <Avatar author={r.author} size={34} />
                      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-slate-50 px-4 py-3">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-ink">
                          {authorLabel(r.author)}
                          <ExampleBadge userId={r.author.id} />
                          <span className="font-normal text-ink-dim">· {timeAgo(r.createdAt, locale, now)}</span>
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{r.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <ReplyBox postId={data.post.id} />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
