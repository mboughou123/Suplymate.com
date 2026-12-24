/**
 * Invented accounts and conversations that show how the Network works.
 *
 * None of these companies or people exist. Every id starts with
 * EXAMPLE_ID_PREFIX, which is what puts the "Example" label on them and lets
 * `npm run network:examples -- --remove` take them all out in one step.
 * They only live in the User and Network tables: never in the Supplier table,
 * so they stay out of the directory, supplier counts and verified badges.
 */
import { EXAMPLE_ID_PREFIX, type NetworkPostKind } from "@/lib/network-shared";

export type ExampleAccount = {
  id: string;
  name: string;
  company: string | null;
  jobTitle: string;
  role: "buyer" | "supplier";
  industry: string;
  location: string;
  image: string;
};

export type ExampleReply = { by: string; body: string; hoursAgo: number };

export type ExamplePost = {
  id: string;
  by: string;
  kind: NetworkPostKind;
  industry: string | null;
  title: string;
  body: string;
  price?: string;
  quantity?: string;
  location?: string;
  hoursAgo: number;
  likedBy: string[];
  replies: ExampleReply[];
};

const account = (
  slug: string,
  company: string | null,
  name: string,
  jobTitle: string,
  role: ExampleAccount["role"],
  industry: string,
  location: string,
): ExampleAccount => ({
  id: `${EXAMPLE_ID_PREFIX}${slug}`,
  name,
  company,
  jobTitle,
  role,
  industry,
  location,
  image: `/images/network-examples/${slug}.svg`,
});

export const EXAMPLE_ACCOUNTS: ExampleAccount[] = [
  account("veltrano", "Veltrano Sheet Metal", "Dario Veltrano", "Sales manager", "supplier", "metals", "Brescia, Italy"),
  account("brackholt", "Brackholt Fasteners", "Anneke Brackholt", "Export sales", "supplier", "hardware-components", "Dortmund, Germany"),
  account("ormsund", "Ormsund Bearings", "Leif Ormsund", "Technical sales", "supplier", "machinery", "Gothenburg, Sweden"),
  account("calverra", "Calverra Aluminium", "Inés Calverra", "Commercial director", "supplier", "metals", "Zaragoza, Spain"),
  account("quillmar", "Quillmar Packaging", "Tom Quillmar", "Account manager", "supplier", "packaging", "Rotterdam, Netherlands"),
  account("drovanti", "Drovanti Steel Trading", "Karim Drovanti", "Trader", "supplier", "metals", "Dubai, UAE"),
  account("tarnbeck", "Tarnbeck Machining", "Holly Tarnbeck", "Purchasing lead", "buyer", "machinery", "Sheffield, UK"),
  account("hexmoor", "Hexmoor Electrical", "Owen Hexmoor", "Head of procurement", "buyer", "electrical-industrial", "Birmingham, UK"),
  account("pellandine", "Pellandine Construction", "Claire Pellandine", "Site buyer", "buyer", "construction", "Lyon, France"),
  account("sorvick", "Sorvick Pumps", "Marta Sorvick", "Supply chain manager", "buyer", "machinery", "Gdansk, Poland"),
  account("dostrand", null, "Mirela Dostrand", "Freelance sourcing consultant", "buyer", "hardware-components", "Vienna, Austria"),
  account("okparell", null, "Jonas Okparell", "Workshop owner", "buyer", "metals", "Antwerp, Belgium"),
];

const post = (p: Omit<ExamplePost, "id"> & { slug: string }): ExamplePost => {
  const { slug, ...rest } = p;
  return { id: `${EXAMPLE_ID_PREFIX}post-${slug}`, ...rest };
};

/** `by` and `likedBy` use the account slug (the part after the id prefix). */
export const EXAMPLE_POSTS: ExamplePost[] = [
  post({
    slug: "dc01-sheets",
    by: "veltrano",
    kind: "offer",
    industry: "metals",
    title: "Cold-rolled steel sheets, DC01, 1.0 to 3.0 mm",
    body: "We have spare cutting capacity this month.\n\nSheets up to 1500 x 3000 mm, cut to size, edges deburred. 3.1 certificates come with every batch. Small orders are fine.",
    price: "€940 / t",
    quantity: "From 500 kg",
    location: "Brescia, Italy",
    hoursAgo: 2,
    likedBy: ["tarnbeck", "okparell", "calverra", "dostrand"],
    replies: [
      { by: "okparell", body: "Can you do 40 pieces of 2 mm at 600 x 400? That is well under a tonne.", hoursAgo: 1.6 },
      { by: "veltrano", body: "Yes, that works. About 150 kg, so we would add a small cutting fee. Send me the drawing and I will confirm.", hoursAgo: 1.2 },
      { by: "tarnbeck", body: "Do you also stock DC04 for deep drawing?", hoursAgo: 0.8 },
    ],
  }),
  post({
    slug: "m12-bolts",
    by: "hexmoor",
    kind: "request",
    industry: "hardware-components",
    title: "Looking for M12 x 60 bolts, class 8.8, zinc plated",
    body: "Needed for switchgear frames. Nuts and washers in the same delivery please.\n\nWe order every quarter, so a yearly price would be welcome.",
    quantity: "20,000 pcs",
    location: "Birmingham, UK",
    hoursAgo: 5,
    likedBy: ["brackholt", "dostrand", "pellandine"],
    replies: [
      { by: "brackholt", body: "We make these. ISO 4017, zinc plated, packed as sets with nut and two washers. Lead time is three weeks for the first order, then we keep stock for you.", hoursAgo: 4.2 },
      { by: "hexmoor", body: "Sets would save us a lot of time. Could you share a price for 20,000 and for 80,000 a year?", hoursAgo: 3.5 },
      { by: "dostrand", body: "Worth asking for the salt spray test hours too. It varies a lot between platers.", hoursAgo: 3 },
    ],
  }),
  post({
    slug: "aluminium-profile",
    by: "calverra",
    kind: "offer",
    industry: "metals",
    title: "Aluminium profile 40 x 40, slot 8, ready to ship",
    body: "6063-T5, anodised, 6 m bars. We can cut to length and tap the ends.\n\nGood for machine frames, guards and workbenches.",
    price: "€6.80 / m",
    quantity: "4,200 m in stock",
    location: "Zaragoza, Spain",
    hoursAgo: 9,
    likedBy: ["sorvick", "tarnbeck", "veltrano", "okparell", "ormsund"],
    replies: [
      { by: "sorvick", body: "Do you have matching brackets and T-nuts, or only the bars?", hoursAgo: 8 },
      { by: "calverra", body: "Both. Brackets and T-nuts are in stock and can go in the same shipment.", hoursAgo: 7.4 },
    ],
  }),
  post({
    slug: "bearings-6205",
    by: "sorvick",
    kind: "request",
    industry: "machinery",
    title: "Deep groove ball bearings 6205-2RS for pump assembly",
    body: "Sealed on both sides, C3 clearance. We run them at 2,900 rpm in a warm and slightly wet environment.\n\nPlease say which grease you use.",
    quantity: "3,000 pcs / month",
    location: "Gdansk, Poland",
    hoursAgo: 20,
    likedBy: ["ormsund", "tarnbeck"],
    replies: [
      { by: "ormsund", body: "6205-2RS C3 is a standard item for us. For warm and wet conditions I would suggest a polyurea grease. I can send 10 samples for a bench test.", hoursAgo: 18 },
      { by: "sorvick", body: "Samples would be great. We test for 500 hours before we approve a new supplier.", hoursAgo: 16 },
      { by: "ormsund", body: "Understood. They can leave this week.", hoursAgo: 15 },
    ],
  }),
  post({
    slug: "sample-orders",
    by: "dostrand",
    kind: "discussion",
    industry: null,
    title: "How many samples do you ask for before a first order?",
    body: "I usually ask for three pieces from normal production, not made specially for me. Some suppliers push back on that.\n\nWhat do you do?",
    hoursAgo: 28,
    likedBy: ["tarnbeck", "hexmoor", "pellandine", "sorvick", "okparell", "brackholt"],
    replies: [
      { by: "tarnbeck", body: "Five for machined parts, and we measure all of them. One good sample tells you very little.", hoursAgo: 27 },
      { by: "brackholt", body: "From the supplier side: samples from stock are no problem. Special sizes cost us a machine setup, so we charge for those and refund it on the first order.", hoursAgo: 25 },
      { by: "pellandine", body: "The refund idea is fair. I wish more suppliers did that.", hoursAgo: 23 },
    ],
  }),
  post({
    slug: "s355-plate",
    by: "drovanti",
    kind: "offer",
    industry: "metals",
    title: "S355JR steel plate, 10 to 40 mm, for prompt delivery",
    body: "Mixed thicknesses, mill certificates available. We can split the lot from 25 t.\n\nThird-party inspection welcome before loading.",
    price: "$715 / t",
    quantity: "180 t",
    location: "Jebel Ali, Dubai",
    hoursAgo: 34,
    likedBy: ["pellandine", "veltrano"],
    replies: [
      { by: "pellandine", body: "Is any of the 20 mm available in 2500 mm width?", hoursAgo: 32 },
      { by: "drovanti", body: "About 30 t of it is. I can hold it until Friday.", hoursAgo: 31 },
    ],
  }),
  post({
    slug: "rebar-lyon",
    by: "pellandine",
    kind: "request",
    industry: "construction",
    title: "Rebar B500B, 12 and 16 mm, cut and bent for a site in Lyon",
    body: "Foundation work starts in six weeks. We need deliveries in four parts because there is little storage on site.",
    quantity: "65 t",
    location: "Lyon, France",
    hoursAgo: 50,
    likedBy: ["drovanti", "veltrano", "dostrand"],
    replies: [
      { by: "drovanti", body: "We can supply straight bars but not cut and bent. For that I would use a yard close to the site.", hoursAgo: 48 },
      { by: "pellandine", body: "Thanks for being clear about it. That helps.", hoursAgo: 47 },
    ],
  }),
  post({
    slug: "new-press-brake",
    by: "veltrano",
    kind: "update",
    industry: "metals",
    title: "Our new press brake is running: bends up to 4 m",
    body: "We can now bend sheets up to 4 metres long and 8 mm thick in house. Cutting, bending and deburring all happen in one place, which takes about a week off the lead time.",
    location: "Brescia, Italy",
    hoursAgo: 74,
    likedBy: ["calverra", "tarnbeck", "okparell", "sorvick", "brackholt"],
    replies: [{ by: "tarnbeck", body: "Good news. What tolerance do you hold on the 4 m bends?", hoursAgo: 72 }],
  }),
  post({
    slug: "export-boxes",
    by: "quillmar",
    kind: "offer",
    industry: "packaging",
    title: "Heavy-duty export boxes for metal parts, up to 500 kg",
    body: "Triple-wall cardboard on a heat-treated pallet. Lighter than wooden crates and accepted for export without extra treatment.\n\nPrinted with your logo from 200 pieces.",
    price: "€21 / box",
    quantity: "From 50 boxes",
    location: "Rotterdam, Netherlands",
    hoursAgo: 98,
    likedBy: ["brackholt", "ormsund", "calverra"],
    replies: [
      { by: "brackholt", body: "Do they stack two high when full? Bolts are heavy and small, so our boxes are dense.", hoursAgo: 96 },
      { by: "quillmar", body: "Yes, two high at 500 kg each. I would add corner posts for sea freight.", hoursAgo: 95 },
    ],
  }),
  post({
    slug: "lead-times",
    by: "tarnbeck",
    kind: "discussion",
    industry: "machinery",
    title: "Are bearing lead times getting better for anyone?",
    body: "Standard sizes are fine for us, but anything above 100 mm bore still takes months. Do you hold more stock, or do you use a second supplier?",
    hoursAgo: 122,
    likedBy: ["sorvick", "ormsund", "hexmoor"],
    replies: [
      { by: "sorvick", body: "Second supplier, approved in advance. Extra stock only helped us for one quarter.", hoursAgo: 120 },
      { by: "ormsund", body: "Large sizes are slow because they are made in few batches. A forecast helps more than an urgent order, even a rough one.", hoursAgo: 118 },
    ],
  }),
  post({
    slug: "laser-cut-brackets",
    by: "okparell",
    kind: "request",
    industry: "metals",
    title: "Laser-cut brackets in 3 mm stainless, small batch",
    body: "304 stainless, two bends, four holes. I have a DXF ready. Looking for someone who does not mind small orders.",
    quantity: "120 pcs",
    location: "Antwerp, Belgium",
    hoursAgo: 146,
    likedBy: ["veltrano"],
    replies: [
      { by: "veltrano", body: "120 pieces is fine. Do you want them brushed or left as cut?", hoursAgo: 144 },
      { by: "okparell", body: "Brushed on one side please.", hoursAgo: 143 },
    ],
  }),
  post({
    slug: "stainless-range",
    by: "brackholt",
    kind: "update",
    industry: "hardware-components",
    title: "A2 and A4 stainless bolts added to our range, M6 to M20",
    body: "Hex bolts, socket heads, nuts and washers. A4 is the one to choose near the sea or in food plants.",
    location: "Dortmund, Germany",
    hoursAgo: 190,
    likedBy: ["hexmoor", "sorvick", "dostrand", "pellandine"],
    replies: [{ by: "sorvick", body: "A4 in M10 is interesting for our marine pumps. I will send you a list.", hoursAgo: 187 }],
  }),
];

/** Who follows whom, by account slug. */
export const EXAMPLE_FOLLOWS: Record<string, string[]> = {
  veltrano: ["calverra", "tarnbeck", "okparell"],
  brackholt: ["hexmoor", "sorvick", "quillmar"],
  ormsund: ["sorvick", "tarnbeck"],
  calverra: ["veltrano", "sorvick"],
  quillmar: ["brackholt", "ormsund", "calverra"],
  drovanti: ["pellandine", "veltrano"],
  tarnbeck: ["ormsund", "veltrano", "calverra", "dostrand"],
  hexmoor: ["brackholt", "dostrand"],
  pellandine: ["drovanti", "veltrano", "brackholt"],
  sorvick: ["ormsund", "calverra", "brackholt"],
  dostrand: ["tarnbeck", "brackholt", "hexmoor", "veltrano"],
  okparell: ["veltrano", "calverra", "dostrand"],
};
