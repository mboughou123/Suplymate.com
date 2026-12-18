import { describe, expect, it } from "vitest";
import { faqAnswer, siteAssistantSystemPrompt, siteFaqs } from "@/lib/site-assistant";
import { PLANS } from "@/lib/billing";

describe("site assistant", () => {
  it("answers common questions from the published FAQ", () => {
    expect(faqAnswer("Are suppliers verified?")?.a).toMatch(/Verified/);
    expect(faqAnswer("can I claim my company profile")?.a).toMatch(/claim/);
    expect(faqAnswer("Do I buy through you?")?.a).toMatch(/directly/);
  });

  it("returns null for questions the FAQ does not cover", () => {
    expect(faqAnswer("what's the weather in Paris")).toBeNull();
    expect(faqAnswer("   ")).toBeNull();
  });

  it("quotes plan prices from the billing config", () => {
    const plans = siteFaqs().find((f) => f.q.startsWith("What plans"));
    for (const p of PLANS) expect(plans?.a).toContain(p.name);
    expect(siteAssistantSystemPrompt()).toContain(plans!.a);
  });
});
