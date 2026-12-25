import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildPageAlternates } from "@/lib/locale-metadata";
import LoginForm from "./LoginForm";
import { isGoogleAuthConfigured, isPhoneAuthConfigured } from "@/lib/social-auth";

// Force dynamic rendering so social-login visibility always reflects the
// current environment variables, instead of being baked in at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("loginTitle"),
    description: t("loginDescription"),
    alternates: buildPageAlternates(locale as Locale, "/login"),
  };
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm social={{ google: isGoogleAuthConfigured(), phone: isPhoneAuthConfigured() }} />
    </Suspense>
  );
}
