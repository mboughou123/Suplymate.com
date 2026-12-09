import { getTranslations } from "next-intl/server";
import OrchestratorStage from "./OrchestratorStage";

export default async function HomeOrchestratorSection() {
  const t = await getTranslations("homeOrchestrator");

  return (
    <section
      id="ai-demo-walkthrough"
      className="relative overflow-hidden border-b border-slate-100/80 bg-base section-y-tight scroll-mt-28"
      aria-labelledby="orchestrator-heading"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-x-0 top-0 h-[65%]"
          style={{
            background:
              "radial-gradient(60% 100% at 18% 0%, rgba(124,58,237,0.12) 0%, transparent 60%), radial-gradient(60% 100% at 82% 10%, rgba(14,165,233,0.14) 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow gradient-text">{t("eyebrow")}</p>
          <h2
            id="orchestrator-heading"
            className="mt-3 font-display text-display text-ink text-balance"
          >
            {t("title")}
          </h2>
          <p className="mt-4 text-body-lg text-ink-muted">{t("subtitle")}</p>
        </div>

        <OrchestratorStage />
      </div>
    </section>
  );
}
