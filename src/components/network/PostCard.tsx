"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Heart, MapPin, MessageCircle, Package, Tag, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { INDUSTRY_BY_ID } from "@/data/industries";
import type { NetworkPostView } from "@/lib/network";
import { ExampleBadge } from "./ExampleBadge";
import { FollowButton } from "./FollowButton";
import { Avatar, KIND_STYLE, authorLabel } from "./shared";

export function PostCard({
  post,
  viewerId,
  timeLabel,
  full = false,
}: {
  post: NetworkPostView;
  viewerId: string;
  timeLabel: string;
  full?: boolean;
}) {
  const t = useTranslations("networkApp");
  const router = useRouter();
  const [liked, setLiked] = useState(post.likedByViewer);
  const [likes, setLikes] = useState(post.likeCount);
  const [gone, setGone] = useState(false);
  const mine = post.author.id === viewerId;
  const industry = post.industry ? INDUSTRY_BY_ID.get(post.industry as never)?.name : null;

  async function toggleLike() {
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    const res = await fetch(`/api/network/posts/${post.id}/like`, { method: next ? "POST" : "DELETE" }).catch(() => null);
    if (res?.ok) {
      const data = (await res.json()) as { likeCount: number };
      setLikes(data.likeCount);
    } else {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
    }
  }

  async function remove() {
    if (!window.confirm(t("deleteConfirm"))) return;
    const res = await fetch(`/api/network/posts/${post.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return;
    if (full) router.push("/network");
    else setGone(true);
  }

  if (gone) return null;

  const details = [
    post.price && { icon: Tag, text: post.price },
    post.quantity && { icon: Package, text: post.quantity },
    post.location && { icon: MapPin, text: post.location },
  ].filter(Boolean) as { icon: typeof Tag; text: string }[];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(11,30,61,0.04)] transition hover:border-slate-300">
      <header className="flex items-start gap-3">
        <Avatar author={post.author} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="max-w-full truncate font-semibold text-ink">{authorLabel(post.author)}</span>
            <ExampleBadge userId={post.author.id} />
          </p>
          <p className="truncate text-xs text-ink-dim">
            {[post.author.jobTitle, post.author.location].filter(Boolean).join(" · ") || industry || ""}
            {(post.author.jobTitle || post.author.location || industry) ? " · " : ""}
            {timeLabel}
          </p>
        </div>
        {!mine && <FollowButton userId={post.author.id} initial={post.viewerFollowsAuthor} compact />}
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${KIND_STYLE[post.kind]}`}>
          {t(`kinds.${post.kind}`)}
        </span>
        {industry && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">{industry}</span>}
      </div>

      {full ? (
        <h1 className="mt-2 font-display text-xl font-bold text-ink">{post.title}</h1>
      ) : (
        <h2 className="mt-2 font-display text-base font-bold text-ink">
          <Link href={`/network/${post.id}`} className="hover:text-cyan">
            {post.title}
          </Link>
        </h2>
      )}
      <p className={`mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-muted ${full ? "" : "line-clamp-4"}`}>{post.body}</p>

      {details.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {details.map(({ icon: Icon, text }) => (
            <li key={text} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
              <Icon className="h-3.5 w-3.5 text-slate-400" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:bg-slate-50 ${liked ? "text-rose-600" : ""}`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden />
          {liked ? t("liked") : t("like")}
          {likes > 0 && <span className="font-normal text-slate-400">· {likes}</span>}
        </button>
        {!full && (
          <Link href={`/network/${post.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:bg-slate-50">
            <MessageCircle className="h-4 w-4" aria-hidden />
            {post.replyCount > 0 ? t("replies", { count: post.replyCount }) : t("reply")}
          </Link>
        )}
        {mine && (
          <button type="button" onClick={remove} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
            <Trash2 className="h-4 w-4" aria-hidden />
            {t("delete")}
          </button>
        )}
      </footer>
    </article>
  );
}
