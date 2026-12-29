import {
  apart, coded, figures, followed, grade, norms, spelled, standard, type, value,
  GALVANIZED, NICKEL_WORDS, STAINLESS_GRADES, STAINLESS_PHRASES, STAINLESS_SERIES, STAINLESS_WORDS,
  type CategoryFilterTree, type FilterNode, type FilterValue, type Names,
} from "./build";
import { ALUMINUM_GRADES, ALUMINUM_SERIES, COPPER, NICKEL, TEMPERS, TITANIUM } from "./grades";
import { features, finishes, materials, uses, volts } from "./shared";
import { BALL_MOUNTINGS, BORES, CASTING_GRADES, CONNECTIONS, FLANGE_TYPES, OPERATIONS, PRESSURE_CLASSES, SEATS, VALVE_STANDARDS, VALVES, WAYS } from "./valves";

/* ------------------------------------ Types ------------------------------------ */

/** Weld types, short forms included. All of them are steel unless the name says otherwise. */
const ERW = ["erw", "hfw", "hfi", "hfiw", "hf-erw", "hferw", "high frequency welded"];
const LSAW = ["lsaw", "jco", "jcoe", "uoe"];
const HSAW = ["hsaw", "ssaw", "spiral"];
/** A spiral of wire in a hose, and folded ventilation duct. */
const NOT_HSAW = ["steel wire spiral", "spiral steel wire", "wire spiral", "spiral wire", ...followed("spiral", "hose", "duct", "guard", "wrap", "wound")];

/** Steel that strengthens a hose or a plastic pipe. */
const REINFORCEMENTS = ["wire", "braid", "braided", "reinforced", "reinforcement", "skeleton", "spiral", "cord", "mesh", "belt"];
/** What a part is made to fit, not what it is made of: "clamp for steel pipe". */
const fits = (...pipes: string[]) => pipes.flatMap((pipe) => [...followed(`for ${pipe}`, "pipe", "tube"), ...followed("pour", `tube ${pipe}`, `tubes ${pipe}`, `tuyau ${pipe}`, `tuyaux ${pipe}`)]);
const ANY_PIPE = fits("steel", "carbon steel", "stainless steel", "ductile iron", "cast iron", "di", "copper", "plastic", "pvc", "upvc", "cpvc", "pe", "hdpe", "ppr", "pp-r", "pex", "acier", "inox", "fonte", "cuivre", "pehd", "per");
/** A coat or a jacket of plastic: "PE coated steel pipe". */
const coats = (...plastics: string[]) => plastics.flatMap((plastic) => followed(plastic, "coated", "coating", "lined", "lining", "jacket", "jacketed", "sheathed", "wrapped"));
/** A hose sold with its ends: "fire hose with coupling". */
const WITH_ENDS = [
  ...followed("with", "coupling", "storz coupling", "quick coupling", "camlock coupling", "brass coupling", "aluminum coupling", "fitting", "brass fitting", "end fitting", "connector", "flange"),
  ...followed("avec", "raccord", "raccords", "raccord storz", "raccords storz", "raccord laiton", "raccords laiton", "bride", "brides"),
];

const PLASTIC: FilterNode[] = [
  type("pvc", ["PVC (uPVC, PVC-O)", "PVC (PVC-U, PVC-O)", "PVC", "PVC（UPVC、PVC-O）"], { terms: ["pvc", "upvc", "pvc-u", "pvc-o"], except: ["pvc-c", ...coats("pvc")] }, [
    type("pressure", ["Pressure & water supply", "Pression et adduction d’eau", "ضغط وإمداد المياه", "给水压力管"], {
      terms: ["pressure", "pression", "water supply", "potable", "adduction", "schedule 40", "schedule 80", "sch40", "sch 40", "sch80", "sch 80", "pn6", "pn8", "pn10", "pn12.5", "pn16", "pn20", "pn 10", "pn 16"],
    }),
    type("drainage", ["Drainage & sewer", "Évacuation et assainissement", "صرف ومجارٍ", "排水排污管"], {
      terms: ["drainage", "drain", "dwv", "sewer", "sewage", "waste", "soil", "evacuation", "assainissement"],
    }),
    type("well-casing", ["Well casing & screen", "Tubage de forage et crépine", "تغليف الآبار ومصافيها", "井管与滤水管"], {
      terms: ["well", "borehole", "casing", "screen", "forage", "crepine", "tubage"],
    }),
  ]),
  type("cpvc", ["CPVC", "PVC-C (CPVC)", "CPVC", "CPVC"], { terms: ["cpvc", "pvc-c"] }, [
    type("sprinkler", ["Fire sprinkler", "Sprinkler incendie", "مرشات الحريق", "消防喷淋管"], { terms: ["sprinkler", "fire", "incendie"], sure: ["blazemaster"] }),
  ]),
  type("pe", ["PE & HDPE", "PE et PEHD", "PE وHDPE", "PE 与 HDPE"], {
    terms: ["pe", "hdpe", "pe100", "pe80", "ldpe", "polyethylene", "pehd"],
    except: ["pe-rt", "pe-x", "pe-al-pe", ...coats("pe", "hdpe", "polyethylene")],
  }, [
    type("pressure", ["Pressure & water supply", "Pression et adduction d’eau", "ضغط وإمداد المياه", "给水压力管"], {
      terms: ["pressure", "pression", "water supply", "potable", "adduction", "pn8", "pn10", "pn12.5", "pn16", "pn20", "pn 10", "pn 16"],
    }),
    type("corrugated", ["Corrugated (double wall)", "Annelé (double paroi)", "مموج (مزدوج الجدار)", "双壁波纹管"], { terms: ["corrugated", "double wall", "dwc", "culvert", "annele", "anneles"] }),
    type("gas", ["Gas", "Gaz", "الغاز", "燃气管"], { terms: ["gas", "gaz"] }),
    type("irrigation", ["Irrigation & drip", "Irrigation et goutte à goutte", "الري والتنقيط", "灌溉与滴灌管"], {
      terms: ["irrigation", "drip", "goutte a goutte"],
      except: followed("drip irrigation", "fitting", "connector", "filter", "valve", "controller", "accessories"),
      sure: ["dripline", "dripperline", "drip irrigation", "drip pipe", "drip tube", "drip line", "drip tape", "drip irrigation pipe", "drip irrigation tube", "drip irrigation tape", "tuyau goutte a goutte", "tuyaux goutte a goutte", "gaine goutte a goutte"],
    }),
  ]),
  type("pp", ["PP & PP-R", "PP et PP-R", "PP وPP-R", "PP 与 PP-R"], { terms: ["pp-r", "ppr", "pprc", "polypropylene", "pp-rct"] }),
  type("pex", ["PEX & PE-RT", "PER (PEX) et PE-RT", "PEX وPE-RT", "PEX 与 PE-RT"], { terms: ["pex", "pe-x", "pe-rt", "pert", "tube per", "tubes per", "tuyau per"] }, [
    type("multilayer", ["Multilayer (PEX-AL-PEX)", "Multicouche (PEX-AL-PEX)", "متعدد الطبقات (PEX-AL-PEX)", "铝塑复合管（PEX-AL-PEX）"], {
      terms: ["multilayer", "multicouche", "multicouches"],
      sure: ["pex-al-pex", "pe-rt-al-pe-rt", "pert-al-pert", "multilayer pipe", "tube multicouche", "tubes multicouche", "tubes multicouches", "aluminum plastic composite pipe"],
    }),
    type("underfloor", ["Underfloor heating", "Plancher chauffant", "تدفئة أرضية", "地暖管"], { terms: ["underfloor", "floor heating", "radiant", "plancher chauffant"] }),
  ]),
  type("abs", ["ABS", "ABS", "ABS", "ABS"], { terms: ["abs"] }),
  type("conduit", ["Electrical conduit", "Gaines et tubes électriques", "مواسير كهربائية", "塑料电线管"], {
    terms: ["conduit", "electrical", "gaine", "icta", "irl"],
    sure: ["icta", "tube irl", "tubes irl", "conduit irl", "gaine electrique", "gaines electriques", "gaine tpc", "gaines tpc"],
  }),
];

/** Parts for a hose, not the hose. */
const HOSE_PARTS = followed(
  "hose", "clamp", "clip", "coupling", "coupler", "connector", "connection", "fitting", "barb", "tail", "adapter", "adaptor", "nozzle", "ferrule", "joiner", "mender", "swivel", "reel", "guard", "crimping", "cutter", "end",
  "quick coupling", "quick coupler", "quick connector", "pipe clamp", "pipe fitting",
);
const HOSES: FilterNode[] = [
  type("hydraulic", ["Hydraulic", "Hydrauliques", "هيدروليكية", "液压软管"], {
    terms: ["hydraulic", "hydraulique", "sae 100", "en 853", "en 854", "en 856", "en 857", "en853", "en856", "en857", "1sn", "2sn", "1sc", "2sc", "4sh", "4sp"],
  }),
  type("air", ["Compressed air & pneumatic", "Air comprimé et pneumatique", "هواء مضغوط ونيوماتيك", "压缩空气与气动软管"], {
    terms: ["air", "pneumatic", "pneumatique"],
    sure: [
      "pu tube", "pu tubing", "pu air tube", "pu pneumatic tube", "polyurethane tube", "polyurethane tubing", "nylon tube", "nylon tubing",
      "tuyau air comprime", "tuyau d'air comprime", "tuyaux d'air comprime", "tuyau d'air", "tuyau pneumatique", "tuyaux pneumatiques", "flexible pneumatique",
    ],
    except: ["air conditioning", "air conditioner", "air duct"],
  }),
  type("rubber", ["Rubber", "Caoutchouc", "مطاط", "橡胶软管"], {
    terms: ["rubber", "caoutchouc", "epdm", "nbr", "durite"], sure: ["durite", "rubber tube", "rubber tubing", "tuyau caoutchouc", "tuyaux caoutchouc", "tuyau en caoutchouc", "tuyaux en caoutchouc"], except: HOSE_PARTS,
  }, [
    type("fuel-oil", ["Fuel & oil", "Carburant et huile", "وقود وزيت", "燃油与油管"], { terms: ["fuel", "oil", "petroleum", "carburant", "huile"], sure: ["fuel hose", "fuel line", "oil hose", "fuel oil hose", "tuyau carburant", "durite carburant", "durite essence", "petrol hose", "petroleum hose", "petrol + chemical hose"], except: HOSE_PARTS.concat("oil resistant") }),
    type("steam", ["Steam & hot water", "Vapeur et eau chaude", "بخار وماء ساخن", "蒸汽与热水"], { terms: ["steam", "vapeur", "hot water", "eau chaude"], sure: ["steam hose", "tuyau vapeur"] }),
    type("sandblast", ["Sandblast & slurry", "Sablage et boues", "سفع رملي وملاط", "喷砂与泥浆"], { terms: ["sandblast", "sand blast", "sand blasting", "sandblasting", "blast", "blasting", "sablage", "slurry", "material handling"], sure: ["blast hose", "blasting hose", "hose for sand blasting", "hoses for sand blasting", "hose for sandblasting", "hoses for sandblasting", "sandblast hose", "sandblasting hose", "sand blast hose", "slurry hose", "tuyau de sablage", "tuyau sablage"] }),
  ]),
  type("pvc", ["PVC", "PVC", "PVC", "PVC 软管"], { terms: ["pvc", "vinyl", "cristal"] }, [
    type("suction", ["Suction & discharge", "Aspiration et refoulement", "شفط وتصريف", "吸排水管"], { terms: ["suction", "aspiration", "helix"], sure: ["pvc suction", "tuyau d'aspiration", "tuyau aspiration", "tuyau spirale"] }),
    type("steel-wire", ["Steel-wire reinforced", "Spiralé acier", "مقوى بسلك فولاذي", "钢丝增强管"], { terms: ["steel wire", "wire reinforced", "spring", "spirale acier"] }),
    type("braided", ["Braided (clear)", "Tressé (cristal)", "مضفّر (شفاف)", "编织透明管"], { terms: ["braided", "braid", "fiber reinforced", "fibre reinforced", "tresse"] }),
  ]),
  type("garden", ["Garden", "Arrosage", "حدائق", "花园水管"], { terms: ["garden", "lawn", "arrosage", "jardin"], sure: ["tuyau d'arrosage", "tuyaux d'arrosage"] }, [
    type("expandable", ["Expandable", "Extensible", "قابل للتمدد", "伸缩水管"], {
      terms: ["expandable", "expanding", "extendable", "extendible", "magic", "extensible"], sure: ["expandable hose", "expanding hose", "extendable hose", "extensible hose", "tuyau extensible", "tuyaux extensibles"],
    }),
  ]),
  type("fire", ["Fire", "Incendie", "إطفاء الحريق", "消防水带"], {
    terms: ["fire", "incendie", "ria"], sure: ["firehose", "tuyau incendie", "tuyau d'incendie", "tuyaux incendie", "tuyaux d'incendie", "tuyau pompier", "tuyau de pompier"], except: ["fire resistant", "fire retardant"],
  }),
  type("plumbing", ["Plumbing & shower", "Sanitaire et douche", "سباكة ودش", "卫浴软管"], {
    terms: ["faucet", "shower", "toilet", "plumbing", "braided flexible", "washing machine", "sanitaire", "douche"],
    sure: ["shower hose", "faucet hose", "faucet connector", "flexible de douche", "flexibles de douche", "flexible sanitaire", "flexibles sanitaires", "flexible d'alimentation", "flexibles d'alimentation"],
    except: ["food grade"],
  }),
  type("ducting", ["Ventilation ducting", "Gaines de ventilation", "مجاري تهوية مرنة", "通风软管"], {
    terms: ["duct", "ducting", "ventilation"], sure: ["flexible duct", "flexible ducting", "duct hose", "ducting hose", "gaine de ventilation", "gaines de ventilation", "gaine souple", "gaines souples"],
  }),
  type("layflat", ["Layflat", "Tuyau plat", "خرطوم مسطح", "扁平水带"], { terms: ["layflat", "lay flat", "tuyau plat", "tuyaux plats"], sure: ["layflat hose", "lay flat hose", "tuyau plat"] }),
  type("silicone", ["Silicone", "Silicone", "سيليكون", "硅胶软管"], { terms: ["silicone"], sure: ["silicone tube", "silicone tubing", "tuyau silicone", "tube silicone"] }),
  type("ptfe", ["PTFE (Teflon)", "PTFE (Téflon)", "PTFE (تفلون)", "PTFE（特氟龙）软管"], { terms: ["ptfe", "teflon"], sure: ["ptfe tube", "ptfe tubing", "tuyau ptfe", "tube ptfe"] }),
  type("metal", ["Flexible metal", "Flexibles métalliques", "معدنية مرنة", "金属软管"], {
    terms: ["metal", "stainless", "inox", "metallique", "bellows"],
    sure: ["flexible metal hose", "corrugated metal hose", "flexible inox", "flexibles inox", "flexible metallique", "flexibles metalliques"],
    except: [...["stainless steel", "stainless", "ss"].flatMap((steel) => followed(steel, "braid", "braided", "wire", "clamp", "connector", "fitting")), "tresse inox", "metal connector"],
  }),
  type("composite", ["Composite (chemical, oil transfer)", "Composite (dépotage chimique, pétrolier)", "مركّبة (نقل الكيماويات والزيوت)", "复合软管（化学品、输油）"], {
    terms: ["composite", "chemical", "transfer", "chimique"], sure: ["flexible de depotage", "flexibles de depotage"],
  }),
];

const FITTINGS: FilterNode[] = [
  type("flanges", ["Flanges", "Brides", "فلنجات", "法兰"], { terms: ["flange", "bride"], except: ["flange adaptor", "flange adapter", "adaptateur a bride", "adaptateurs a bride", "adaptateurs a brides"] }),
  type("butt-weld", ["Butt-weld", "À souder bout à bout", "لحام تناكبي", "对焊管件"], { terms: ["butt weld", "butt welded", "butt welding", "buttweld", "a souder"] }),
  type("grooved", ["Grooved", "Rainurés", "محززة", "沟槽管件"], { terms: ["grooved", "victaulic", "rainure"], sure: ["grooved coupling", "grooved fitting"] }),
  type("threaded", ["Threaded & malleable iron", "Filetés et fonte malléable", "ملولبة ومن الحديد الطروق", "螺纹与玛钢管件"], { terms: ["malleable", "threaded", "npt", "bsp", "screwed", "filete"] }),
  type("forged", ["Forged, high pressure", "Forgés haute pression", "مطروقة للضغط العالي", "锻制高压管件"], { terms: ["forged", "socket weld", "3000lb", "6000lb", "3000 lb", "6000 lb", "3000#", "forge", "forges"] }),
  type("sanitary", ["Sanitary (hygienic)", "Alimentaires (clamp)", "صحية (للأغذية)", "卫生级管件"], { terms: ["sanitary", "hygienic", "dairy", "tri clamp", "triclamp"], sure: ["tri clamp", "triclamp", "sanitary fitting"] }),
  type("brass", ["Brass", "Laiton", "نحاس أصفر", "黄铜管件"], { terms: ["brass", "laiton"] }),
  type("compression", ["Compression & tube fittings", "À compression", "وصلات ضغط للأنابيب", "卡套管件"], {
    terms: ["compression", "double ferrule", "twin ferrule", "bicone", "a olive"],
    sure: ["compression fitting", "tube fitting", "double ferrule fitting", "raccord bicone", "raccords bicones", "raccord a olive", "raccords a olive"],
  }),
  type("push-in", ["Push-in", "Instantanés", "دفع سريع", "快插接头"], { terms: ["push in", "push to connect", "push fit", "one touch", "instantane"], sure: ["push in fitting", "one touch fitting", "raccord instantane", "raccords instantanes"] }),
  type("pvc", ["PVC", "PVC", "PVC", "PVC 管件"], { terms: ["pvc", "upvc", "pvc-u"], except: ["pvc coated", "pvc-c", ...fits("pvc", "upvc")] }),
  type("cpvc", ["CPVC", "PVC-C (CPVC)", "CPVC", "CPVC 管件"], { terms: ["cpvc", "pvc-c"] }),
  type("ppr", ["PP-R", "PP-R", "PP-R", "PP-R 管件"], { terms: ["ppr", "pp-r", "pprc"] }),
  type("hdpe", ["HDPE", "PEHD", "HDPE", "HDPE 管件"], { terms: ["hdpe", "pe", "pe100", "pehd", "polyethylene"] }, [
    type("electrofusion", ["Electrofusion", "Électrosoudables", "لحام انصهاري كهربائي", "电熔管件"], { sure: ["electrofusion", "electro fusion", "electrosoudable"], except: ["electrofusion machine", "electrofusion welding machine", "electrofusion welder"] }),
    type("butt-fusion", ["Butt fusion", "Bout à bout", "لحام انصهاري تناكبي", "热熔对接管件"], { terms: ["butt fusion", "heat fusion", "bout a bout"], sure: ["butt fusion fitting", "spigot fitting"], except: ["socket and spigot", "socket & spigot", "socket spigot", "bell and spigot"] }),
    type("compression", ["Compression", "À compression", "ضغط", "压紧式管件"], { terms: ["compression"], sure: ["pp compression fitting", "polypropylene compression fitting"] }),
  ]),
  type("pex", ["PEX & multilayer", "PER et multicouche", "PEX ومتعدد الطبقات", "PEX 与铝塑管件"], {
    terms: ["pex", "pe-x", "pe-rt", "multilayer", "multicouche", "a sertir"],
    sure: ["pex fitting", "raccord per", "raccords per", "raccord multicouche", "raccords multicouche", "raccords multicouches", "raccord a sertir", "raccords a sertir"],
    except: ["raccord a sertir cuivre", "raccords a sertir cuivre", "raccord a sertir inox", "raccords a sertir inox"],
  }),
  type("couplings", ["Couplings & adaptors", "Manchons et raccords rapides", "وصلات ربط ومحولات", "接头与转换件"], { terms: ["coupling", "manchon", "adaptor", "adapter", "adaptateur"] }, [
    type("camlock", ["Camlock", "Raccords à cames (camlock)", "كاملوك", "快速扳把接头（Camlock）"], { sure: ["camlock", "cam lock", "cam and groove", "cam groove", "raccord a cames", "raccords a cames", "kamlok"] }),
    type("hose", ["Hose & quick couplings", "Raccords rapides", "وصلات خراطيم سريعة", "软管与快速接头"], {
      sure: ["hose coupling", "hose connector", "quick coupling", "quick coupler", "quick connector", "quick release coupling", "chicago coupling", "claw coupling", "raccord rapide", "raccords rapides"],
      except: ["fire hose coupling", "fire hose connector"],
    }),
    type("storz", ["Storz & fire hose", "Storz et raccords pompiers", "شتورز وخراطيم الحريق", "Storz 与消防接口"], { sure: ["storz", "fire hose coupling", "fire hose connector", "raccord pompier", "raccords pompiers"], except: WITH_ENDS }),
    type("flange-adaptors", ["Flange adaptors", "Adaptateurs à bride", "محولات فلنجات", "法兰转换接头"], { sure: ["flange adaptor", "flange adapter", "dismantling joint", "adaptateur a bride", "adaptateurs a bride", "adaptateurs a brides"] }),
    type("repair-clamps", ["Repair clamps", "Colliers et manchons de réparation", "مشابك إصلاح التسرب", "管道抢修节"], {
      sure: ["repair clamp", "leak clamp", "leak repair", "repair coupling", "pipe repair", "collier de reparation", "colliers de reparation", "manchon de reparation", "manchons de reparation"],
    }),
  ]),
  type("clamps", ["Hose & pipe clamps", "Colliers de serrage", "مشابك الخراطيم والأنابيب", "软管卡箍与管夹"], {
    sure: ["hose clamp", "hose clip", "pipe clamp", "tube clamp", "worm drive clamp", "worm gear clamp", "t bolt clamp", "ear clamp", "collier de serrage", "colliers de serrage", "serflex"],
    except: ["pipe clamp repair"],
  }),
  type("supports", ["Hangers & supports", "Supports et suspentes", "حوامل ودعامات", "管道支吊架"], { terms: ["hanger", "strut", "pipe support", "pipe shoe"], sure: ["pipe hanger", "pipe support", "pipe shoe", "strut channel"] }),
];

/* ------------------------------------ Chips ------------------------------------ */

/** Every type but the hoses, which have their own pressures. */
const PIPE_TYPES = ["steel", "stainless", "alloy", "iron", "plastic", "composite", "concrete", "copper", "aluminum", "insulated"];

/** Plastic pipe is sold by its outside diameter. Sizes that are also a DN bore are found there. */
const outside = (n: string) =>
  value(n, `Ø ${n} mm`, [...spelled(n, "mm"), `od${n}`, `od ${n}`, ...(BORES.some(({ id }) => id === `dn${n}`) ? [] : [`dn${n}`, `dn ${n}`])]);
/** The material of the part itself, whatever pipe it is made to fit. */
const ofThePart = (values: FilterValue[]) => values.map((v) => ({ ...v, except: [...(v.except ?? []), ...ANY_PIPE] }));
const wide = (id: string, words: string[]) => value(id, `${id.replace("-", "/")} in`, words.flatMap((n) => [`${n} inch`, `${n}inch`, `${n}"`, `${n} in`]));

const SHAPES_OF_FITTINGS: [id: string, names: Names, terms: string[], except?: string[]][] = [
  ["elbow", ["Elbow", "Coude", "كوع", "弯头"], ["elbow", "coude", "pipe bend", "bend"]],
  ["elbow-90", ["90° elbow", "Coude 90°", "كوع 90°", "90° 弯头"], ["90 degree", "90 deg", "90deg", "90°", "coude 90"]],
  ["elbow-45", ["45° elbow", "Coude 45°", "كوع 45°", "45° 弯头"], ["45 degree", "45 deg", "45deg", "45°", "coude 45"]],
  ["tee", ["Tee", "Té", "وصلة T", "三通"], ["tee", "raccord en te", "raccords en te", "te egal", "te reduit"]],
  ["reducer", ["Reducer", "Réduction", "مخفض", "异径管"], ["reducer", "reducing", "reduction"]],
  ["coupling", ["Coupling, socket", "Manchon", "جلبة", "管箍"], ["coupling", "coupler", "socket", "manchon"], ["socket weld", "socket welded", "socket welding"]],
  ["adapter", ["Adapter", "Adaptateur", "محول", "转接头"], ["adapter", "adaptor", "adaptateur"]],
  ["union", ["Union", "Raccord union", "وصلة اتحاد", "活接"], ["union"]],
  ["cap", ["Cap", "Bouchon femelle", "غطاء", "管帽"], ["cap", "bouchon femelle"]],
  ["plug", ["Plug", "Bouchon", "سدادة", "管堵"], ["plug", "bouchon"], ["bouchon femelle"]],
  ["nipple", ["Nipple", "Mamelon", "نبل", "内接头"], ["nipple", "mamelon"]],
  ["bushing", ["Bushing", "Bague de réduction", "جلبة تخفيض", "补芯"], ["bushing"]],
  ["saddle", ["Saddle", "Collier de prise en charge", "سرج", "鞍座"], ["saddle", "prise en charge"]],
  ["cross", ["Cross", "Croix", "وصلة صليبية", "四通"], ["cross", "croix"]],
  ["wye", ["Wye (Y)", "Culotte (Y)", "وصلة Y", "Y 型三通"], ["wye", "y branch", "y tee", "lateral tee", "culotte"]],
  ["mechanical-tee", ["Mechanical tee", "Té mécanique", "وصلة T ميكانيكية", "机械三通"], ["mechanical tee", "te mecanique"]],
];

const certified = (name: string, ...terms: string[]) => value(name.toLowerCase(), name, terms);

export const PIPES: CategoryFilterTree = {
  id: "pipes",
  category: "Tubes & Pipes",
  types: [
    type("steel", ["Steel", "Acier", "الصلب", "钢管"], {
      base: true,
      terms: ["steel", "acier", "carbon", "ms", "alloy and stainless"],
      sure: [...ERW, ...LSAW, ...HSAW, "csaw", "gi", ...GALVANIZED],
      except: [...STAINLESS_PHRASES, ...NOT_HSAW, "steel cylinder pipe", ...followed("steel", ...REINFORCEMENTS), "carbon fiber", "carbon fibre", "fibre de carbone", ...fits("steel", "carbon steel", "acier")],
    }, [
      type("line-pipe", ["Line pipe (oil, gas, water)", "Tubes de conduite (pétrole, gaz, eau)", "أنابيب خطوط النفط والغاز والمياه", "管线管（油、气、水）"], {
        terms: ["water pipe", "gas pipe"],
        sure: ["line pipe", "linepipe", "api 5l", "gathering pipe", "tube de conduite", "tubes de conduite"],
      }),
      type("octg", ["Well casing & tubing (OCTG)", "Tubes de puits (OCTG)", "أنابيب الآبار (OCTG)", "油井管（OCTG）"], {
        sure: ["octg", "casing", "vam", "tenarishydril", "premium connection", "petroleum machinery tubing", "api 5ct"],
      }),
      type("hollow", ["Hollow sections", "Profils creux", "مقاطع مجوفة", "空心型钢"], {
        terms: ["structural and mechanical", "structural steel tube", "square tube", "rectangular tube", "square pipe", "rectangular pipe"],
        sure: [
          "hollow section", "hollow structural section", "hss", "shs", "rhs",
          "structural tube", "structural tubing", "structural tubular", "profil creux", "profils creux",
        ],
      }),
      type("mechanical", ["Mechanical & precision tube", "Tubes mécaniques et de précision", "أنابيب ميكانيكية ودقيقة", "机械与精密管"], {
        terms: ["mechanical", "precision", "automotive", "bearing", "mecanique"],
        sure: ["mechanical tube", "mechanical tubing", "dom", "drawn over mandrel"],
      }),
      type("boiler", ["Boiler & heat-exchanger tube", "Tubes de chaudière et d’échangeur", "أنابيب الغلايات والمبادلات", "锅炉与换热器管"], {
        terms: ["boiler", "heat exchanger", "pressure tube", "chaudiere", "echangeur"],
        sure: ["boiler tube"],
      }),
      type("standard", ["Standard, sprinkler & fence pipe", "Tubes courants, sprinkler et clôture", "أنابيب قياسية ومرشات وأسوار", "标准管、消防管与围栏管"], {
        terms: ["a53", "iso 65", "black"],
        sure: ["standard pipe", "standard and line pipe", "sprinkler pipe", "fence tube", "fence framework"],
      }),
      type("conduit", ["Electrical conduit", "Conduits électriques", "مواسير كهربائية", "电线导管"], {
        terms: ["conduit"],
        sure: ["emt", "imc", "rigid conduit", "pvc coated conduit"],
      }),
      type("piles", ["Piling & scaffolding", "Pieux et échafaudage", "ركائز وسقالات", "桩管与脚手架"], {
        terms: ["a252", "scaffolding", "piling", "echafaudage"],
      }),
      type("concrete-pump", ["Concrete pump pipe", "Tubes de pompe à béton", "أنابيب مضخات الخرسانة", "混凝土泵管"], {
        sure: ["concrete", "concrete pump", "concrete pumping"].flatMap((use) => followed(use, "delivery pipe", "delivery line", "conveying pipe", "boom pipe", "placing boom pipe", "pipe", "pipeline", "tube", "elbow")).filter((words) => !["concrete pipe", "concrete pipeline", "concrete tube", "concrete elbow"].includes(words))
          .concat("boom pipe", "deck pipe", "line pump pipe", "tube pompe a beton", "tubes pompe a beton", "tuyau pompe a beton", "tuyaux pompe a beton", "tube de pompe a beton", "tubes de pompe a beton"),
      }),
    ]),
    type("stainless", ["Stainless steel", "Acier inoxydable", "الصلب المقاوم للصدأ", "不锈钢管"], {
      base: true,
      terms: STAINLESS_WORDS,
      except: [...["stainless steel", "stainless", "ss 304", "ss304", "ss"].flatMap((steel) => followed(steel, ...REINFORCEMENTS)), "tresse inox", ...fits("stainless steel", "inox")],
    }, [
      type("boiler", ["Heat-exchanger & boiler tube", "Tubes d’échangeur et de chaudière", "أنابيب المبادلات والغلايات", "换热器与锅炉管"], {
        terms: ["heat exchanger", "boiler", "echangeur", "chaudiere"],
      }),
      type("coiled", ["Coiled & capillary tube", "Tubes en couronne et capillaires", "أنابيب ملفوفة وشعرية", "盘管与毛细管"], { terms: ["coiled", "capillary"] }),
      type("precision", ["Precision tube", "Tubes de précision", "أنابيب دقيقة", "精密管"], { terms: ["precision"] }),
      type("conduit", ["Conduit", "Conduits", "مواسير كهربائية", "导管"], { terms: ["conduit"] }),
    ]),
    type("fittings", ["Fittings, flanges & couplings", "Raccords, brides et manchons", "وصلات وفلنجات", "管件、法兰与接头"], {
      terms: [
        "fitting", "flange", "coupling", "elbow", "tee", "reducer", "nipple", "pipe joining", "restrained joint", "grooved piping", "pipe connector", "pipe bend", "pipe cap", "end cap", "pipe plug", "pipe union",
        "reducing bushing", "hex bushing", "pipe bushing",
        "tapping saddle", "saddle clamp", "hanger", "strut", "raccord", "bride", "coude", "manchon", "mamelon", "te egal", "te reduit", "prise en charge",
      ],
      except: [...WITH_ENDS, "grease nipple", "grease fitting"],
    }, FITTINGS),
    type("plastic", ["Plastic", "Plastique", "البلاستيك", "塑料管"], {
      base: true,
      terms: [
        "plastic", "thermoplastic", "polymer", "pvc", "upvc", "pvc-u", "pvc-o", "cpvc", "pvc-c", "hdpe", "pe", "pe100", "pe80", "ldpe", "pp-r", "ppr", "pprc", "pp-rct", "pex", "pe-x", "pe-rt", "pert", "abs",
        "polypropylene", "polyethylene", "plastique", "pehd", "tube per", "tubes per", "tuyau per",
      ],
      except: [
        ...coats("pvc", "pe", "hdpe", "pp", "plastic", "polyethylene", "polypropylene"),
        ...["fiberglass", "fibreglass", "glass", "glass fiber", "glass fibre", "fiber", "fibre"].map((fiber) => `${fiber} reinforced plastic`),
        // A brass fitting that joins PEX pipe is no PEX pipe.
        ...followed("pex", "fitting", "crimp", "press", "elbow", "tee", "coupling", "adapter", "manifold", "tool", "expansion fitting"),
        ...fits("pvc", "upvc", "hdpe", "pe", "ppr", "pex", "plastic"),
      ],
    }, PLASTIC),
    type("iron", ["Ductile & cast iron", "Fonte ductile et grise", "حديد الدكتايل والزهر", "球墨铸铁与铸铁"], {
      base: true,
      terms: ["ductile iron", "cast iron", "gray iron", "grey iron", "malleable", "di fitting", "di pipe", "fonte"],
      except: fits("ductile iron", "cast iron", "di", "fonte"),
    }),
    type("alloy", ["Nickel & special alloys", "Nickel et alliages spéciaux", "النيكل والسبائك الخاصة", "镍与特种合金"], {
      base: true,
      terms: [...NICKEL_WORDS, "special alloy", "specialty alloy", "resistant alloy", "titanium", "titane"],
      except: ["nickel plated", "nickel plating"],
    }, [
      type("nickel", ["Nickel & superalloys", "Nickel et superalliages", "النيكل والسبائك الفائقة", "镍与高温合金"], { terms: NICKEL_WORDS, except: ["nickel plated", "nickel plating"] }),
      type("titanium", ["Titanium", "Titane", "التيتانيوم", "钛管"], { terms: ["titanium", "titane"] }),
    ]),
    type("valves", ["Valves & hydrants", "Vannes, robinets et poteaux incendie", "صمامات وحنفيات حريق", "阀门与消火栓"], { terms: ["valve", "vanne", "robinetterie", "robinet", "clapet", "soupape"] }, [
      ...VALVES,
      type("hydrants", ["Fire hydrants", "Poteaux et bouches d’incendie", "حنفيات الحريق", "消火栓"], { sure: ["hydrant", "poteau d'incendie", "poteaux d'incendie", "poteau incendie", "poteaux incendie", "bouche d'incendie", "bouches d'incendie"] }),
    ]),
    type("hoses", ["Hoses & flexible tubing", "Flexibles et tuyaux souples", "خراطيم وأنابيب مرنة", "软管"], {
      terms: ["hose", "hosepipe", "flexible hydraulique", "flexibles hydrauliques", "tuyau flexible", "tuyaux flexibles", "tuyau souple", "tuyaux souples", "tuyau d'arrosage", "tuyaux d'arrosage"],
      except: HOSE_PARTS,
    }, HOSES),
    type("composite", ["Fiberglass (GRP, GRE)", "Composite verre-résine (PRV, GRE)", "ألياف زجاجية (GRP، GRE)", "玻璃钢（GRP、GRE）"], {
      base: true,
      terms: ["grp", "gre", "frp", "frpm", "cc-grp", "flowtite", "hobas", "fiberglass", "fibreglass", "glass fiber pipe", "glass reinforced plastic", "glass fiber reinforced plastic", "fiber reinforced plastic", "prv"],
      except: ["prv valve", "prv station", ...["fiberglass", "fibreglass"].flatMap((glass) => followed(glass, "braided", "sleeve", "cloth", "reinforced silicone", "reinforced rubber", "reinforced hose", "reinforced pvc", "reinforced ptfe"))],
    }, [
      type("pressure", ["Pressure pipe", "Tubes pression", "أنابيب ضغط", "压力管"], { terms: ["pressure", "pression", "pn6", "pn10", "pn16", "pn20", "pn25"] }),
      type("pultruded", ["Pultruded tube & profile", "Tubes et profilés pultrudés", "أنابيب ومقاطع مسحوبة (بلترود)", "拉挤管与型材"], { terms: ["pultruded", "pultrusion", "pultrude", "square tube", "round tube", "profile"] }),
    ]),
    type("insulated", ["Pre-insulated (district heating)", "Pré-isolés (chauffage urbain)", "معزولة مسبقاً (تدفئة المناطق)", "预制保温管（集中供热）"], {
      sure: ["pre insulated", "preinsulated", "district heating", "heat distribution", "pre isole", "pre isoles", "preisole", "preisoles", "chauffage urbain", "reseau de chaleur"],
    }),
    type("copper", ["Copper & brass", "Cuivre et laiton", "النحاس والنحاس الأصفر", "铜管与黄铜管"], {
      base: true,
      terms: ["copper", "cuivre", "cupronickel", "cu-ni", "cuni", "brass tube", "brass pipe", "brass tubing", "tube laiton", "tubes laiton"],
      except: ["copper wire", ...fits("copper", "cuivre")],
    }),
    type("aluminum", ["Aluminum", "Aluminium", "الألومنيوم", "铝管"], { base: true, terms: ["aluminum", "aluminium", "alu"], except: ["aluminum handle", "aluminum plastic"] }),
    type("machinery", ["Pipe machines & tools", "Machines et outils pour tubes", "آلات ومعدات الأنابيب", "管材机械与工具"], {
      only: true,
      terms: [
        "machine", "extruder", "extrusion line", "production line", "tube mill line", "pipe mill line", "pipe cutter", "tube cutter", "pipe bender", "tube bender", "pipe threader", "hose crimper", "hydraulic crimper", "production crimper", "service crimper", "crimping tool", "pressing tool", "pipe wrench", "corrugator", "extrusion welder", "socket welder", "lasertube",
        "cintreuse", "coupe tube", "coupe tubes", "sertisseuse", "poste a souder",
      ],
      except: [...["washing", "coffee", "vending", "ice", "milking", "sewing"].map((kind) => `${kind} machine`), "for machine", "machine tool", "machine lave linge", "machine a laver"],
    }, [
      type("extrusion", ["Extrusion lines", "Lignes d’extrusion", "خطوط البثق", "挤出生产线"], { terms: ["extrusion", "extruder", "production line", "corrugator"], except: ["extrusion welder", "extrusion welding"] }),
      type("welding", ["Pipe welding & fusion", "Soudage de tubes", "لحام الأنابيب", "管道焊接与热熔"], { terms: ["welding", "welder", "fusion", "electrofusion", "poste a souder"] }),
      type("bending", ["Bending", "Cintrage", "ثني", "弯管机"], { terms: ["bending", "bender", "cintreuse"] }),
      type("cutting", ["Cutting, threading & grooving", "Coupe, filetage et rainurage", "قطع وتسنين وتحزيز", "切管、套丝与滚槽"], { terms: ["cutting", "cutter", "threading", "threader", "grooving", "beveling", "bevelling", "coupe tube", "coupe tubes", "lasertube"] }),
      type("crimping", ["Crimping & pressing", "Sertissage", "كبس وتجعيد", "扣压与压接"], { terms: ["crimping", "crimper", "pressing", "press", "sertisseuse"] }),
    ]),
    type("concrete", ["Concrete", "Béton", "الخرسانة", "混凝土管"], {
      base: true,
      terms: ["concrete", "steel cylinder pipe", "beton", "rcp", "hume pipe"],
      except: [...followed("concrete", "pump", "pumping", "delivery", "conveying", "placing", "boom", "weight", "coated", "coating", "hose"), "pompe a beton"],
    }),
  ],
  attributes: [
    {
      id: "making",
      values: [
        value("seamless", ["Seamless", "Sans soudure", "غير ملحوم", "无缝"], ["seamless", "sans soudure"]),
        value("welded", ["Welded", "Soudé", "ملحوم", "焊接"], ["welded", "soude", "soudee", ...ERW, ...LSAW, ...HSAW, "csaw"], NOT_HSAW),
      ],
    },
    {
      id: "weld",
      values: [
        value("erw", "ERW / HFW", ERW),
        value("lsaw", "LSAW", LSAW),
        value("hsaw", ["Spiral (HSAW)", "Spiralé (HSAW)", "حلزوني (HSAW)", "螺旋（HSAW）"], HSAW, NOT_HSAW),
      ],
    },
    {
      id: "material",
      under: ["valves", "fittings", "hoses"],
      values: ofThePart([
        ...materials("stainless", "carbon-steel", "cast-steel", "forged-steel", "brass", "bronze", "copper", "ductile-iron", "cast-iron"),
        value("malleable-iron", ["Malleable iron material", "En fonte malléable", "من الحديد الطروق", "玛钢材质"], ["malleable", "fonte malleable"]),
        ...materials("aluminum", "zinc", "pvc", "cpvc", "ppr", "pe"),
        value("pex", ["PEX material", "En PER (PEX)", "من PEX", "PEX 材质"], ["pex", "pe-x"], followed("pex", "fitting", "crimp", "press", "elbow", "tee", "coupling", "adapter", "manifold")),
        ...materials("pp", "plastic", "nylon", "pu", "rubber", "silicone", "epdm", "nbr", "fkm", "ptfe", "polyester"),
      ]),
    },
    { id: "fitting", under: ["fittings"], values: SHAPES_OF_FITTINGS.map(([id, names, terms, except]) => value(id, names, terms, except)) },
    {
      id: "connection",
      values: [
        ...CONNECTIONS.filter(({ id }) => id !== "union"),
        value("plain", ["Plain ends", "Extrémités lisses", "أطراف مستوية", "平端"], ["plain end", "extremites lisses"]),
        value("beveled", ["Beveled ends", "Extrémités chanfreinées", "أطراف مشطوفة", "坡口"], ["beveled end", "bevelled end", "bevel end", "beveled", "bevelled", "chanfreine", "chanfreines"]),
        value("socket", ["Socket & spigot", "À emboîtement", "مقبس وذيل", "承插接口"], ["socket and spigot", "spigot", "bell and spigot", "push on joint", "tyton", "a emboitement"]),
      ],
    },
    { id: "flange-type", under: ["fittings/flanges"], values: FLANGE_TYPES },
    { id: "ball-mounting", under: ["valves/ball"], values: BALL_MOUNTINGS },
    { id: "seat", under: ["valves"], values: SEATS },
    { id: "operation", under: ["valves"], values: OPERATIONS },
    { id: "ways", under: ["valves"], values: WAYS },
    {
      id: "valve-body",
      under: ["valves"],
      values: [
        value("full-port", ["Full port", "Passage intégral", "فتحة كاملة", "全通径"], ["full port", "full bore", "passage integral"]),
        value("rising-stem", ["Rising stem", "Tige montante", "ساق صاعدة", "明杆"], ["rising stem", "os&y", "tige montante"], ["non rising stem"]),
        value("non-rising-stem", ["Non-rising stem", "Tige non montante", "ساق غير صاعدة", "暗杆"], ["non rising stem", "nrs", "tige non montante"]),
        value("offset", ["Double or triple offset", "Double ou triple excentration", "إزاحة مزدوجة أو ثلاثية", "双偏心或三偏心"], ["double offset", "triple offset", "double eccentric", "triple eccentric", "high performance", "double excentration", "triple excentration"]),
        value("true-union", ["True union", "Double union", "وصلة اتحاد مزدوجة", "双由令"], ["true union", "double union", "single union"]),
      ],
    },
    { id: "voltage", under: ["valves"], values: [volts("12", "12"), volts("24", "24"), volts("110–120", "110", "115", "120"), volts("220–240", "220", "230", "240")] },
    {
      id: "steel-standard",
      under: ["steel"],
      values: [
        value("api-5l", "API 5L", ["api 5l"]),
        value("api-5ct", "API 5CT", ["api 5ct"]),
        value("api-2b", "API 2B", ["api 2b"]),
        standard("ASTM", "A53"), standard("ASTM", "A106"), standard("ASTM", "A252"), standard("ASTM", "A500"),
        value("en-10217", "EN 10217", ["en 10217"]),
        value("en-10219", "EN 10219", ["en 10219"]),
        value("en-10305", "EN 10305 (DIN 2391)", ["en 10305", "din 2391"]),
        value("iso-65", "ISO 65 (BS 1387)", ["iso 65", "bs 1387"]),
      ],
    },
    { id: "line-pipe-grade", under: ["steel/line-pipe"], values: ["X42", "X46", "X52", "X56", "X60", "X65", "X70", "X80"].map((name) => grade(name)) },
    { id: "octg-grade", under: ["steel/octg"], values: ["J55", "K55", "N80", "L80", "P110"].map((name) => grade(name)) },
    { id: "stainless-series", under: ["stainless"], values: STAINLESS_SERIES },
    { id: "stainless-grade", under: ["stainless"], values: STAINLESS_GRADES },
    { id: "stainless-standard", under: ["stainless"], values: ["A213", "A249", "A269", "A270", "A312", "A554", "A789", "A790"].map((n) => standard("ASTM", n)) },
    { id: "nickel-grade", under: ["alloy"], values: NICKEL },
    { id: "titanium-grade", under: ["alloy/titanium"], values: TITANIUM },
    { id: "copper-grade", under: ["copper"], values: COPPER },
    { id: "aluminum-series", under: ["aluminum"], values: ALUMINUM_SERIES },
    { id: "aluminum-grade", under: ["aluminum"], values: ALUMINUM_GRADES },
    { id: "temper", under: ["aluminum"], values: TEMPERS },
    { id: "casting-grade", under: ["valves"], values: CASTING_GRADES },
    { id: "iron-class", under: ["iron"], values: ["K9", "C25", "C30", "C40"].map((n) => value(n.toLowerCase(), [`Class ${n}`, `Classe ${n}`, `فئة ${n}`, `${n} 级`], [n])) },
    {
      id: "finish",
      values: [
        value("galvanized", ["Galvanized finish", "Finition galvanisée", "تشطيب مجلفن", "镀锌表面"], [...GALVANIZED, "gi"]),
        value("pipeline-coating", ["3LPE / FBE coating", "Revêtement 3LPE / FBE", "طلاء 3LPE / FBE", "3LPE / FBE 涂层"], ["3lpe", "3pe", "3pp", "fbe", "coated line pipe", "anti corrosion coated", "pipe coating"]),
        value("epoxy", ["Epoxy coating", "Revêtement époxy", "طلاء إيبوكسي", "环氧涂层"], ["epoxy coated", "epoxy coating", "revetement epoxy"]),
        value("pvc-coated", ["PVC coating", "Revêtement PVC", "طلاء PVC", "PVC 涂层"], ["pvc coated"]),
        value("lined", ["Lined inside", "Revêtement intérieur", "مبطن من الداخل", "内衬"], ["lined", "lining", "revetement interieur"], ["lined pipe clamp", "lined clamp"]),
        value("black", ["Black finish", "Finition noire", "تشطيب أسود", "黑管"], ["black"]),
        ...finishes("clear"),
      ],
    },
    {
      id: "shape",
      values: [
        value("round", ["Round shape", "Forme ronde", "شكل دائري", "圆形"], ["round", "circular", "rond"]),
        value("square", ["Square shape", "Forme carrée", "شكل مربع", "方形"], ["square", "shs", "carre"]),
        value("rectangular", ["Rectangular shape", "Forme rectangulaire", "شكل مستطيل", "矩形"], ["rectangular", "rhs", "rectangulaire"]),
      ],
    },
    {
      id: "drawing",
      values: [value("cold-drawn", ["Cold-drawn", "Étiré à froid", "مسحوب على البارد", "冷拔"], ["cold drawn", "dom", "drawn over mandrel", "etire a froid", "etires a froid"])],
    },
    {
      id: "use",
      values: [
        value("oil-gas", ["Oil & gas", "Pétrole et gaz", "النفط والغاز", "石油天然气"], ["oil", "gas", "fuel", "octg", "casing", "petroleum", "api 5l", "api 5ct", "petrole", "gaz", "carburant"], ["oil resistant", "oil resistance", "oil proof", "well casing", "borehole casing", "pvc casing"]),
        value("water", ["Water supply", "Adduction d’eau", "إمداد المياه", "供水"], ["water", "potable", "municipal", "eau", "adduction"], ["waste water", "storm water", "rain water", "hot water", "water proof", "eaux usees", "eau chaude", "eau usee"]),
        value("drainage", ["Drainage & sewer", "Évacuation et assainissement", "الصرف والمجاري", "排水与排污"], ["sewer", "sewage", "drainage", "drain", "stormwater", "storm water", "rain water", "waste water", "wastewater", "dwv", "soil pipe", "septic", "culvert", "evacuation", "assainissement", "eaux usees"]),
        value("fire", ["Fire protection", "Protection incendie", "الحماية من الحريق", "消防"], ["fire", "sprinkler", "incendie"], ["fire resistant", "fire retardant"]),
        value("hvac", ["HVAC & heating", "Chauffage et climatisation", "التكييف والتدفئة", "暖通"], ["hvac", "district heating", "heat distribution", "floor heating", "underfloor", "radiant", "hot water", "refrigeration", "air conditioning", "air conditioner", "chauffage", "climatisation", "eau chaude", "plancher chauffant"]),
        value("irrigation", ["Irrigation & garden", "Irrigation et arrosage", "الري والحدائق", "灌溉与园艺"], ["irrigation", "drip", "garden", "agriculture", "agricultural", "farm", "arrosage", "agricole", "goutte a goutte"]),
        value("compressed-air", ["Compressed air", "Air comprimé", "الهواء المضغوط", "压缩空气"], ["compressed air", "air compressor", "air hose", "air line", "pneumatic", "air comprime", "pneumatique"]),
        value("electrical", ["Electrical conduit", "Conduit électrique", "مواسير كهربائية", "电线导管"], ["conduit", "electrical", "icta", "irl"]),
        ...uses("chemical", "food", "mining"),
        value("underground", ["Underground", "Enterré", "تحت الأرض", "埋地"], ["underground", "buried", "direct burial", "enterre", "enterres"]),
        value("structural", ["Structural", "Structure", "إنشائي", "结构"], ["structural", "structure", "hss", "shs", "rhs"]),
        value("automotive", ["Automotive", "Automobile", "السيارات", "汽车"], ["automotive", "automobile"]),
      ],
    },
    {
      id: "feature",
      values: [
        value("high-pressure", ["High pressure", "Haute pression", "ضغط عالٍ", "高压"], ["high pressure", "haute pression"]),
        ...features("corrosion-resistant", "heat-resistant", "uv-resistant", "oil-resistant", "heavy-duty", "food-grade", "custom", "explosion-proof"),
        value("flexible", ["Flexible", "Souple", "مرن", "柔性"], ["flexible", "souple", "souples"], ["flexible coupling", "flexible hydraulique", "flexibles hydrauliques"]),
        value("corrugated", ["Corrugated", "Annelé", "مموج", "波纹"], ["corrugated", "annele", "anneles", "dwc"]),
        value("perforated", ["Perforated or slotted", "Perforé ou crépiné", "مثقب أو مشقوق", "打孔或割缝"], ["perforated", "slotted", "perfore", "perfores", "crepine"]),
        value("coils", ["In coils", "En couronne", "في لفائف", "盘卷"], ["coiled", "in coil", "in roll", "en couronne", "en couronnes", "couronne"]),
        value("oxygen-barrier", ["Oxygen barrier (EVOH)", "Barrière anti-oxygène (BAO)", "حاجز أكسجين (EVOH)", "阻氧（EVOH）"], ["oxygen barrier", "evoh", "bao", "barriere anti oxygene"]),
      ],
    },
    { id: "bore", values: BORES },
    { id: "hose-size", under: ["hoses", "fittings"], values: [wide("5-16", ["5/16"]), wide("5-8", ["5/8"])] },
    {
      id: "diameter",
      under: ["plastic", "fittings/pvc", "fittings/cpvc", "fittings/ppr", "fittings/hdpe", "fittings/pex"],
      values: apart(
        ["16", "20", "25", "32", "40", "50", "63", "75", "80", "90", "100", "110", "125", "140", "160", "180", "200", "225", "250", "280", "315", "355", "400", "450", "500", "560", "630", "710", "800", "900", "1000", "1200"].map(outside),
      ),
    },
    { id: "tube-size", under: ["hoses"], values: figures("Ø # mm", ["mm"], "4", "6", "8", "10", "12", "14", "16", "19", "25", "32", "38", "50", "75", "100") },
    { id: "pressure-class", under: [...PIPE_TYPES, "valves", "fittings"], values: PRESSURE_CLASSES },
    { id: "schedule", under: PIPE_TYPES, values: ["10", "20", "40", "80", "120", "160"].map((n) => value(n, `SCH ${n}`, [`sch${n}`, `sch ${n}`, `schedule ${n}`, `sch${n}s`, `sch ${n}s`])) },
    { id: "sdr", under: ["plastic", "fittings/hdpe"], values: ["7.4", "9", "11", "13.5", "13.6", "17", "21", "26"].map((n) => value(n, `SDR ${n}`, [`sdr${n}`, `sdr ${n}`])) },
    {
      id: "stiffness",
      under: ["plastic", "composite"],
      values: ["4", "8", "16", "5000", "10000"].map((n) => value(n, [`SN${n} stiffness`, `Rigidité SN${n}`, `صلابة حلقية SN${n}`, `环刚度 SN${n}`], [`sn${n}`, `sn ${n}`])),
    },
    {
      id: "standard",
      under: [...PIPE_TYPES.filter((path) => !["steel", "stainless", "alloy"].includes(path)), "fittings", "valves"],
      values: [
        ...norms("ISO", "4427", "1452", "15874", "15875", "21003", "2531"), ...norms("EN", "12201", "1401", "545", "598", "14525"), ...norms("DIN", "8077", "8078", "3017"),
        ...norms("ASTM", "D1785", "D2241", "D2466", "D2846", "D3034", "D3035", "F441", "F442", "F876", "F1960", "B88", "B280"), ...norms("AS/NZS", "1260", "1477", "4130"), ...norms("AWWA", "C151", "C606", "C900"),
      ],
    },
    { id: "valve-standard", under: ["valves", "fittings"], values: VALVE_STANDARDS },
    {
      id: "resin",
      under: ["composite"],
      values: [
        value("epoxy", ["Epoxy resin (GRE)", "Résine époxy (GRE)", "راتنج إيبوكسي (GRE)", "环氧树脂（GRE）"], ["epoxy", "gre"]),
        value("vinyl-ester", ["Vinyl ester resin", "Résine vinylester", "راتنج فينيل إستر", "乙烯基酯树脂"], ["vinyl ester", "vinylester"]),
        value("polyester", ["Polyester resin", "Résine polyester", "راتنج بوليستر", "聚酯树脂"], ["polyester"]),
      ],
    },
    {
      id: "concrete-type",
      under: ["concrete"],
      values: [
        value("reinforced", ["Reinforced (RCP)", "Béton armé", "خرسانة مسلحة", "钢筋混凝土"], ["reinforced", "rcp", "beton arme"]),
        value("prestressed", ["Prestressed", "Précontraint", "مسبقة الإجهاد", "预应力"], ["prestressed", "pccp", "precontraint"]),
        value("jacking", ["Jacking pipe", "Tube de fonçage", "أنابيب الدفع", "顶管"], ["jacking", "microtunneling", "foncage"]),
      ],
    },
    {
      id: "hydraulic-standard",
      under: ["hoses"],
      values: [
        ...coded("#", "1SN", "2SN", "1SC", "2SC", "4SH", "4SP"), ...norms("EN", "853", "854", "856", "857"),
        ...["R1", "R2", "R5", "R6", "R7", "R12", "R13", "R15"].map((n) => value(`sae-${n.toLowerCase()}`, `SAE 100 ${n}`, [n, `${n}at`, `100${n}`, `sae100${n}`])),
        value("sae-j30", "SAE J30", ["j30", "j30r9", "j30r7"]),
      ],
    },
    {
      id: "reinforcement",
      under: ["hoses"],
      values: [
        value("textile", ["Textile braid", "Tresse textile", "ضفيرة نسيجية", "织物编织层"], ["textile", "fabric", "fiber reinforced", "fibre reinforced", "polyester", "tresse textile", "cotton"]),
        value("steel-braid", ["Steel-wire braid", "Tresse acier", "ضفيرة سلك فولاذي", "钢丝编织层"], ["wire braid", "wire braided", "steel braid", "steel braided", "1sn", "2sn", "tresse acier", "tresse inox"]),
        value("steel-spiral", ["Steel-wire spiral", "Spirale acier", "سلك فولاذي حلزوني", "钢丝缠绕层"], ["wire spiral", "wire spiraled", "spiral wire", "steel spiral", "wire helix", "steel wire reinforced", "4sh", "4sp", "spirale acier"]),
      ],
    },
    {
      id: "working-pressure",
      under: ["hoses"],
      values: [...figures("# bar", ["bar"], "4", "6", "8", "10", "16", "20", "40", "100", "200", "300", "400"), ...figures("# PSI", ["psi"], "150", "300", "3000", "5000").map((v) => ({ ...v, id: `${v.id}psi` }))],
    },
    {
      id: "length",
      under: ["hoses"],
      values: [
        ...figures(["# m long", "Longueur # m", "طول # م", "长 # 米"], ["m", "meter", "metre"], "10", "15", "20", "25", "30", "50", "100"),
        ...figures(["# ft long", "Longueur # pieds", "طول # قدم", "长 # 英尺"], ["ft", "feet", "foot"], "25", "50", "75", "100").map((v) => ({ ...v, id: `${v.id}ft` })),
      ],
    },
    { id: "an-size", under: ["hoses", "fittings"], values: ["4", "6", "8", "10"].map((n) => value(`an${n}`, `AN${n}`, [`an${n}`, `an ${n}`, `${n}an`])) },
    { id: "camlock-type", under: ["fittings/couplings/camlock"], values: ["A", "B", "C", "D", "E", "F", "DC", "DP"].map((n) => value(n.toLowerCase(), [`Type ${n}`, `Type ${n}`, `نوع ${n}`, `${n} 型`], [`type ${n}`])) },
    {
      id: "clamp-type",
      under: ["fittings/clamps"],
      values: [
        value("worm-drive", ["Worm drive", "À vis sans fin", "ببرغي دودي", "蜗杆式"], ["worm drive", "worm gear", "vis sans fin", "serflex"]),
        value("t-bolt", ["T-bolt", "À tourillon", "بمسمار T", "T 型螺栓"], ["t bolt", "tourillon"]),
        value("ear", ["Ear clamp", "À oreilles (Clic)", "بأذن", "耳式"], ["ear", "single ear", "double ear"]),
        value("spring", ["Spring clamp", "À ressort", "نابضي", "弹簧式"], ["spring", "a ressort"]),
        value("double-wire", ["Double wire", "Double fil", "سلك مزدوج", "双钢丝式"], ["double wire", "double fil"]),
        value("german", ["German type", "Type allemand", "طراز ألماني", "德式"], ["german type", "german style"]),
        value("american", ["American type", "Type américain", "طراز أمريكي", "美式"], ["american type", "american style"]),
        value("british", ["British type", "Type anglais", "طراز بريطاني", "英式"], ["british type", "british style"]),
      ],
    },
    { id: "clamp-grade", under: ["fittings/clamps"], values: coded("#", "W1", "W2", "W4", "W5") },
    {
      id: "certification",
      values: [
        certified("WRAS", "wras"), certified("NSF", "nsf", "nsf61", "nsf-pw"), certified("ACS", "acs"), certified("DVGW", "dvgw"), certified("WaterMark", "watermark"),
        certified("UPC", "upc", "cupc"), certified("UL", "ul", "culus"), certified("FM", "fm"),
        certified("CE", "ce certified", "ce approved", "ce certificate", "ce marked", "with ce", "marquage ce"),
      ],
    },
  ],
};
