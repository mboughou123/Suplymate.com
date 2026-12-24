import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { buildPageAlternates } from "@/lib/locale-metadata";
import AiWorkspace from "@/components/ai-workspace/AiWorkspace";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("aiAssistantTitle"),
    description: t("aiAssistantDescription"),
    alternates: buildPageAlternates(locale as Locale, "/ai-assistant"),
  };
}

export default function AiAssistantPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1E3D]" />}>
      <AiWorkspace />
    </Suspense>
  );
}
