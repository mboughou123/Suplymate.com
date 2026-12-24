import { useTranslations } from "next-intl";
import { isExampleAccount } from "@/lib/network-shared";

/** Marks invented accounts so nobody mistakes them for a real company. */
export function ExampleBadge({ userId }: { userId: string }) {
  const t = useTranslations("networkApp");
  if (!isExampleAccount(userId)) return null;
  return (
    <span
      title={t("exampleHint")}
      className="shrink-0 self-center rounded-md border border-slate-300 bg-slate-50 px-1.5 py-px text-[10px] font-semibold text-slate-600"
    >
      {t("example")}
    </span>
  );
}
