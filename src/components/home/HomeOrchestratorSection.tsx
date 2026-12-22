import OrchestratorStage from "./OrchestratorStage";

export default function HomeOrchestratorSection() {
  return (
    <section
      id="ai-demo-walkthrough"
      aria-label="Mate"
      className="relative overflow-hidden border-b border-slate-100/80 bg-base section-y-tight scroll-mt-28"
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
        <OrchestratorStage />
      </div>
    </section>
  );
}
