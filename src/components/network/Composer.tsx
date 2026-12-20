"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { INDUSTRIES } from "@/data/industries";
import { NETWORK_LIMITS, NETWORK_POST_KINDS, type NetworkPostKind } from "@/lib/network-shared";
import { Avatar } from "./shared";

const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100";

export function NetworkComposer({
  me,
  defaultIndustry,
}: {
  me: { name: string; company: string | null; image: string | null };
  defaultIndustry: string | null;
}) {
  const t = useTranslations("networkApp");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<NetworkPostKind>("offer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const res = await fetch("/api/network/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(form), kind }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setOpen(false);
      router.refresh();
      return;
    }
    const code = res ? ((await res.json().catch(() => ({}))) as { error?: string }).error : undefined;
    setError(t.has(`errors.${code}`) ? t(`errors.${code}`) : t("errors.generic"));
  }

  if (!open) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <Avatar author={me} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-sm text-slate-500 transition hover:border-sky-300 hover:bg-white"
        >
          {t("composer.open")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-sky-200 bg-white p-4 shadow-[0_8px_30px_rgba(11,30,61,0.08)]">
      <div role="radiogroup" aria-label={t("composer.kind")} className="flex flex-wrap gap-2">
        {NETWORK_POST_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              kind === k ? "bg-[#0B1E3D] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t(`kinds.${k}`)}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="sr-only">{t("composer.title")}</span>
        <input name="title" required minLength={3} maxLength={NETWORK_LIMITS.title} placeholder={t("composer.titlePlaceholder")} className={`${field} font-semibold`} autoFocus />
      </label>
      <label className="block">
        <span className="sr-only">{t("composer.body")}</span>
        <textarea name="body" required rows={4} maxLength={NETWORK_LIMITS.body} placeholder={t("composer.bodyPlaceholder")} className={field} />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-600">
          {t("composer.industry")}
          <select name="industry" defaultValue={defaultIndustry ?? ""} className={`${field} mt-1`}>
            <option value="">{t("composer.anyIndustry")}</option>
            {INDUSTRIES.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        {(["price", "quantity", "location"] as const).map((name) => (
          <label key={name} className="block text-xs font-medium text-slate-600">
            {t(`composer.${name}`)} <span className="font-normal text-slate-400">({t("composer.optional")})</span>
            <input name={name} maxLength={NETWORK_LIMITS.detail} className={`${field} mt-1`} />
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          {t("composer.cancel")}
        </button>
        <button type="submit" disabled={busy} className="rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60">
          {busy ? t("composer.posting") : t("composer.post")}
        </button>
      </div>
    </form>
  );
}
