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
        <div className="absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-cyan-soft via-white/60 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(3,105,161,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(3,105,161,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 70%)",
          }}
        />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-cyan">{t("eyebrow")}</p>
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
