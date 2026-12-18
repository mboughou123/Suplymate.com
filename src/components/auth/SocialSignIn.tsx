"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Loader2, Smartphone } from "lucide-react";
import { homeForRole, normalizeRole } from "@/lib/roles";
import { postAuthAssignHref } from "@/lib/auth-post-login";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

const btn =
  "inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-[14.5px] font-medium text-ink transition hover:border-slate-400 hover:bg-slate-50 disabled:opacity-60";

/**
 * "Continue with Google" and "Continue with phone". Each button shows only
 * when its provider is configured on the server. `layout="row"` puts the
 * buttons side by side (homepage hero); "stack" fills the width (auth pages).
 */
export default function SocialSignIn({
  google,
  phone,
  layout = "stack",
  callbackPath,
  divider = false,
}: {
  google: boolean;
  phone: boolean;
  layout?: "row" | "stack";
  /** Where to land after sign-in; defaults to the account's workspace. */
  callbackPath?: string;
  /** Adds an "or" rule underneath, before an email form. */
  divider?: boolean;
}) {
  const t = useTranslations("socialAuth");
  const locale = useLocale();
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [number, setNumber] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!google && !phone) return null;

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/phone-auth/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: number, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { phone?: string; error?: string };
      if (res.ok && data.phone) {
        setSentTo(data.phone);
        setCode("");
      } else {
        setError(t(data.error === "invalid_phone" ? "errInvalidPhone" : data.error === "too_many" ? "errTooMany" : "errSend"));
      }
    } catch {
      setError(t("errSend"));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!sentTo) return;
    setError("");
    setBusy(true);
    const result = await signIn("phone", { phone: sentTo, code: code.trim(), redirect: false });
    if (!result || result.error) {
      setBusy(false);
      setError(t("errCode"));
      return;
    }
    let destination = callbackPath;
    if (!destination) {
      try {
        const me = await fetch("/api/account/me", { cache: "no-store" });
        destination = homeForRole(normalizeRole(me.ok ? ((await me.json()) as { role?: string }).role : undefined));
      } catch {
        destination = "/dashboard";
      }
    }
    // Hard navigation so the new session cookie is seen by the next render.
    window.location.assign(postAuthAssignHref(locale, destination));
  }

  return (
    <div className={layout === "row" ? "mx-auto mt-3.5 w-full max-w-[480px]" : "w-full"}>
      <div className={layout === "row" ? "flex flex-col justify-center gap-2.5 sm:flex-row" : "grid gap-2.5"}>
        {google && (
          <button
            type="button"
            className={btn}
            onClick={() => signIn("google", { redirectTo: postAuthAssignHref(locale, callbackPath ?? "/dashboard") })}
          >
            <GoogleIcon />
            {t("google")}
          </button>
        )}
        {phone && (
          <button type="button" className={btn} aria-expanded={phoneOpen} onClick={() => setPhoneOpen((o) => !o)}>
            <Smartphone className="h-[18px] w-[18px] text-cyan" aria-hidden />
            {t("phone")}
          </button>
        )}
      </div>

      {phone && phoneOpen && (
        <div className="mt-3 rounded-2xl border border-[#CFE2F2] bg-white p-3.5 text-left shadow-sm">
          {!sentTo ? (
            <form onSubmit={sendCode} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder={t("phonePlaceholder")}
                aria-label={t("phoneLabel")}
                className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-[15px] text-ink outline-none focus:border-cyan"
              />
              <button type="submit" disabled={busy || !number.trim()} className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-[14.5px] font-medium text-white transition hover:bg-[#075985] disabled:opacity-50">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                {t("sendCode")}
              </button>
            </form>
          ) : (
            <form onSubmit={verify}>
              <p className="mb-2 text-sm text-ink-muted">{t("codeSent", { phone: sentTo })}</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder={t("codePlaceholder")}
                  aria-label={t("codeLabel")}
                  className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-[15px] tracking-[0.3em] text-ink outline-none focus:border-cyan"
                />
                <button type="submit" disabled={busy || code.length < 4} className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-[14.5px] font-medium text-white transition hover:bg-[#075985] disabled:opacity-50">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {t("verify")}
                </button>
              </div>
              <div className="mt-2 flex gap-4 text-[13px]">
                <button type="button" onClick={() => setSentTo(null)} className="inline-flex items-center gap-1 text-ink-muted hover:text-ink">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                  {t("changeNumber")}
                </button>
                <button type="button" onClick={() => sendCode()} disabled={busy} className="font-medium text-cyan hover:underline">
                  {t("resend")}
                </button>
              </div>
            </form>
          )}
          {error && (
            <p role="alert" className="mt-2 text-[13px] text-red-700">
              {error}
            </p>
          )}
        </div>
      )}

      {divider && (
        <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-ink-muted" aria-hidden>
          <span className="h-px flex-1 bg-slate-200" />
          {t("or")}
          <span className="h-px flex-1 bg-slate-200" />
        </div>
      )}
    </div>
  );
}
