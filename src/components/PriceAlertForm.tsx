"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Material } from "@/data/materials";

/** Server refusals, by `materialsPage.alert.<key>`. */
const SERVER_ERRORS: Record<string, "needsPlan" | "badPhone" | "badEmail" | "unreachable" | "smsUnavailable" | "emailUnavailable"> = {
  "Price alerts require a Basic, Pro or Enterprise plan.": "needsPlan",
  "Enter a mobile number with country code, e.g. +212 6 12 34 56 78.": "badPhone",
  "Enter a valid email address.": "badEmail",
  "That phone number could not receive messages. Check the country code.": "unreachable",
  "SMS alerts are not available yet. Try email instead.": "smsUnavailable",
  "Email alerts are not available yet. Try SMS instead.": "emailUnavailable",
};

type PriceAlertFormProps = {
  materials: Material[];
};

export default function PriceAlertForm({ materials }: PriceAlertFormProps) {
  const t = useTranslations("materialsPage.alert");
  const { data: session } = useSession();
  const [material, setMaterial] = useState(materials[0]?.id ?? "");
  const [targetPrice, setTargetPrice] = useState("");
  const [notifyType, setNotifyType] = useState<"Email" | "SMS">("Email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState<{ contact: string; reached: boolean } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!session) {
      setError(t("signInFirst"));
      return;
    }

    const contact = notifyType === "Email" ? email || session.user?.email || "" : phone;

    setLoading(true);
    const res = await fetch("/api/price-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        materialId: material,
        targetPrice: Number(targetPrice),
        notifyType,
        contact,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; reached?: boolean };
    setLoading(false);

    if (res.status === 401) {
      setError(t("signInFirst"));
      return;
    }
    if (!res.ok) {
      setError(t(SERVER_ERRORS[data.error ?? ""] ?? "failed"));
      return;
    }

    setSubmitted({ contact, reached: Boolean(data.reached) });
  }

  if (submitted) {
    const materialName = materials.find((m) => m.id === material)?.name ?? "";
    const values = { material: materialName, contact: submitted.contact };
    const sms = notifyType === "SMS";
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="text-lg font-semibold text-emerald-800">{t("saved")}</p>
        <p className="mt-2 text-sm text-emerald-700">
          {submitted.reached
            ? t(sms ? "reachedSms" : "reachedEmail", values)
            : t(sms ? "confirmSms" : "confirmEmail", values)}
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block text-sm font-medium text-emerald-800 underline"
        >
          {t("dashboard")}
        </Link>
        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-2 block w-full text-sm text-emerald-700"
        >
          {t("another")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-card"
    >
      <h3 className="text-lg font-semibold text-ink">{t("title")}</h3>
      <p className="mt-1 text-sm text-ink-dim">
        {session
          ? t("savedNote") : t("signInNote")}
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}{" "}
          {!session && (
            <Link href="/login" className="font-semibold underline">
              {t("signIn")}
            </Link>
          )}
        </p>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="alert-material" className="text-xs font-medium text-ink-muted">
            {t("material")}
          </label>
          <select
            id="alert-material"
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-mustard focus:outline-none focus:ring-2 focus:ring-mustard/20"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="target-price" className="text-xs font-medium text-ink-muted">
            {t("target")}
          </label>
          <input
            id="target-price"
            type="number"
            step="any"
            required
            placeholder={t("targetExample")}
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-mustard focus:outline-none focus:ring-2 focus:ring-mustard/20"
          />
        </div>

        <div>
          <span className="text-xs font-medium text-ink-muted">{t("notification")}</span>
          <div className="mt-2 flex gap-3">
            {(["Email", "SMS"] as const).map((type) => (
              <label
                key={type}
                className={`flex flex-1 cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                  notifyType === type
                    ? "border-navy bg-navy text-white"
                    : "border-slate-200 text-ink-muted hover:border-navy/30"
                }`}
              >
                <input
                  type="radio"
                  name="notify"
                  value={type}
                  checked={notifyType === type}
                  onChange={() => setNotifyType(type)}
                  className="sr-only"
                />
                {t(type === "Email" ? "email" : "sms")}
              </label>
            ))}
          </div>
        </div>

        {notifyType === "Email" ? (
          <div>
            <label htmlFor="alert-email" className="text-xs font-medium text-ink-muted">
              {t("email")}
            </label>
            <input
              id="alert-email"
              type="email"
              autoComplete="email"
              required={!session?.user?.email}
              placeholder={session?.user?.email ?? "you@company.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-mustard focus:outline-none focus:ring-2 focus:ring-mustard/20"
            />
          </div>
        ) : (
          <div>
            <label htmlFor="alert-phone" className="text-xs font-medium text-ink-muted">
              {t("mobile")}
            </label>
            <input
              id="alert-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="+212 6 12 34 56 78"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-mustard focus:outline-none focus:ring-2 focus:ring-mustard/20"
            />
            <p className="mt-1 text-xs text-ink-muted">{t("countryCode")}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-mustard py-3 text-sm font-semibold text-white transition hover:bg-mustard-light disabled:opacity-60"
        >
          {loading ? t("saving") : t("create")}
        </button>
      </div>
    </form>
  );
}
