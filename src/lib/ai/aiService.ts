// AI procurement service.
//
//   AiWorkspace (client) -> /api/ai -> runAssistant()
//     -> parseRequirement()          (structured intent, materials, qty, place)
//     -> matchSuppliers()            (REAL suppliers only, scored + explained)
//     -> getMaterialsWithPricing()   (catalog materials with price provenance)
//     -> buildSourcingPlan()         (workflow guidance)
//     -> OpenAI (optional) for the narrative, grounded on the blocks above
//
// The model is never the source of supplier facts: suppliers, prices and
// materials come from Suplymate data and are rendered as cards by the UI. When
// OpenAI is not configured the narrative is composed deterministically.

import { chatCompletion, describeOpenAiError, isOpenAiConfigured, logOpenAiError, openAiModel, type ChatMessage } from "@/lib/openai";
import { getSuppliersFromDb } from "@/lib/data-service";
import { getMaterialsWithPricing, type MaterialWithProvenance } from "@/lib/pricing/pricingService";
import { getCatalogMaterial, type MaterialCatalogEntry } from "@/data/material-catalog";
import { parseRequirement, type ParsedRequirement } from "@/lib/ai/requirement-parser";
import { matchSuppliers, type SupplierMatch } from "@/lib/ai/supplier-matching";
import { LOCATION_RULE, locationForModel, noteUnconfirmedRegion, removeInventedRegions } from "@/lib/ai/supplier-location";
import type { Attachment } from "@/lib/ai/attachment";
import { listInMessage, matchRequest, readRequest, requestReply, type ClientRequest, type RequestBlock } from "@/lib/ai/request-list";
import { loadMateCopy, localizeAnswer, type MateCopy } from "@/lib/ai/mate-copy";
import { buildSourcingPlan, stageForIntent, type PlanStep, type WorkflowStageId } from "@/lib/ai/sourcing-plan";

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_HISTORY_MESSAGES = 12;

export type OrbState =
  | "searching"
  | "working"
  | "solving"
  | "listening"
  | "connecting"
  | "weaving"
  | "composing"
  | "breathing"
  | "shaping";

export type PriceRow = {
  id: string;
  name: string;
  price: number;
  unit: string;
  currency: string;
  dailyChange: number;
  monthlyChange: number;
  signal: string;
  source: string;
  sourceLabel: string;
  isLive: boolean;
  /** "monthly" series carry no 24h change (dailyChange is 0). */
  cadence: "daily" | "monthly";
  lastUpdatedAt: string | null;
  /** Newest provider observation date (ISO); null for seed data. */
  observedAt: string | null;
};

export type MaterialIntel = {
  id: string;
  name: string;
  summary: string;
  properties: string[];
  applications: string[];
  grades: string[];
  alternatives: { id: string | null; name: string }[];
  priceDrivers: string[];
  manufacturingNotes: string[];
  price: PriceRow | null;
};

export type AiBlock =
  | { type: "supplier_matches"; requirement: string; matches: SupplierMatch[]; totalConsidered: number }
  | { type: "price_comparison"; rows: PriceRow[] }
  | { type: "material_intel"; materials: MaterialIntel[] }
  | { type: "sourcing_plan"; steps: PlanStep[] }
  | RequestBlock;

export type RequirementSummary = {
  intent: ParsedRequirement["intent"];
  materials: string[];
  industries: string[];
  quantity: string | null;
  location: string | null;
  beginner: boolean;
};

/**
 * Which engine produced the narrative:
 *   openai   – live model reply grounded on Suplymate data
 *   demo     – no OPENAI_API_KEY configured; rule-based narrative
 *   fallback – key configured but the OpenAI call failed; rule-based narrative
 */
export type AiSource = "openai" | "demo" | "fallback";

export type AiResponse = {
  reply: string;
  source: AiSource;
  /** Short, secret-free status for the UI, e.g. "OpenAI key missing". */
  engineNote: string;
  state: OrbState;
  stage: WorkflowStageId;
  requirement: RequirementSummary;
  blocks: AiBlock[];
};

function toPriceRow(m: MaterialWithProvenance): PriceRow {
  return {
    id: m.id,
    name: m.name,
    price: m.currentPrice,
    unit: m.unit,
    currency: m.currency,
    dailyChange: m.dailyChange,
    monthlyChange: m.monthlyChange,
    signal: m.signal,
    source: m.source,
    sourceLabel: m.sourceLabel,
    isLive: m.isLive,
    cadence: m.cadence,
    lastUpdatedAt: m.lastUpdatedAt,
    observedAt: m.observedAt,
  };
}

function toIntel(entry: MaterialCatalogEntry, priced: Map<string, MaterialWithProvenance>): MaterialIntel {
  return {
    id: entry.id,
    name: entry.name,
    summary: entry.summary,
    properties: entry.properties,
    applications: entry.applications,
    grades: entry.grades ?? [],
    alternatives: entry.alternatives.map((a) => {
      const cat = getCatalogMaterial(a);
      return { id: cat?.id ?? null, name: cat?.name ?? a };
    }),
    priceDrivers: entry.priceDrivers,
    manufacturingNotes: entry.manufacturingNotes,
    price: priced.has(entry.id) ? toPriceRow(priced.get(entry.id)!) : null,
  };
}

function stateFor(req: ParsedRequirement): OrbState {
  switch (req.intent) {
    case "find_suppliers":
      return "searching";
    case "compare_suppliers":
    case "price":
      return "solving";
    case "material_info":
    case "material_substitute":
      return "weaving";
    case "sourcing_plan":
      return "shaping";
    case "rfq":
      return "composing";
    case "delivery":
      return "connecting";
    default:
      return "working";
  }
}

export type AssistantInput = {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  attachment?: Attachment | null;
  /** Language of the page. */
  locale?: string;
  /** English version of a suggested question, which the parser reads best. */
  parseAs?: string;
};

/** Gather grounded blocks for a requirement. Never throws. */
export async function gatherBlocks(req: ParsedRequirement, copy: MateCopy): Promise<{ blocks: AiBlock[]; matches: SupplierMatch[] }> {
  const blocks: AiBlock[] = [];
  let matches: SupplierMatch[] = [];

  const [suppliers, materials] = await Promise.all([
    getSuppliersFromDb().catch(() => []),
    getMaterialsWithPricing().catch(() => [] as MaterialWithProvenance[]),
  ]);
  const priced = new Map(materials.map((m) => [m.id, m]));

  const wantsSuppliers = ["find_suppliers", "compare_suppliers", "rfq", "delivery", "sourcing_plan", "price"].includes(
    req.intent,
  );
  if (wantsSuppliers && suppliers.length) {
    matches = matchSuppliers(suppliers, req, req.intent === "compare_suppliers" ? 3 : 5);
    if (matches.length) {
      blocks.push({ type: "supplier_matches", requirement: req.text, matches, totalConsidered: suppliers.length });
    }
  }

  const relevantMaterials = req.materials.length
    ? req.materials
    : req.industries.length
      ? []
      : [];

  if (relevantMaterials.length) {
    const intel = relevantMaterials.slice(0, 3).map((m) => toIntel(m, priced));
    if (req.intent === "material_substitute") {
      // Add the alternatives so the buyer can compare properties side by side.
      for (const alt of relevantMaterials[0].alternatives) {
        const cat = getCatalogMaterial(alt);
        if (cat && !intel.some((i) => i.id === cat.id) && intel.length < 4) intel.push(toIntel(cat, priced));
      }
    }
    blocks.push({ type: "material_intel", materials: intel });
  }

  const priceRows = relevantMaterials
    .flatMap((m) => [m.id, ...m.alternatives])
    .map((id) => priced.get(id))
    .filter((m): m is MaterialWithProvenance => Boolean(m));
  const uniqueRows = Array.from(new Map(priceRows.map((m) => [m.id, m])).values());
  if ((req.intent === "price" || req.intent === "material_substitute" || req.intent === "compare_suppliers") && uniqueRows.length) {
    blocks.push({ type: "price_comparison", rows: uniqueRows.slice(0, 6).map(toPriceRow) });
  } else if (req.intent === "price" && materials.length) {
    blocks.push({ type: "price_comparison", rows: materials.slice(0, 6).map(toPriceRow) });
  }

  if (req.intent === "sourcing_plan" || req.beginner) {
    blocks.push({ type: "sourcing_plan", steps: buildSourcingPlan(req, matches.length, copy) });
  }

  return { blocks, matches };
}

function describeBlocksForModel(blocks: AiBlock[]): string {
  const lines: string[] = [];
  for (const b of blocks) {
    if (b.type === "supplier_matches") {
      lines.push(`SUPPLIER MATCHES (already shown to the user as cards; ${b.totalConsidered} suppliers considered):`);
      for (const m of b.matches) {
        const s = m.supplier;
        lines.push(
          `- ${s.name} | location: ${locationForModel(s)} | ${s.verified ? "VERIFIED" : "listed, not verified"} | ${m.reasons.join("; ")}${m.gaps.length ? ` | gaps: ${m.gaps.join("; ")}` : ""}`,
        );
      }
    }
    if (b.type === "price_comparison") {
      lines.push("MATERIAL PRICES (shown as a table):");
      for (const r of b.rows) {
        const provenance = r.isLive
          ? `${r.sourceLabel}${r.cadence === "monthly" ? "; monthly benchmark, no daily quote" : ""}`
          : "REFERENCE seed value, not live";
        lines.push(`- ${r.name}: ${r.price} ${r.unit} (${provenance}; ${r.cadence === "monthly" ? "month-over-month" : "30d"} ${r.monthlyChange > 0 ? "+" : ""}${r.monthlyChange}%)`);
      }
    }
    if (b.type === "material_intel") {
      lines.push("MATERIAL INTELLIGENCE (shown as cards):");
      for (const m of b.materials) {
        lines.push(`- ${m.name}: ${m.summary} Grades: ${m.grades.join("; ") || "n/a"}. Alternatives: ${m.alternatives.map((a) => a.name).join(", ")}.`);
      }
    }
    if (b.type === "sourcing_plan") {
      lines.push("SOURCING PLAN (shown as an 8-step plan card).");
    }
  }
  return lines.join("\n");
}

export const SYSTEM_PROMPT = `You are Mate, Suplymate's AI industrial sourcing expert. You help business owners, procurement teams and beginners find suppliers, compare price / delivery / location / quality, understand materials and make better procurement decisions.

RULES
- Supplier facts come ONLY from the SUPLYMATE DATA block. Never name a supplier that is not in it. If none are relevant, say so and explain how to proceed (directory search, RFQ).
- ${LOCATION_RULE}
- Only call a supplier "verified" if the data says VERIFIED.
- Never invent prices, lead times, MOQs, certifications or ratings. Reference values marked "REFERENCE seed value" must be described as indicative reference series, not live market prices.
- The user interface already renders cards/tables for the data. Do not repeat every field — interpret it: what stands out, trade-offs, what to ask next.
- Suppliers are already filtered by material and country. If a "gaps" note says a supplier is outside the requested place or does not mention the material, say so plainly.
- If materials=none and the user named no product, say the cards are general listings for that place and ask which material or product they need.
- Prefix your own general knowledge with "Generally," or "As a rule of thumb,".
- For beginners, be concrete and encouraging: next 2–3 actions.
- Plain text, short paragraphs or bullets, no markdown headings. Under 220 words.`;

export function composeDemoReply(req: ParsedRequirement, blocks: AiBlock[]): string {
  const parts: string[] = [];
  const matches = blocks.find((b) => b.type === "supplier_matches") as Extract<AiBlock, { type: "supplier_matches" }> | undefined;
  const intel = blocks.find((b) => b.type === "material_intel") as Extract<AiBlock, { type: "material_intel" }> | undefined;
  const prices = blocks.find((b) => b.type === "price_comparison") as Extract<AiBlock, { type: "price_comparison" }> | undefined;
  const plan = blocks.find((b) => b.type === "sourcing_plan");

  const matText = req.materials.map((m) => m.name).join(", ");
  const where = req.location ? ` around ${req.location}` : "";

  if (matches) {
    const top = matches.matches[0];
    const verified = matches.matches.filter((m) => m.supplier.verified).length;
    parts.push(
      `I checked ${matches.totalConsidered} listed suppliers and shortlisted ${matches.matches.length}${matText ? ` for ${matText}` : ""}${where}. ${top.supplier.name} ranks first because it ${top.reasons.slice(0, 2).join(" and ").replace("Matches: ", "matches ").replace("Lists ", "lists ").replace("Rated ", "is rated ")}.` +
        (verified ? ` ${verified} of them ${verified === 1 ? "is" : "are"} verified by Suplymate.` : " None of them is independently verified yet, so treat their claims as supplier-provided."),
    );
    if (!req.materials.length && !req.industries.length && !req.keywords.length) {
      parts.push("These are general listings. Tell me which material or product you need and I will narrow them down.");
    }
    const gaps = Array.from(new Set(matches.matches.flatMap((m) => m.gaps))).slice(0, 2);
    if (gaps.length) parts.push(`Gaps to close before you decide: ${gaps.join("; ").toLowerCase()}.`);
  } else if (["find_suppliers", "compare_suppliers", "rfq", "delivery"].includes(req.intent)) {
    parts.push(
      `I couldn't find a listed supplier that clearly matches${matText ? ` ${matText}` : " that request"}${where}. Try the directory with a broader category, or describe the product family (e.g. "steel pipes" instead of a part number) and I will match again.`,
    );
  }

  if (intel) {
    const m = intel.materials[0];
    parts.push(
      `${m.name}: ${m.summary} Typical uses include ${m.applications.slice(0, 3).join(", ").toLowerCase()}. ${m.grades.length ? `Common grades: ${m.grades.slice(0, 2).join("; ")}.` : ""} Alternatives worth pricing: ${m.alternatives.map((a) => a.name).slice(0, 3).join(", ")}.`,
    );
    if (req.intent === "material_substitute" && m.alternatives.length) {
      parts.push(`Generally, a substitute only works if it meets the same load, corrosion and regulatory requirements — confirm with the supplier's datasheet before switching.`);
    }
  }

  if (prices) {
    const ref = prices.rows.filter((r) => !r.isLive).length;
    parts.push(
      `The price table shows ${prices.rows.length} material${prices.rows.length === 1 ? "" : "s"}.` +
        (ref ? ` ${ref === prices.rows.length ? "These are" : `${ref} of them are`} reference series, not live quotes — connect a pricing provider for live data.` : "") +
        " As a rule of thumb, ask every supplier for the same Incoterm so quotes are comparable.",
    );
  }

  if (plan) {
    parts.push(
      req.beginner
        ? "You don't need to know everything up front. Start with step 1 (write the requirement) and step 2 (pick the material family) — I can help with both here."
        : "The sourcing plan below walks from requirement to selected supplier. Each step links to the right place in Suplymate.",
    );
  }

  if (parts.length === 0) {
    parts.push(
      "Tell me what you need to source — product or material, quantity, destination and timeline — and I'll match listed suppliers, compare price context and outline the next steps. Try: \"Find aluminum suppliers in California\" or \"I want to build a house, what materials do I need?\"",
    );
  }

  if (!isOpenAiConfigured()) {
    parts.push("(Demo mode: supplier and material data are real Suplymate records; narrative generation is rule-based until an OpenAI key is configured.)");
  }
  return parts.join("\n\n");
}

/** The answer in the visitor's language when no AI model wrote one. */
function replyWithoutModel(blocks: AiBlock[], { t }: MateCopy): string {
  const found = blocks.find((b) => b.type === "supplier_matches");
  if (found?.type === "supplier_matches" && found.matches.length) {
    return t("reply.shortlist", {
      total: found.totalConsidered,
      count: found.matches.length,
      supplier: found.matches[0].supplier.name,
    });
  }
  return t(blocks.length ? "reply.offline" : "reply.askMore");
}

export const ENGINE_NOTE_DEMO = "OpenAI key missing — demo narrative, real Suplymate data";

/** Last OpenAI failure seen by this server instance (diagnostics for GET /api/ai). */
let lastOpenAiFailure: { note: string; at: Date } | null = null;

export type EngineStatus = {
  engine: "openai" | "demo";
  model: string | null;
  engineNote: string;
  lastFailureAt: string | null;
};

/** Engine status for the workspace bootstrap. Never includes secrets. */
export function engineStatus(): EngineStatus {
  if (!isOpenAiConfigured()) {
    return { engine: "demo", model: null, engineNote: ENGINE_NOTE_DEMO, lastFailureAt: null };
  }
  const recent = lastOpenAiFailure && Date.now() - lastOpenAiFailure.at.getTime() < 15 * 60_000 ? lastOpenAiFailure : null;
  return {
    engine: "openai",
    model: openAiModel(),
    engineNote: recent ? `${recent.note} — replies fall back to rule-based narrative` : `OpenAI ${openAiModel()} + Suplymate data`,
    lastFailureAt: lastOpenAiFailure?.at.toISOString() ?? null,
  };
}

/** A list of items: suppliers per item instead of one shortlist for everything. */
async function answerRequest(request: ClientRequest, fileName: string | null, { t }: MateCopy): Promise<AiResponse> {
  const suppliers = await getSuppliersFromDb().catch(() => []);
  const block = matchRequest(suppliers, request, fileName);
  const { engine, engineNote } = engineStatus();
  return {
    reply: requestReply(block, t),
    source: engine,
    engineNote,
    state: "searching",
    stage: "matching",
    requirement: {
      intent: "find_suppliers",
      materials: [],
      industries: [],
      quantity: t("reply.itemCount", { count: request.items.length }),
      location: request.destination ?? request.sourceCountry,
      beginner: false,
    },
    blocks: [block],
  };
}

export async function runAssistant(input: AssistantInput): Promise<AiResponse> {
  const copy = await loadMateCopy(input.locale);
  return localizeAnswer(await answer(input, copy), copy);
}

async function answer(input: AssistantInput, copy: MateCopy): Promise<AiResponse> {
  if (input.attachment) {
    const request = await readRequest(input.attachment, input.message);
    const found = await answerRequest(request, input.attachment.name, copy);
    return request.items.length ? found : { ...found, reply: copy.t("reply.noItems"), blocks: [], stage: "requirement", state: "listening" };
  }
  const list = listInMessage(input.message);
  if (list) return answerRequest(list, null, copy);

  const req = parseRequirement(input.parseAs ?? input.message);
  const { blocks, matches } = await gatherBlocks(req, copy);
  const stage = stageForIntent(req, matches.length > 0);
  const requirement: RequirementSummary = {
    intent: req.intent,
    materials: req.materials.map((m) => m.name),
    industries: req.industries.map((i) => i.name),
    quantity: req.quantity?.raw ?? null,
    location: req.location,
    beginner: req.beginner,
  };
  const base = { state: stateFor(req), stage, requirement, blocks };

  if (!isOpenAiConfigured()) {
    return { reply: copy.locale === "en" ? composeDemoReply(req, blocks) : replyWithoutModel(blocks, copy), source: "demo", engineNote: ENGINE_NOTE_DEMO, ...base };
  }

  const messages: ChatMessage[] = [{ role: "system", content: SYSTEM_PROMPT }];
  const grounded = describeBlocksForModel(blocks);
  messages.push({
    role: "system",
    content: `SUPLYMATE DATA\n${grounded || "No matching supplier or material records for this request."}\n\nPARSED REQUIREMENT: intent=${req.intent}; materials=${requirement.materials.join(", ") || "none"}; quantity=${requirement.quantity ?? "n/a"}; location=${requirement.location ?? "n/a"}; country=${req.country ?? "n/a"}; beginner=${req.beginner}.`,
  });
  if (copy.locale !== "en") {
    messages.push({
      role: "system",
      content: `The page is in ${copy.language}. Answer in the language of the user's last message; if that is unclear, answer in ${copy.language}. Translate the supplier notes and material facts you use, but keep company names, grades and codes as written.`,
    });
  }
  for (const m of input.history.slice(-MAX_HISTORY_MESSAGES)) {
    messages.push({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_LENGTH) });
  }
  messages.push({ role: "user", content: input.message });

  try {
    const raw = await chatCompletion({ messages, temperature: 0.35, max_tokens: 600 });
    lastOpenAiFailure = null;
    // The UI renders plain text; drop markdown emphasis the model still emits.
    const plain = raw.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#{1,3}\s+/gm, "");
    // The prompt forbids guessing a state; this makes sure none gets through.
    const shown = matches.map((m) => m.supplier);
    const checked = removeInventedRegions(plain, shown, await getSuppliersFromDb().catch(() => []));
    // The note is English; on other pages the translated supplier card says it.
    const reply = copy.locale === "en" ? noteUnconfirmedRegion(checked, shown, req.text) : checked;
    return { reply, source: "openai", engineNote: `OpenAI ${openAiModel()} + Suplymate data`, ...base };
  } catch (err) {
    // Log status / code so a misconfigured deployment (401 bad key, 429 quota,
    // 404 model) is diagnosable from the server logs. Never logs the key.
    logOpenAiError("assistant", err);
    const note = describeOpenAiError(err);
    lastOpenAiFailure = { note, at: new Date() };
    return {
      reply: copy.locale !== "en" ? replyWithoutModel(blocks, copy) : `${composeDemoReply(req, blocks)}\n\n(Live AI narrative unavailable right now — this answer was composed from Suplymate data only.)`,
      source: "fallback",
      engineNote: note,
      ...base,
    };
  }
}
