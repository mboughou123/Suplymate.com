"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Plus } from "lucide-react";

export function FollowButton({ userId, initial, compact = false }: { userId: string; initial: boolean; compact?: boolean }) {
  const t = useTranslations("networkApp");
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    const next = !following;
    setBusy(true);
    setFollowing(next);
    const res = await fetch("/api/network/follow", {
      method: next ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    }).catch(() => null);
    if (!res?.ok) setFollowing(!next);
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={following}
      className={`inline-flex items-center gap-1 rounded-full font-semibold transition ${
        compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs"
      } ${
        following
          ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
          : "bg-[#0B1E3D] text-white hover:bg-[#14366A]"
      }`}
    >
      {following ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Plus className="h-3.5 w-3.5" aria-hidden />}
      {following ? t("following") : t("follow")}
    </button>
  );
}
