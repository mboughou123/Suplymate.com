"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { NETWORK_LIMITS } from "@/lib/network-shared";

export function ReplyBox({ postId }: { postId: string }) {
  const t = useTranslations("networkApp");
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/network/posts/${postId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setBody("");
      router.refresh();
    } else {
      const code = res ? ((await res.json().catch(() => ({}))) as { error?: string }).error : undefined;
      setError(t.has(`errors.${code}`) ? t(`errors.${code}`) : t("errors.generic"));
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={2}
        maxLength={NETWORK_LIMITS.reply}
        placeholder={t("replyPlaceholder")}
        aria-label={t("replyPlaceholder")}
        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
      />
      <button type="submit" disabled={busy || !body.trim()} className="rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-50">
        {busy ? t("sending") : t("send")}
      </button>
      {error && <p role="alert" className="text-sm text-rose-600 sm:basis-full">{error}</p>}
    </form>
  );
}
