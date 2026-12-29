import { dimensions, figures, followed, standard, type, value, type CategoryFilterTree, type FilterValue } from "./build";
import { colors, features, finishes, materials, shapes, REBAR_GRADES } from "./shared";

/* ------------------------------------ Types ------------------------------------ */

/** "Marble look", "wood effect": a pattern, not the material. */
const copyOf = (english: string, french?: string) => [
  ...followed(english, "look", "effect", "design", "pattern", "texture", "style", "vein", "like", "color", "finish"),
  `look like ${english}`, `imitation ${english}`, `faux ${english}`,
  ...(french ? [`effet ${french}`, `aspect ${french}`, `imitation ${french}`, `faux ${french}`] : []),
];

/** What is sold for a door or a window, not the door itself. */
const OPENING_PARTS = ["door", "window"].flatMap((opening) =>
  followed(opening, "handle", "lock", "hinge", "hardware", "knob", "closer", "stopper", "seal", "bolt", "track", "roller", "screen", "accessories", "fitting"),
);
/** The glass a door or window comes with, not glass sold alone. */
const GLAZED_OPENINGS = [
  "tempered glass", "toughened glass", "laminated glass", "insulated glass", "insulating glass", "low e glass", "double glass", "double glazing", "triple glazing", "reflective glass", "frosted glass", "tinted glass", "safety glass",
].flatMap((glass) => [
  ...followed(glass, "door", "window", "sliding", "folding", "bifold", "casement", "swing", "french", "aluminum", "aluminium", "upvc"), ...["door", "doors", "window", "windows", "with"].map((word) => `${word} ${glass}`),
]);
const COMPOSITE_REBAR = ["fiberglass rebar", "fiber rebar", "fibre rebar", "frp rebar", "gfrp rebar", "bfrp rebar", "basalt rebar"];
const PRECAST_TOOLS = ["precast", "precast concrete"].flatMap((goods) => followed(goods, "mold", "mould", "formwork", "magnet", "machine"));

const CEMENT_GOODS = [
  ...followed(
    "cement", "bag", "sack", "tile", "mixer", "plant", "silo", "board", "mortar", "plaster", "block", "brick", "paver", "pipe", "grout", "machine", "additive", "adhesive",
    "fiber", "fibre", "based", "retarder", "cooler", "putty", "coating", "paint", "truck", "panel", "sandwich", "pump", "sheet", "cladding", "concrete",
  ),
  ...copyOf("cement", "ciment"), "fiber cement", "fibre cement", "micro cement", "self leveling cement", "self levelling cement", "eps cement",
  ...followed("clinker", "brick", "tile", "paver", "cooler"),
  "carreau de ciment", "carreaux de ciment", "colle ciment", "mortier ciment", "fibre ciment", "fibres ciment", "plaque ciment", "plaques ciment",
];

const CEMENT = type("cement", ["Cement", "Ciment", "الأسمنت", "水泥"], {
  terms: ["cement", "clinker", "ciment", "cemento"],
  except: CEMENT_GOODS,
}, [
  type("portland", ["Portland cement (OPC)", "Ciment Portland (OPC)", "أسمنت بورتلاندي (OPC)", "普通硅酸盐水泥（OPC）"], {
    terms: ["portland"],
    sure: ["portland cement", "ordinary portland", "opc", "cem i", "ciment cpa", "cpa 55"],
    except: ["portland slag", "portland pozzolana", "portland pozzolan", "portland limestone", "portland composite", ...CEMENT_GOODS],
  }),
  type("blended", ["Blended cement (PPC, slag)", "Ciments composés (PPC, laitier)", "أسمنت مخلوط (PPC، خبث)", "复合水泥（PPC、矿渣）"], {
    terms: ["blended", "slag", "composite", "pozzolana", "pozzolan", "limestone", "compose", "laitier"],
    sure: ["ppc", "portland pozzolana", "portland slag", "slag cement", "blended cement", "composite cement", "limestone cement", "cpj", "cem ii", "cem iii", "cem iv", "cem v"],
    except: CEMENT_GOODS,
  }),
  type("white", ["White cement", "Ciment blanc", "أسمنت أبيض", "白水泥"], {
    terms: ["white", "blanc"],
    sure: ["white cement", "white portland", "white clinker", "ciment blanc", "cemento blanco"],
    except: CEMENT_GOODS,
  }),
  type("special", ["Special cement", "Ciments spéciaux", "أسمنت خاص", "特种水泥"], {
    terms: [
      "specialty", "special", "sulfate", "sulphate", "oil well", "nuclear", "low heat", "rapid hardening", "quick setting", "aluminate", "alumina", "refractory", "expansive",
      "ca50", "ca60", "ca70", "ca80", "prompt", "fondu", "alumineux", "refractaire",
    ],
    except: CEMENT_GOODS,
  }),
  type("clinker", ["Clinker", "Clinker", "كلنكر", "水泥熟料"], { terms: ["clinker"], except: CEMENT_GOODS }),
]);

const CONCRETE_GOODS = [
  ...followed(
    "concrete", "block", "brick", "paver", "paving", "admixture", "additive", "mixer", "mixing", "pump", "vibrator", "formwork", "form", "mold", "mould", "tile", "roof", "nail", "anchor",
    "drill", "saw", "sealer", "sealant", "fiber", "fibre", "mesh", "plant", "batching", "repair", "grinder", "cutter", "truck", "machine", "stamp", "board", "screw", "bonding",
    "hardener", "retarder", "accelerator", "primer", "paint", "coating", "waterproofing", "waterproof", "polishing", "polisher", "curing", "reinforcement", "reinforcing", "masonry",
    "hollow", "interlocking", "floor", "release", "spacer", "shuttering", "insert", "bucket", "leveling", "surface", "expansion", "wall panel", "saw blade", "column", "slab formwork",
  ),
  ...copyOf("concrete", "beton"), "aerated concrete", "for concrete", "cellular concrete", "stamped concrete", "recycled concrete", "crushed concrete", "concrete aggregate",
  ...["mortar", "plaster", "joint compound", "putty", "grout", "paint"].flatMap((goods) => [`ready mix ${goods}`, `ready mixed ${goods}`]),
  "bloc beton", "blocs beton", "bloc de beton", "blocs de beton", "bloc en beton", "blocs en beton", "pave beton", "paves beton", "pave en beton", "paves en beton", "bordure beton", "bordures beton",
  "adjuvant beton", "adjuvants beton", "pour beton", "pour le beton", "rond a beton", "ronds a beton", "fer a beton", "fers a beton", "acier a beton", "aciers a beton",
  "beton cellulaire", "pompe a beton", "pompes a beton", "centrale a beton", "centrales a beton", "malaxeur a beton", "vibreur beton", "moule a beton",
];

const CONCRETE = type("concrete", ["Concrete", "Béton", "الخرسانة", "混凝土"], {
  terms: ["concrete", "ready mix", "readymix", "ready mixed", "beton", "hormigon", "calcestruzzo"],
  except: [...CONCRETE_GOODS, ...PRECAST_TOOLS],
}, [
  type("ready-mix", ["Ready-mix concrete", "Béton prêt à l’emploi", "خرسانة جاهزة", "预拌混凝土"], {
    sure: ["ready mix", "readymix", "ready mixed", "beton pret"],
    except: CONCRETE_GOODS,
  }),
  type("precast", ["Precast concrete", "Béton préfabriqué", "خرسانة مسبقة الصب", "预制混凝土"], {
    terms: ["precast", "prefabricated", "prestressed", "prefabrique", "precontraint"],
    sure: [
      "precast", "pre cast", "hollow core slab", "hollowcore", "beam and block floor", "beam and block flooring", "beam & block floor", "beam & block flooring", "box culvert", "concrete culvert", "concrete pole", "concrete pipe", "beton prefabrique",
      "poutrelle hourdis", "poutrelles hourdis", "poutrelle precontrainte", "poutrelles precontraintes", "predalle", "premur",
    ],
    except: [...PRECAST_TOOLS, "hollowcore door", ...followed("precast concrete", "lifting", "accessories")],
  }),
]);

const SAND_GOODS = [
  ...followed(
    "sand", "blasting", "blasted", "blaster", "casting", "cast", "color", "colour", "beige", "making", "washing", "maker", "washer", "paper", "filter", "coated", "look", "texture", "bag", "dredger",
    "finish", "screen", "mold", "mould", "stone", "gold", "grey", "gray", "trap", "pump", "dryer",
  ),
  "cement sand", "filtre a sable", "verre sable", "effet sable",
];

const AGGREGATES = type("aggregates", ["Aggregates", "Granulats", "الركام", "骨料（砂石）"], {
  terms: ["aggregate", "crushed stone", "crushed rock", "gravel", "sand", "stone chip", "ballast", "granulat", "agregat", "gravier", "gravillon", "concasse", "pierre concassee", "sable", "arido"],
  except: [
    ...SAND_GOODS, ...followed("gravel", "grid", "stabilizer", "stabiliser", "paver"), ...followed("aggregate", "bin", "crusher", "screening", "washing"),
    "aggregate block", "exposed aggregate", "stone chip coated", "ballast mat", "led ballast", "stabilisateur gravier", "stabilisateur de gravier",
  ],
}, [
  type("gravel", ["Gravel & crushed stone", "Gravier et pierre concassée", "حصى وحجر مكسر", "砾石与碎石"], {
    terms: ["gravel", "crushed stone", "crushed rock", "crushed", "gravier", "gravillon", "concasse", "pierre concassee", "stone chip"],
    except: followed("gravel", "grid", "stabilizer", "stabiliser", "paver"),
  }),
  type("sand", ["Sand", "Sable", "رمل", "砂"], { terms: ["sand", "sable"], except: [...SAND_GOODS, "colored sand", "coloured sand"] }),
  type("ballast", ["Railway ballast", "Ballast ferroviaire", "حصى السكك الحديدية", "铁路道砟"], { terms: ["ballast"] }),
  type("expanded-clay", ["Expanded clay (LECA)", "Argile expansée", "طين ممدد (ليكا)", "陶粒"], {
    sure: ["expanded clay", "leca", "clay pebble", "clay ball", "ceramsite", "lightweight aggregate", "argile expansee", "bille d'argile", "billes d'argile"],
  }),
  type("perlite", ["Perlite & vermiculite", "Perlite et vermiculite", "بيرلايت وفيرميكولايت", "珍珠岩与蛭石"], {
    sure: ["perlite", "vermiculite"],
    except: [...followed("perlite", "board", "insulation", "brick"), "vermiculite board"],
  }),
  type("decorative", ["Decorative stones & pebbles", "Galets et pierres décoratives", "حصى وأحجار زخرفية", "装饰石子与卵石"], {
    sure: ["pebble", "colored sand", "coloured sand", "glass chip", "glass pebble", "terrazzo chip", "terrazzo aggregate", "river rock", "decorative gravel", "galet", "gravier decoratif", "pierre decorative"],
    except: ["clay pebble", "pebble mosaic", "pebble tile"],
  }),
]);

/** Roof and waterproofing goods made with asphalt. */
const ASPHALT_GOODS = ["asphalt", "bitumen", "bituminous"].flatMap((word) =>
  followed(word, "shingle", "roof", "roofing", "felt", "membrane", "waterproof", "waterproofing", "tape", "flashing", "sheet", "roll", "tile", "coating", "paint", "plant", "batch", "batching", "mixing plant", "mixing", "paver", "roller", "cutter", "machine", "distributor", "reinforcement"),
);

const ASPHALT = type("asphalt", ["Asphalt & bitumen", "Enrobé et bitume", "الأسفلت والبيتومين", "沥青"], {
  terms: ["asphalt", "bitumen", "tarmac", "enrobe", "bitume"],
  except: [...ASPHALT_GOODS, "asphalt mix plant", "membrane bitume", "feutre bitume"],
}, [
  type("mix", ["Asphalt mix", "Enrobés bitumineux", "خلطة أسفلتية", "沥青混合料"], {
    terms: ["mix", "concrete", "patch", "enrobe"],
    sure: ["asphalt mix", "hot mix asphalt", "cold mix asphalt", "asphalt concrete", "asphalt cold patch", "enrobe a chaud", "enrobe a froid"],
    except: ["asphalt mix plant", ...ASPHALT_GOODS],
  }),
  type("bitumen", ["Bitumen", "Bitume", "بيتومين", "石油沥青"], { terms: ["bitumen", "bitume"], except: [...ASPHALT_GOODS, "membrane bitume", "feutre bitume"] }),
]);

const MASONRY = type("masonry", ["Bricks, blocks & pavers", "Briques, blocs et pavés", "الطوب والبلوك وحجر الرصف", "砖、砌块与铺路砖"], {
  terms: ["masonry unit", "building block", "maconnerie"],
}, [
  type("blocks", ["Concrete & clay blocks", "Blocs et parpaings", "بلوك خرساني وطيني", "混凝土与粘土砌块"], {
    sure: [
      "concrete block", "cement block", "hollow block", "cinder block", "clay block", "breeze block", "breeze brick", "masonry block", "concrete hollow block", "concrete masonry unit", "retaining wall block",
      "interlocking concrete block", "bloc beton", "blocs beton", "bloc de beton", "blocs de beton", "bloc en beton", "blocs en beton", "bloc a bancher", "blocs a bancher", "parpaing", "agglo", "hourdis", "aggregate block",
      "glass block", "glass brick", "brique de verre", "briques de verre", "pave de verre", "paves de verre",
    ],
  }),
  type("aac", ["AAC blocks & panels", "Béton cellulaire", "خرسانة خلوية (AAC)", "加气混凝土砌块与板"], {
    sure: ["aac", "alc panel", "alc wall panel", "alc block", "autoclaved aerated", "aircrete", "aerated concrete", "cellular concrete", "beton cellulaire", "siporex", "ytong", "hebel"],
    except: [...followed("aac", "adhesive", "mortar"), ...followed("aac block", "adhesive", "joining", "jointing", "mortar", "glue"), "colle beton cellulaire", "colle pour beton cellulaire"],
  }),
  type("bricks", ["Bricks", "Briques", "طوب", "砖"], {
    sure: ["brick", "brique", "ladrillo"],
    except: [
      ...copyOf("brick", "brique"), "breeze brick", "lego brick", "3d brick", "glass brick", "brique de verre", "briques de verre",
      ...followed("brick", "making", "machine", "wall panel", "panel", "wallpaper", "sticker", "force", "tie", "mold", "mould", "trowel", "layer", "tape"),
    ],
  }, [
    type("refractory", ["Refractory bricks", "Briques réfractaires", "طوب حراري", "耐火砖"], {
      sure: ["fire brick", "firebrick", "refractory brick", "fireclay brick", "fire clay brick", "alumina brick", "insulating brick", "insulation brick", "insulating fire brick", "magnesia brick", "silica brick", "mullite brick", "brique refractaire", "briques refractaires"],
    }),
    type("facing", ["Facing bricks & brick slips", "Briques et plaquettes de parement", "طوب الواجهات", "饰面砖"], {
      sure: ["facing brick", "face brick", "brick slip", "brick veneer", "thin brick", "clinker brick", "brique de parement", "briques de parement", "plaquette de parement", "plaquettes de parement"],
    }),
  ]),
  type("pavers", ["Pavers & curbs", "Pavés et bordures", "حجر الرصف والبردورات", "铺路砖与路缘石"], {
    sure: [
      "paver", "paving stone", "paving block", "paving brick", "paving slab", "interlock paving", "interlocking brick", "interlocking block", "kerb", "kerbstone", "curbstone", "curb stone", "cobblestone", "cobble stone",
      "pave", "bordure de trottoir", "bordures de trottoir", "bordure beton", "bordures beton", "bordure de jardin", "adoquin",
    ],
    except: [...followed("paver", "pedestal", "machine", "making", "mold", "mould", "support", "sand", "base", "edging", "restraint"), "asphalt paver", "gravel paver", "grass paver", "slipform paver", "interlocking concrete block", "pave de verre", "paves de verre"],
  }),
]);

/** Fillers sold as "enduit" or "plaster" that have a type of their own. */
const FINISHING_PLASTERS = ["gypsum plaster", "plaster of paris", "enduit de lissage", "enduit de rebouchage", "enduit a joint", "enduits a joints", "enduit pour joint", "enduit joint", "enduit d'etancheite", "enduit etancheite"];

const MORTARS = type("mortars", ["Mortars, plasters & tile adhesives", "Mortiers, enduits et colles à carrelage", "المونة واللياسة ولواصق البلاط", "砂浆、抹灰与瓷砖胶"], {
  terms: ["mortar", "mortier", "mortero", "plaster", "grout", "render", "enduit", "putty", "screed"],
  except: [
    ...followed("plaster", "board", "ceiling", "tape", "machine", "mold", "mould", "molding", "sprayer", "mesh", "cornice", "corner", "bead"), "adhesive plaster", "3d render",
    ...followed("grout", "pump", "machine", "float", "cleaner", "pen"), ...followed("mortar", "mixer", "pump", "machine", "sprayer", "spray"), "vibrating screed", "laser screed",
    ...followed("putty", "knife", "machine", "sprayer"), "enduit d'etancheite",
  ],
}, [
  type("dry-mix", ["Dry-mix mortar & plaster", "Mortiers secs et enduits de façade", "مونة جاهزة ولياسة", "干混砂浆与抹灰"], {
    terms: ["plaster", "plastering", "masonry", "render", "enduit", "bricklaying"],
    sure: ["dry mix", "dry mixed mortar", "ready mix mortar", "ready mixed mortar", "ready mix plaster", "ready mixed plaster", "block joining", "masonry mortar", "cement plaster", "cement mortar", "thin bed mortar", "mortier de montage", "enduit de facade", "enduit facade", "enduit monocouche"],
    except: ["plaster board", "plaster ceiling", "dry mix machine", "dry mix mortar machine", "dry mix mortar plant", ...FINISHING_PLASTERS],
  }),
  type("tile-adhesive", ["Tile adhesives & grouts", "Colles et joints pour carrelage", "لواصق وترويبة البلاط", "瓷砖胶与填缝剂"], {
    terms: ["grout"],
    sure: [
      "tile adhesive", "tile glue", "tile grout", "tile mortar", "tile cement", "tiling adhesive", "thinset", "thin set", "epoxy grout", "colle carrelage", "colle a carrelage", "colle pour carrelage", "colles a carrelage",
      "joint carrelage", "joint de carrelage", "joint pour carrelage", "joints de carrelage", "mortier colle", "mortiers colles",
    ],
    except: ["non shrink grout", "cement grout", "cementitious grout", "structural grout", "anchor grout", "injection grout"],
  }),
  type("self-leveling", ["Self-leveling compounds & screeds", "Ragréages et chapes autolissantes", "مركبات التسوية الذاتية", "自流平与找平层"], {
    terms: ["screed"],
    sure: ["self leveling", "self levelling", "self level", "leveling compound", "levelling compound", "floor screed", "ragreage", "autolissant", "autolissante", "mortier autonivelant", "chape liquide"],
    except: [...["self leveling", "self levelling"].flatMap((word) => followed(word, "laser", "epoxy", "foot", "paint")), "epoxy self leveling", "epoxy self levelling", "vibrating screed", "laser screed"],
  }),
  type("putty", ["Wall putty & joint compounds", "Enduits de lissage et à joints", "معجون الجدران ومركبات الفواصل", "腻子与接缝膏"], {
    sure: [
      "wall putty", "putty powder", "wall care putty", "gypsum putty", "putty", "joint compound", "skim coat", "drywall compound", "drywall mud",
      "enduit de lissage", "enduit de rebouchage", "enduit a joint", "enduits a joints", "enduit pour joint", "enduit joint",
    ],
    except: [...followed("putty", "knife", "machine", "sprayer"), "epoxy putty"],
  }),
  type("gypsum-powder", ["Gypsum powder & plaster", "Plâtre en poudre", "مسحوق الجبس والجص", "石膏粉"], {
    sure: ["gypsum powder", "gypsum plaster", "plaster of paris", "alpha gypsum", "beta gypsum", "hemihydrate", "calcined gypsum", "platre en poudre", "platre a projeter", "platre de construction", "sac de platre", "sacs de platre"],
  }),
  type("repair", ["Repair & anchoring mortars", "Mortiers de réparation et de scellement", "مونة الترميم والتثبيت", "修补与灌浆料"], {
    terms: ["repair", "reparation", "scellement"],
    sure: ["repair mortar", "concrete repair", "non shrink grout", "cement grout", "cementitious grout", "structural grout", "anchor grout", "grouting mortar", "grouting material", "mortier de reparation", "mortier de scellement"],
  }),
]);

const CHEMICALS = type("chemicals", ["Construction chemicals", "Chimie du bâtiment", "كيماويات البناء", "建筑化学品"], {
  terms: ["construction chemical", "building chemical", "chimie du batiment", "sika", "mapei", "fosroc", "laticrete"],
}, [
  type("admixtures", ["Concrete & mortar admixtures", "Adjuvants pour béton et mortier", "إضافات الخرسانة والمونة", "混凝土与砂浆外加剂"], {
    sure: [
      "admixture", "superplasticizer", "superplasticiser", "super plasticizer", "superplastifiant", "polycarboxylate", "pce", "water reducer", "water reducing", "sodium gluconate", "concrete additive", "cement additive",
      "concrete accelerator", "concrete hardener", "accelerating agent", "fly ash", "silica fume", "microsilica", "metakaolin", "ggbs", "ggbfs", "foaming agent", "release agent", "curing compound", "waterproofing agent",
      "adjuvant", "plastifiant", "cendre volante", "cendres volantes", "fumee de silice", ...followed("concrete", "retarder"), ...followed("cement", "retarder"), "gypsum retarder",
    ],
  }),
  type("fibers", ["Fibers for concrete", "Fibres pour béton", "ألياف الخرسانة", "混凝土用纤维"], {
    sure: [
      "concrete fiber", "concrete fibre", "steel fiber", "steel fibre", "polypropylene fiber", "polypropylene fibre", "pp fiber", "pp fibre", "pva fiber", "basalt fiber", "basalt fibre", "macro fiber", "macro synthetic fiber",
      "fiber for concrete", "fibre pour beton", "fibres pour beton", "fibre metallique", "fibres metalliques", "chopped strand",
    ],
    except: ["chopped strand mat", ...COMPOSITE_REBAR],
  }),
  type("additives", ["Cellulose ethers & powder additives", "Éthers de cellulose et additifs en poudre", "إيثرات السليلوز والإضافات المسحوقة", "纤维素醚与干粉添加剂"], {
    sure: ["hpmc", "mhec", "hemc", "hydroxypropyl", "cellulose ether", "rdp", "redispersible", "vae powder", "starch ether", "ether de cellulose", "ethers de cellulose"],
  }),
  type("adhesives", ["Construction adhesives", "Colles et adhésifs de construction", "لواصق البناء", "建筑胶粘剂"], {
    terms: ["adhesive", "colle"],
    sure: [
      "construction adhesive", "building adhesive", "epoxy adhesive", "structural adhesive", "anchoring adhesive", "chemical anchor", "contact adhesive", "wood glue", "nail free", "liquid nail", "panel adhesive", "flooring adhesive",
      "wallpaper adhesive", "marble glue", "marble adhesive", "stone adhesive", "polyurethane adhesive", "pu adhesive",
      "colle de construction", "colle neoprene", "colle bois", "colle a bois", "colle parquet", "colle pu", "colle epoxy", "scellement chimique", "scellements chimiques",
    ],
    except: ["tile adhesive", "colle carrelage", "colle a carrelage", "colle pour carrelage"],
  }),
  type("sealants", ["Sealants & foams", "Mastics et mousses", "مواد السد والرغوات", "密封胶与发泡胶"], {
    sure: ["sealant", "pu foam", "polyurethane foam", "expanding foam", "spray foam", "caulk", "caulking", "mastic", "mousse expansive", "mousse pu", "mousse polyurethane"],
    except: ["mastic tape", "mastic asphalt", "spray foam machine", "spray foam insulation", ...["pu foam", "polyurethane foam"].flatMap((foam) => followed(foam, "panel", "board", "sandwich", "insulation", "core", "sheet", "block", "machine", "pipe"))],
  }),
  type("paints", ["Paints & coatings", "Peintures et revêtements", "الدهانات والطلاءات", "涂料"], {
    sure: [
      "paint", "peinture", "floor coating", "wall coating", "epoxy coating", "texture coating", "primer", "varnish", "vernis", "lasure", "microcement", "micro cement", "beton cire", "epoxy resin floor", "epoxy floor", "epoxy flooring", "self leveling epoxy",
      "epoxy self leveling", "intumescent coating", "fireproof coating", "fire retardant coating",
    ],
    except: followed("paint", "brush", "roller", "mixing", "sprayer", "machine", "tray", "booth", "bucket", "gun", "tool", "tape"),
  }),
]);

/** Roof sheets that are not metal. */
const RESIN_ROOFS = ["pvc", "upvc", "asa", "resin", "plastic", "frp", "grp", "fiberglass", "synthetic resin", "pvc corrugated", "asa pvc", "asa upvc"].flatMap((word) => followed(word, "roof", "roofing", "roof sheet", "roof tile", "roofing sheet", "roofing tile", "corrugated sheet", "corrugated roofing", "corrugated roof"));
const CLEAR_ROOFS = ["polycarbonate hollow sheet", "hollow polycarbonate sheet", "corrugated polycarbonate sheet", "polycarbonate corrugated sheet", "polycarbonate roofing sheet", "polycarbonate roof sheet", "transparent roofing sheet", "polycarbonate roofing", "polycarbonate roof", "polycarbonate sheet", "polycarbonate corrugated", "polycarbonate panel", "corrugated polycarbonate", "polycarbonate hollow", "hollow polycarbonate", "transparent roofing", "transparent roof"];
/** Panels with an insulating core, for a roof or a wall. */
const SANDWICH_FACES = [
  "sandwich wall/roof", "sandwich wall & roof", "sandwich wall and roof", "sandwich roof", "sandwich wall", "insulated wall/roof", "insulated roof", "insulated wall", "eps roof", "pir roof", "pu roof", "rock wool roof", "rockwool roof",
  "wall/roof panel", "wall & roof panel", "wall and roof panel", "roof & wall panel", "roof and wall panel", "roof/wall panel", "roof sandwich", "wall sandwich", "sandwich panel roof", "sandwich panel for roof",
];

const ROOFING = type("roofing", ["Roofing", "Toiture", "التسقيف", "屋面材料"], {
  terms: ["roofing", "roof", "toiture", "couverture", "tuile"],
  except: [
    ...SANDWICH_FACES, "roof insulation", "roof waterproofing", "roof waterproof", "waterproof roof coating", "for roof", "roof rack", "roof tent", "roof truss", "space frame roof", "roof hatch", "roofing machine", "roof bolt",
    "couverture anti feu", "couverture ignifuge", "roof coating",
  ],
}, [
  type("sheets", ["Metal roofing sheets", "Tôles de couverture", "صفائح التسقيف المعدنية", "金属屋面板"], {
    terms: ["sheet", "sheeting", "tole", "metal"],
    sure: [
      "metal roofing", "metal roof", "roofing sheet", "roof sheet", "sheeting system", "wall sheeting", "corrugated roofing", "corrugated roof", "corrugated sheet", "corrugated steel", "corrugated metal", "corrugated iron", "steel roofing",
      "aluminum roofing", "aluminium roofing", "zinc roofing", "standing seam", "trapezoidal sheet", "bac acier", "bacs acier", "tole ondulee", "toles ondulees", "tole nervuree", "toles nervurees", "tole de toiture", "toles de toiture",
    ],
    except: [...RESIN_ROOFS, ...CLEAR_ROOFS, "stone coated metal", "stone coated steel", "roof sheeting board", "corrugated steel pipe", "corrugated metal pipe"],
  }),
  type("tiles", ["Roof tiles", "Tuiles", "قرميد", "屋面瓦"], {
    sure: ["roof tile", "roofing tile", "tuile", "clay roof", "tile roof", "roof and floor tile"],
  }, [
    type("stone-coated", ["Stone-coated metal tiles", "Tuiles métalliques gravillonnées", "قرميد معدني مكسو بالحجر", "彩石金属瓦"], {
      sure: ["stone coated", "stone chip coated", "sand coated metal", "tuile metallique", "tuiles metalliques"],
    }),
  ]),
  type("shingles", ["Shingles", "Bardeaux", "شينجل", "沥青瓦"], { sure: ["shingle", "bardeau", "bardeaux"] }),
  type("resin", ["PVC & resin roofing sheets", "Plaques de toiture en PVC et résine", "ألواح تسقيف من PVC والراتنج", "PVC 与树脂瓦"], { sure: RESIN_ROOFS }),
  type("commercial", ["Commercial & flat roofing", "Toitures-terrasses", "الأسقف التجارية والمسطحة", "商用平屋面"], {
    sure: ["commercial roofing", "commercial roof", "flat roof", "single ply", "roofing membrane", "roof membrane", "toiture terrasse", "toitures terrasses", "toit terrasse", "toit plat"],
  }),
  type("underlayment", ["Underlayment & roof accessories", "Sous-toitures et accessoires de toiture", "الطبقات التحتية وملحقات الأسقف", "屋面衬垫与配件"], {
    terms: ["underlayment", "underlay", "accessories", "accessory", "flashing"],
    sure: [
      "roofing underlayment", "roof underlayment", "roof underlay", "roofing felt", "ridge cap", "ridge tile", "gutter", "downspout", "downpipe", "roof ventilator", "turbine ventilator", "roof vent",
      "sous toiture", "gouttiere", "faitiere", "descente eau pluviale",
    ],
    except: ["gutter machine", "gutter forming machine"],
  }),
  type("skylights", ["Skylights & polycarbonate sheets", "Fenêtres de toit et plaques polycarbonate", "نوافذ السقف وألواح البولي كربونات", "天窗与阳光板"], {
    sure: ["skylight", "roof window", "roof light", "twin wall polycarbonate", "fenetre de toit", "fenetres de toit", "velux", "lanterneau", "plaque polycarbonate", "plaques polycarbonate", ...CLEAR_ROOFS],
  }),
]);

const INSULATION = type("insulation", ["Insulation", "Isolation", "العزل", "保温隔热材料"], {
  terms: ["insulation", "insulating", "isolant", "isolation", "aislamiento"],
  except: [
    ...followed("insulation", "brick", "sandwich panel", "tape", "pin", "nail", "cap", "resistance"), ...followed("insulating", "brick", "fire brick", "fire", "glass"), "electrical insulation",
    "heat insulation", "thermal insulation window", "sound insulation door", "insulation door", "insulation window",
  ],
}, [
  type("rock-wool", ["Rock & mineral wool", "Laine de roche", "صوف صخري", "岩棉"], {
    sure: ["rock wool", "rockwool", "mineral wool", "stone wool", "basalt wool", "slag wool", "laine de roche", "laine minerale"],
    except: ["rock wool", "rockwool", "mineral wool"].flatMap((wool) => followed(wool, "sandwich", "core", "panel", "wall panel", "roof", "roof panel")),
  }),
  type("glass-wool", ["Glass wool", "Laine de verre", "صوف زجاجي", "玻璃棉"], {
    sure: ["glass wool", "glasswool", "fiberglass insulation", "fiberglass wool", "fiberglass batt", "fiberglass blanket", "fiber glass wool", "laine de verre"],
    except: followed("glass wool", "sandwich", "core", "roof"),
  }),
  type("eps", ["Expanded polystyrene (EPS)", "Polystyrène expansé (EPS)", "بوليسترين ممدد (EPS)", "聚苯板（EPS）"], {
    terms: ["eps", "polystyrene"],
    sure: ["eps board", "eps insulation", "eps foam", "eps block", "graphite eps", "expanded polystyrene", "polystyrene foam", "styrofoam", "polystyrene expanse"],
    except: [...followed("eps", "sandwich", "cement", "machine", "panel", "wall panel", "roof", "core", "cornice"), "expanded polystyrene sandwich", "extruded polystyrene", "eps foam sandwich", "eps foam concrete", "eps foam cement"],
  }),
  type("xps", ["Extruded polystyrene (XPS)", "Polystyrène extrudé (XPS)", "بوليسترين مبثوق (XPS)", "挤塑板（XPS）"], {
    sure: ["xps", "extruded polystyrene", "polystyrene extrude"],
    except: followed("xps", "sandwich", "core", "machine"),
  }),
  type("pu", ["PU, PIR & phenolic boards", "Panneaux isolants PU, PIR et phénoliques", "ألواح عزل PU وPIR والفينول", "聚氨酯、PIR 与酚醛保温板"], {
    terms: ["pir", "pu", "pur", "polyurethane", "phenolic"],
    sure: ["pir board", "pu board", "polyurethane board", "polyurethane foam board", "pu foam board", "pu foam insulation", "polyiso", "polyisocyanurate", "phenolic foam", "phenolic insulation", "panneau polyurethane", "spray foam insulation"],
    except: ["pu sandwich", "pir sandwich", "phenolic board"],
  }),
  type("rubber-foam", ["Rubber foam", "Mousse élastomère", "رغوة مطاطية", "橡塑保温"], {
    sure: ["rubber foam", "foam rubber", "nbr foam", "armaflex", "elastomeric foam", "elastomeric insulation", "rubber insulation", "rubber plastic insulation", "mousse elastomere"],
  }),
  type("foil", ["Reflective foil", "Isolants réflecteurs", "رقائق عاكسة", "反射隔热膜"], {
    terms: ["foil", "bubble", "reflective"],
    sure: ["bubble foil", "foil bubble", "foil insulation", "reflective insulation", "radiant barrier", "isolant mince", "isolants minces", "isolant reflecteur", "isolants reflecteurs"],
  }),
  type("ceramic-fiber", ["Ceramic fiber", "Fibre céramique", "ألياف سيراميكية", "陶瓷纤维"], {
    sure: ["ceramic fiber", "ceramic fibre", "ceramic blanket", "aluminum silicate", "aluminium silicate", "refractory blanket", "fibre ceramique", "fibres ceramiques"],
  }),
  type("acoustic", ["Acoustic panels & soundproofing", "Panneaux acoustiques et insonorisation", "الألواح الصوتية وعزل الصوت", "吸音与隔音材料"], {
    sure: [
      "acoustic panel", "acoustic wall panel", "acoustic slat", "acoustic foam", "acoustic board", "soundproofing", "sound proofing", "soundproof foam", "soundproof panel", "sound insulation", "sound absorbing", "sound absorption", "mass loaded vinyl",
      "panneau acoustique", "panneaux acoustiques", "mousse acoustique", "isolation phonique", "isolation acoustique",
    ],
    except: ["sound insulation door", "sound insulation window"],
  }),
]);

const PANELS = type("panels", ["Panels, boards & cladding", "Panneaux et bardages", "الألواح والتكسيات", "板材与墙面材料"], {
  terms: ["cladding", "wall panel", "panneau mural", "panneaux muraux", "bardage", "decorative panel"],
  except: ["aac wall panel", "alc wall panel", "precast wall panel", "wall panel machine", "curtain wall panel"],
}, [
  type("sandwich", ["Sandwich & insulated panels", "Panneaux sandwich isolants", "ألواح ساندويتش معزولة", "夹芯板"], {
    sure: [
      "sandwich panel", "sandwich wall", "sandwich roof", "insulated panel", "insulated wall panel", "insulated roof panel", "insulated metal panel", "insulated sandwich", "cold room panel", "cold storage panel", "clean room panel", "cleanroom panel",
      "eps panel", "pir panel", "pu panel", "tempcon", "sip panel", "structural insulated panel", "panneau sandwich", "panneaux sandwich", "panneau isotherme", "panneaux isothermes",
    ],
    except: followed("sandwich panel", "house", "container", "prefab", "building", "warehouse", "door", "machine"),
  }),
  type("acp", ["Aluminum composite panels (ACP)", "Panneaux composites aluminium (ACP)", "ألواح ألومنيوم مركبة (ACP)", "铝塑板（ACP）"], {
    sure: ["acp", "acm panel", "acm sheet", "aluminum composite", "aluminium composite", "alucobond", "dibond", "composite aluminium", "composites aluminium"],
  }),
  type("wall-panels", ["Wall panels & siding", "Panneaux muraux et bardages", "ألواح وتكسيات الجدران", "墙板与外墙挂板"], {
    terms: ["cladding", "wall panel", "panneau mural", "panneaux muraux", "bardage"],
    sure: [
      "siding", "wainscot", "fluted panel", "slat wall", "slat panel", "pvc panel", "pvc wall", "wpc wall", "wpc panel", "wpc cladding", "bamboo charcoal", "uv marble", "pvc marble", "uv board", "lambris", "tasseau", "tasseaux",
    ],
    except: ["insulated wall panel", "aac wall panel", "alc wall panel", "sandwich wall panel", "precast wall panel", "gypsum wall panel", "eps wall panel", "pvc panel ceiling", "siding machine", "stone cladding", "curtain wall panel"],
  }),
  type("faux-stone", ["Faux stone & stone veneer", "Panneaux en fausse pierre et parements", "حجر صناعي وقشرة حجرية", "仿石板与文化石"], {
    sure: ["faux stone", "pu stone", "culture stone", "cultured stone", "fake stone", "flexible stone", "soft stone", "stone veneer", "stone cladding", "faux brick", "fausse pierre", "parement pierre", "pierre de parement"],
  }),
  type("fiber-cement", ["Fiber cement, silicate & MgO boards", "Plaques fibres-ciment, silicate et MgO", "ألواح ألياف الأسمنت والسيليكات وMgO", "纤维水泥、硅酸钙与氧化镁板"], {
    sure: ["fiber cement", "fibre cement", "cement fiber", "cement fibre", "cement board", "calcium silicate", "mgo board", "mgo panel", "magnesium oxide board", "backer board", "fibrociment", "fibre ciment", "fibres ciment", "plaque ciment", "plaques ciment"],
    except: ["calcium silicate brick", "calcium silicate insulation", "calcium silicate ceiling", "xps tile backer board"],
  }),
  type("plywood", ["Plywood, MDF & OSB", "Contreplaqué, MDF et OSB", "خشب رقائقي وMDF وOSB", "胶合板、密度板与欧松板"], {
    sure: ["plywood", "mdf board", "mdf panel", "mdf sheet", "raw mdf", "plain mdf", "melamine mdf", "hdf board", "osb", "particle board", "chipboard", "film faced", "melamine board", "blockboard", "block board", "lvl", "contreplaque", "bakelise", "triply", "panneau de particules"],
    except: ["plywood box", "plywood machine", "plywood crate", "plywood pallet"],
  }),
  type("hpl", ["HPL & compact laminate", "Stratifié HPL et compact", "ألواح HPL ولامينيت مدمج", "HPL 与抗倍特板"], {
    sure: ["hpl", "compact laminate", "high pressure laminate", "phenolic board", "phenolic panel", "formica", "stratifie compact"],
    except: ["hpl raised floor", "hpl access floor"],
  }),
  type("honeycomb", ["Honeycomb panels", "Panneaux nid d’abeille", "ألواح خلية النحل", "蜂窝板"], {
    sure: ["honeycomb", "nid d'abeille", "nid d’abeille", "nids d'abeille"],
    except: ["honeycomb ceiling", "honeycomb blind"],
  }),
]);

const POWDERED_GYPSUM = ["gypsum powder", "gypsum plaster", "gypsum putty", "gypsum retarder", "alpha gypsum", "beta gypsum", "calcined gypsum", "platre en poudre", "platre a projeter", "platre de construction", "sac de platre", "sacs de platre"];
const CEILING_GOODS = followed("ceiling", "light", "lamp", "fan", "speaker", "mount", "mounted", "rose");
/** Goods that hold or fill the board, not the board itself. */
const DRYWALL_PARTS = ["drywall", "gypsum board", "plasterboard"].flatMap((board) =>
  followed(board, "screw", "nail", "anchor", "tape", "profile", "stud", "track", "sander", "corner", "joint", "compound", "tool", "grid", "accessories", "trim", "mud", "machine", "lifter", "hoist", "channel", "metal stud", "steel stud"),
);

const GYPSUM = type("gypsum", ["Gypsum boards & ceilings", "Plaques de plâtre et plafonds", "ألواح الجبس والأسقف المستعارة", "石膏板与吊顶"], {
  terms: ["gypsum", "ceiling", "drywall", "platre", "plafond"],
  except: [...POWDERED_GYPSUM, ...CEILING_GOODS, "plaster ceiling rose", ...followed("drywall", "screw", "nail", "anchor", "sander", "machine", "tool", "mud", "compound"), "gypsum block machine", "gypsum machine", "enduit platre"],
}, [
  type("plasterboard", ["Gypsum boards (drywall)", "Plaques de plâtre", "ألواح الجبس", "石膏板"], {
    sure: ["gypsum board", "gypsum panel", "gypsum wallboard", "gypsum wall panel", "plasterboard", "plaster board", "drywall", "wallboard", "sheetrock", "gyproc", "ba13", "placo", "placoplatre", "plaque de platre", "plaques de platre"],
    except: [...DRYWALL_PARTS, "rail placo", "montant placo", "vis placo"],
  }),
  type("ceiling", ["Ceiling tiles & systems", "Dalles et systèmes de plafond", "بلاطات وأنظمة الأسقف المستعارة", "天花板与吊顶系统"], {
    terms: ["ceiling", "plafond"],
    sure: ["faux plafond", "faux plafonds", "dalle de plafond", "dalles de plafond", "plafond suspendu", "plafond tendu"],
    except: [...CEILING_GOODS, ...followed("ceiling", "grid", "profile", "t grid", "t bar", "channel", "tee"), "ceiling suspension grid"],
  }),
  type("profiles", ["Drywall & ceiling profiles", "Profilés pour cloisons et plafonds", "مقاطع الجبس والأسقف", "轻钢龙骨"], {
    sure: [
      "drywall profile", "drywall stud", "drywall track", "drywall metal stud", "drywall steel stud", "drywall channel", "metal stud", "steel stud", "stud and track", "ceiling grid", "ceiling profile", "ceiling t grid", "ceiling t bar", "ceiling channel", "ceiling tee",
      "ceiling suspension grid", "t grid", "t bar", "furring channel", "main tee", "cross tee", "corner bead", "light steel keel", "fourrure", "rail placo", "montant placo", "ossature metallique placo",
    ],
  }),
]);

const WATERPROOFING = type("waterproofing", ["Waterproofing", "Étanchéité", "العزل المائي", "防水材料"], {
  terms: ["waterproofing", "water proofing", "waterproof membrane", "damp proof", "etancheite", "impermeabilizacion"],
  except: ["joint d'etancheite", "joints d'etancheite"],
}, [
  type("membranes", ["Waterproofing membranes", "Membranes d’étanchéité", "أغشية العزل المائي", "防水卷材"], {
    terms: ["membrane"],
    sure: ["waterproofing membrane", "waterproof membrane", "waterproofing sheet", "waterproof roll", "membrane d'etancheite", "membranes d'etancheite", "membrane etancheite"],
    except: ["liquid membrane", "liquid waterproofing membrane", "liquid waterproof membrane"],
  }, [
    type("bitumen", ["Bitumen membranes (SBS, APP)", "Membranes bitumineuses (SBS, APP)", "أغشية بيتومينية (SBS وAPP)", "沥青防水卷材（SBS、APP）"], {
      sure: [
        "sbs", "app membrane", "app modified", "app bitumen", "app waterproof", "app waterproofing", "torch on", "torch down", "torch applied", "membrane bitumineuse", "membranes bitumineuses", "membrane bitume",
        ...["asphalt", "bitumen", "bituminous"].flatMap((word) => followed(word, "membrane", "waterproof", "waterproofing")),
      ],
    }),
    type("synthetic", ["TPO, PVC & EPDM membranes", "Membranes TPO, PVC et EPDM", "أغشية TPO وPVC وEPDM", "TPO、PVC 与 EPDM 防水卷材"], {
      sure: ["tpo", "epdm roofing", "epdm roof", "epdm rubber roof", "polyethylene polypropylene waterproof", "pp pe waterproof", "pe pp waterproof"],
      both: [["pvc", "epdm", "hdpe", "tpe"], ["membrane", "waterproofing", "waterproof sheet", "waterproof roll"]],
    }),
  ]),
  type("coatings", ["Liquid waterproofing", "Étanchéité liquide", "عزل مائي سائل", "防水涂料"], {
    sure: [
      "waterproof coating", "waterproofing coating", "waterproof paint", "waterproofing paint", "waterproofing slurry", "waterproof slurry", "liquid membrane", "liquid rubber", "liquid applied", "liquid waterproofing", "liquid waterproof", "polyurea",
      "polyurethane waterproof", "polyurethane waterproofing", "pu waterproof", "pu waterproofing", "acrylic waterproof", "acrylic waterproofing", "cementitious waterproof", "cementitious waterproofing", "crystalline waterproof", "crystalline waterproofing",
      "js waterproof", "k11 waterproof", "roof coating", "etancheite liquide", "resine d'etancheite", "peinture etanche", "enduit d'etancheite", "enduit etancheite",
    ],
  }),
  type("tapes", ["Waterstops & sealing tapes", "Waterstops et bandes d’étanchéité", "موانع المياه وأشرطة العزل", "止水带与防水胶带"], {
    sure: ["waterstop", "water stop", "flashing tape", "bitumen tape", "butyl tape", "waterproof tape", "waterproofing tape", "bande d'etancheite", "bandes d'etancheite", "bande butyle"],
  }),
]);

const GEOSYNTHETICS = type("geosynthetics", ["Geosynthetics", "Géosynthétiques", "المواد الجيوصناعية", "土工合成材料"], {
  terms: ["geosynthetic", "geosynthetique"],
}, [
  type("geotextiles", ["Geotextiles", "Géotextiles", "أقمشة جيوتكستايل", "土工布"], { sure: ["geotextile", "geo textile", "geofabric", "geotube", "geobag", "geo bag", "bidim"] }),
  type("geomembranes", ["Geomembranes & pond liners", "Géomembranes et bâches de bassin", "أغشية جيوممبرين وبطانات الأحواض", "土工膜与鱼塘膜"], {
    sure: ["geomembrane", "geo membrane", "pond liner", "hdpe liner", "dam liner", "landfill liner", "bache bassin", "bache de bassin", "bache pour bassin", "liner bassin"],
  }),
  type("geogrids", ["Geogrids", "Géogrilles", "شبكات جيوغريد", "土工格栅"], { sure: ["geogrid", "geo grid", "geogrille"] }),
  type("geocells", ["Geocells & gravel grids", "Géocellules et stabilisateurs de gravier", "خلايا جيوسيل وشبكات الحصى", "土工格室与碎石格"], {
    sure: ["geocell", "geo cell", "gravel grid", "gravel stabilizer", "gravel stabiliser", "gravel paver", "grass grid", "grass paver", "geocellule", "stabilisateur de gravier", "stabilisateur gravier", "dalle gazon", "dalles gazon"],
  }),
  type("gabions", ["Gabions", "Gabions", "جابيون (سلال صخرية)", "石笼网"], { sure: ["gabion", "reno mattress", "cage a pierre", "cage a pierres", "defensive barrier"] }),
  type("drainage", ["Drainage mats & erosion control", "Drainage et lutte contre l’érosion", "حصائر الصرف ومكافحة التعرية", "排水板与防冲刷材料"], {
    sure: ["drainage board", "drainage mat", "drainage sheet", "drainage cell", "dimple board", "dimple membrane", "geocomposite", "geonet", "geomat", "erosion control", "coir mat", "silt fence", "natte drainante", "nappe drainante"],
  }),
]);

const BUILDINGS = type("buildings", ["Prefab & steel buildings", "Bâtiments préfabriqués et métalliques", "المباني الجاهزة والفولاذية", "预制与钢结构建筑"], {
  terms: ["prefab building", "prefabricated building", "modular building", "building system", "batiment prefabrique", "batiments prefabriques", "batiment modulaire", "batiments modulaires"],
}, [
  type("steel", ["Steel structure buildings", "Bâtiments à structure métallique", "مبانٍ بهياكل فولاذية", "钢结构厂房"], {
    sure: [
      "pre engineered", "preengineered", "peb", "steel structure", "steel structural warehouse", "steel building", "metal building", "steel warehouse", "steel workshop", "steel frame", "space frame", "prefab warehouse", "prefabricated warehouse", "hangar",
      "structure metallique", "structures metalliques", "charpente metallique", "charpentes metalliques", "batiment metallique", "batiments metalliques", "hangar metallique",
    ],
    except: [
      ...followed("steel structure", "component", "member", "part", "paint", "fabrication", "house", "villa", "home", "beam", "bolt", "painting"), ...followed("steel frame", "house", "door", "scaffold", "scaffolding", "formwork", "window", "villa", "home"),
      "peb structural steel member", "hangar door",
    ],
  }),
  type("houses", ["Prefab houses", "Maisons préfabriquées", "منازل جاهزة", "预制房屋"], {
    sure: [
      "prefab house", "prefab home", "prefabricated house", "prefabricated home", "modular house", "modular home", "tiny house", "tiny home", "capsule house", "space capsule", "mobile home", "mobile house", "portable house", "granny flat", "a frame house", "k house", "log house", "log cabin",
      "light steel house", "light steel villa", "light gauge steel house", "steel structure house", "steel structure villa", "steel frame house", "steel frame villa", "prefab villa", "prefabricated villa", "sandwich panel house", "apple cabin",
      "maison prefabriquee", "maisons prefabriquees", "maison modulaire", "maisons modulaires", "maison ossature", "chalet en bois", "chalet bois",
    ],
  }),
  type("container", ["Container houses & site cabins", "Maisons conteneurs et bungalows de chantier", "منازل الحاويات وكبائن المواقع", "集装箱房"], {
    sure: [
      "container house", "container home", "container office", "container hotel", "container villa", "container shop", "container cafe", "container dormitory", "expandable container", "expandable house", "folding container", "foldable container", "flat pack container", "detachable container",
      "prefab container", "prefabricated container", "living container", "site cabin", "site office", "portable cabin", "portacabin", "porta cabin", "portable toilet", "mobile toilet", "sandwich panel container",
      "maison conteneur", "maisons conteneurs", "maison container", "bungalow de chantier", "bungalows de chantier", "base vie", "bases vie",
    ],
  }),
]);

const STRUCTURAL_STEEL = type("structural-steel", ["Rebar & structural steel", "Ronds à béton et acier de structure", "حديد التسليح والهياكل", "钢筋与结构钢"], {
  terms: ["structural steel"],
  except: ["structural steel building"],
}, [
  type("rebar", ["Rebar", "Ronds à béton", "حديد التسليح", "螺纹钢"], {
    sure: ["rebar", "reinforcing bar", "reinforcement bar", "reinforcing steel", "deformed bar", "deformed steel bar", "tmt", "rond a beton", "ronds a beton", "fer a beton", "fers a beton", "acier a beton", "aciers a beton", "hrb400", "hrb500", "ferraillage"],
    except: [...followed("rebar", "cutter", "bender", "tying", "tier", "cutting", "bending", "mesh", "machine", "threading"), ...COMPOSITE_REBAR],
  }),
  type("mesh", ["Reinforcing mesh", "Treillis soudés", "شبك التسليح", "钢筋网"], {
    sure: ["reinforcing mesh", "reinforcement mesh", "concrete mesh", "rebar mesh", "welded wire mesh", "welded mesh", "wire mesh", "brc mesh", "treillis soude", "treillis soudes", "treillis"],
    except: ["wire mesh fence", "wire mesh fencing", "wire mesh panel fence", "mesh fence", "welded mesh fence", "wire mesh machine"],
  }),
  type("composite-rebar", ["Fiberglass & basalt rebar", "Armatures composites (GFRP, basalte)", "حديد تسليح مركب (GFRP والبازلت)", "玻璃纤维与玄武岩筋"], {
    sure: [...COMPOSITE_REBAR, "gfrp bar", "armature composite", "armatures composites"],
  }),
  type("sections", ["Beams & sections", "Poutrelles et profilés", "عوارض ومقاطع", "型钢"], {
    sure: [
      "h beam", "i beam", "hea", "heb", "ipe", "ipn", "upn", "merchant bar", "structural shape", "steel section", "steel angle", "angle bar", "angle steel", "channel steel", "steel channel", "purlin", "steel beam", "steel structure beam", "universal beam", "universal column", "steel joist",
      "poutrelle", "corniere", "panne c", "panne z",
    ],
    except: ["wood i beam", "h20 beam", "ipe decking", "ipe wood", "bois ipe", "poutrelle hourdis", "poutrelles hourdis", "poutrelle precontrainte", "poutrelles precontraintes", "poutrelle beton", "poutrelles beton", "poutrelle en beton", "poutrelles en beton"],
  }),
  type("floor-deck", ["Steel floor decking", "Planchers collaborants", "صفائح الأرضيات المركبة", "楼承板"], {
    sure: ["floor deck", "metal deck", "steel deck", "metal decking", "steel decking", "decking sheet", "plancher collaborant", "planchers collaborants", "bac collaborant", "shear stud"],
    except: ["floor deck machine"],
  }),
  type("fabricated", ["Fabricated steel", "Acier façonné et assemblé", "فولاذ مصنّع", "钢结构加工件"], {
    terms: ["fabricated", "fabrication"],
    sure: ["fabricated structural steel", "structural steel fabrication", "structural steel member", "steel fabrication", "fabricated steel", "steel structure component", "steel structure member", "steel structure part", "steel structure fabrication", "roof truss"],
  }),
]);

const SHOWER_GLASS = ["shower door", "shower screen", "shower glass", "porte de douche", "portes de douche", "paroi de douche", "parois de douche"];
const NOT_DOORS = [
  ...SHOWER_GLASS, ...followed("door", "mat", "curtain", "bell"), ...followed("window", "film", "blind", "curtain", "ac", "display", "sill", "air conditioner", "box"), "roof window", "cabinet door", "wardrobe door", "refrigerator door", "furnace door",
  ...followed("porte", "serviette", "savon", "papier", "manteau", "bouteille", "charge", "outil", "document"), "fenetre de toit", "fenetres de toit",
];

const DOORS_WINDOWS = type("doors-windows", ["Doors, windows & glass", "Portes, fenêtres et vitrages", "الأبواب والنوافذ والزجاج", "门窗与玻璃"], {
  terms: ["door", "window", "porte", "fenetre", "menuiserie", "puerta", "ventana"],
  except: NOT_DOORS,
}, [
  type("exterior", ["Entry, patio & security doors", "Portes d’entrée, de terrasse et blindées", "أبواب المداخل والشرفات والأمان", "入户门、露台门与防盗门"], {
    sure: [
      "entry door", "entrance door", "front door", "main door", "exterior door", "external door", "security door", "steel door", "armored door", "armoured door", "bulletproof door", "pivot door",
      "patio door", "balcony door", "french door", "sliding glass door", "glass sliding door", "lift and slide door", "bifold door", "bi fold door", "upvc door",
      ...["aluminum", "aluminium"].flatMap((metal) => followed(metal, "door", "sliding door", "folding door", "glass door", "entry door", "alloy door", "alloy sliding door")),
      "porte d'entree", "portes d'entree", "porte d’entree", "porte entree", "porte blindee", "portes blindees", "porte exterieure", "portes exterieures",
      "porte fenetre", "portes fenetres", "porte alu", "portes alu", "porte aluminium", "portes aluminium",
    ],
    except: [
      ...OPENING_PARTS, "shower sliding door", "aluminum door frame", "aluminum door profile", "aluminium door frame", "aluminium door profile",
      ...["fire rated", "fire resistant", "fireproof", "fire proof", "fire"].map((fire) => `${fire} steel door`),
    ],
  }),
  type("interior", ["Interior doors", "Portes intérieures", "أبواب داخلية", "室内门"], {
    sure: [
      "interior door", "internal door", "bedroom door", "bathroom door", "room door", "hotel door", "wpc door", "pvc door", "mdf door", "wooden door", "wood door", "solid wood door", "barn door", "flush door", "hollow core door", "prehung door", "pre hung door",
      "porte interieure", "portes interieures", "bloc porte", "blocs portes", "porte en bois", "portes en bois", "porte bois",
    ],
    except: [...OPENING_PARTS, "cold room door", "clean room door", "shower room door", "wood door frame machine"],
  }),
  type("fire", ["Fire doors", "Portes coupe-feu", "أبواب مقاومة للحريق", "防火门"], {
    sure: ["fire door", "fire rated door", "fire resistant door", "fireproof door", "fire proof door", "fire exit door", "fire rated steel door", "porte coupe feu", "portes coupe feu"],
  }),
  type("garage", ["Garage doors", "Portes de garage", "أبواب الكراج", "车库门"], { sure: ["garage door", "porte de garage", "portes de garage", "porte garage"] }),
  type("industrial", ["Industrial & rolling doors", "Portes industrielles et rideaux métalliques", "الأبواب الصناعية واللفّافة", "工业门与卷帘门"], {
    sure: [
      "roller shutter", "rolling shutter", "rolling door", "roll up door", "high speed door", "rapid door", "industrial door", "sectional door", "fire shutter", "cold room door", "clean room door", "cleanroom door", "hangar door", "dock door",
      "rideau metallique", "rideaux metalliques", "porte sectionnelle", "portes sectionnelles", "porte industrielle", "portes industrielles", "porte rapide", "volet roulant", "volets roulants",
    ],
  }),
  type("windows", ["Windows", "Fenêtres", "نوافذ", "窗户"], {
    terms: ["window", "fenetre", "ventana"],
    sure: ["baie vitree", "baies vitrees", "baie coulissante", "baies coulissantes"],
    except: [...NOT_DOORS, ...followed("window", "handle", "hardware", "lock", "hinge", "screen", "roller", "glass", "seal", "accessories", "machine"), "for window", "door and window handle", "door window handle", "door and window hardware"],
  }),
  type("glass", ["Building glass", "Verre et vitrages", "زجاج البناء", "建筑玻璃"], {
    sure: [
      "tempered glass", "toughened glass", "laminated glass", "float glass", "insulated glass", "insulating glass", "low e glass", "reflective glass", "architectural glass", "building glass", "window glass", "frosted glass", "tinted glass", "smart glass", "safety glass", "glazing", "curtain wall glass",
      "verre trempe", "verre feuillete", "verre isolant", "vitrage", "vitrages",
    ],
    except: [
      ...followed("tempered glass", "shower", "bathroom", "basin", "sink", "vessel", "wash", "vanity", "door", "panel solar", "screen protector", "railing", "balustrade", "lid", "mosaic"),
      ...followed("glazing", "machine", "robot", "tile"), "laminated glass machine", ...GLAZED_OPENINGS,
    ],
  }),
  type("curtain-walls", ["Curtain walls & facades", "Murs-rideaux et façades", "الواجهات الستائرية", "幕墙与外立面"], {
    sure: ["curtain wall", "glass facade", "facade system", "spider fitting", "storefront", "mur rideau", "murs rideaux", "facade vitree", "facades vitrees"],
  }),
  type("hardware", ["Door & window hardware", "Quincaillerie de porte et fenêtre", "إكسسوارات الأبواب والنوافذ", "门窗五金"], {
    sure: [
      ...OPENING_PARTS, "door and window hardware", "door and window handle", "door window handle", "hinge", "smart lock", "mortise lock", "cylinder lock", "lock cylinder", "panic bar", "exit device", "fly screen", "insect screen", "mosquito screen", "mosquito net",
      "poignee", "charniere", "paumelle", "serrure", "ferme porte", "cylindre de serrure", "quincaillerie", "moustiquaire",
    ],
    except: ["shower door handle", "shower door hinge", "shower hinge", "drywall track", "door lock machine", "window screen printing", "hinge machine"],
  }),
]);

const TILE_GOODS = [
  ...followed("tile", "adhesive", "grout", "glue", "trim", "spacer", "leveling", "levelling", "cutter", "cutting", "machine", "mortar", "cleaner", "backer", "edge", "cement", "saw", "installation", "tool", "press", "making", "roof", "ceiling", "sticker", "accessories", "level"),
  "roof tile", "roofing tile", "ceiling tile", "shingle tile", "ridge tile", "metal tile", "resin tile", "asa tile", "synthetic resin tile", "stone coated tile", "stone coated metal tile", "clinker tile", "acoustic tile", "wall panel tile", "grout for tile",
  "clay roof tile", "for tile", "ceiling tile grid", "tiling adhesive", "solar tile", "bipv tile",
];
/** Tiles that are not ceramic. */
const OTHER_TILES = ["carpet", "deck", "decking", "rubber", "vinyl", "pvc", "lvt", "spc", "gym", "garage", "mosaic", "marble", "granite", "travertine", "slate", "limestone", "basalt", "stone", "interlocking", "laminate", "foam", "plastic", "sport", "sports", "court", "grass", "cork", "wpc", "pp", "playground", "glass", "metal", "aluminum"].flatMap((kind) => [`${kind} tile`, `${kind} floor tile`, `${kind} flooring tile`, `${kind} wall tile`]);

const FLOORING = type("flooring", ["Flooring & tiles", "Revêtements de sol et carrelage", "الأرضيات والبلاط", "地板与瓷砖"], {
  terms: ["flooring", "floor covering", "tile", "revetement de sol", "revetements de sol", "pavimento"],
  except: [
    ...TILE_GOODS, ...followed("flooring", "machine", "adhesive", "nailer", "tool", "glue", "production line"), ...["epoxy", "epoxy resin", "resin", "raised", "precast", "precast concrete", "beam and block", "beam & block", "hollow core", "hollowcore"].map((kind) => `${kind} flooring`),
  ],
}, [
  type("tiles", ["Ceramic & porcelain tiles", "Carrelage en céramique et grès cérame", "بلاط السيراميك والبورسلين", "瓷砖"], {
    terms: ["tile"],
    sure: [
      "ceramic tile", "porcelain tile", "porcelain floor tile", "porcelain wall tile", "ceramic floor tile", "ceramic wall tile", "glazed tile", "subway tile", "cement tile", "encaustic tile", "zellige", "azulejo", "porcelanato", "porcellanato", "ceramiche",
      "carrelage", "gres cerame", "carreau de ciment", "carreaux de ciment", "faience",
    ],
    except: [
      ...TILE_GOODS, ...OTHER_TILES, ...followed("ceramic tile", "adhesive", "glue", "grout", "cutter", "trim", "leveling", "spacer", "machine"), ...followed("porcelain tile", "adhesive", "glue", "grout", "cutter", "trim", "leveling", "spacer"),
      "colle carrelage", "colle a carrelage", "colles a carrelage", "colle pour carrelage", "joint carrelage", "joint de carrelage", "joints de carrelage", "joint pour carrelage", "croisillon carrelage", "profile carrelage", "baguette carrelage", "coupe carrelage",
    ],
  }),
  type("mosaics", ["Mosaics", "Mosaïques", "فسيفساء", "马赛克"], { sure: ["mosaic", "mosaique", "mosaico"], except: ["mosaic machine", "mosaic adhesive"] }),
  type("sintered-stone", ["Sintered stone & large slabs", "Pierre frittée et grandes dalles", "الحجر الملبّد والألواح الكبيرة", "岩板"], {
    sure: ["sintered stone", "sintered slab", "porcelain slab", "large format porcelain", "dekton", "cosentino", "pierre frittee"],
  }),
  type("vinyl", ["Vinyl flooring (SPC, LVT)", "Sols vinyle (SPC, LVT)", "أرضيات الفينيل (SPC وLVT)", "石塑与乙烯基地板（SPC、LVT）"], {
    sure: [
      "spc floor", "spc flooring", "spc click", "spc vinyl", "spc plank", "vinyl floor", "vinyl flooring", "vinyl plank", "vinyl tile", "luxury vinyl", "lvt", "lvp", "pvc floor", "pvc flooring", "pvc floor tile", "rigid core", "linoleum", "lino",
      "sol vinyle", "sols vinyles", "sol pvc", "sols pvc", "dalle pvc", "dalles pvc", "lame pvc", "lames pvc", "lame vinyle", "lames vinyles",
    ],
    except: ["spc flooring machine", "vinyl floor machine", "dalle pvc plafond", "lame pvc plafond"],
  }),
  type("laminate", ["Laminate flooring", "Sols stratifiés", "أرضيات لامينيت", "强化地板"], {
    terms: ["laminate", "laminated", "stratifie"],
    sure: ["laminate floor", "laminated floor", "laminate wood floor", "laminated wood floor", "sol stratifie", "sols stratifies", "parquet stratifie", "parquets stratifies"],
  }),
  type("wood", ["Wood flooring & parquet", "Parquet et planchers bois", "أرضيات خشبية وباركيه", "木地板"], {
    sure: ["wood floor", "wood flooring", "wooden floor", "wooden flooring", "engineered floor", "engineered flooring", "engineered wood floor", "hardwood floor", "hardwood flooring", "oak floor", "oak flooring", "timber flooring", "bamboo floor", "bamboo flooring", "parquet", "plancher bois"],
    except: ["laminate wood floor", "laminated wood floor", "laminate wood flooring", "laminated wood flooring", "parquet stratifie", "parquets stratifies", "wood floor tile", "wooden floor tile", "wood flooring tile", "wood floor paint", "imitation parquet", "wood plastic composite floor"],
  }),
  type("rubber", ["Rubber & sports flooring", "Sols sportifs et en caoutchouc", "أرضيات مطاطية ورياضية", "橡胶与运动地板"], {
    sure: [
      "rubber floor", "rubber flooring", "rubber tile", "rubber mat", "gym floor", "gym flooring", "gym mat", "gym tile", "gym rubber", "epdm granule", "epdm flooring", "playground flooring", "playground tile", "playground surface", "sports floor", "sports flooring", "sport court", "sports court", "court tile", "running track",
      "sol caoutchouc", "sol sportif", "sols sportifs", "dalle caoutchouc", "dalles caoutchouc", "garage floor tile",
    ],
  }),
  type("decking", ["Decking", "Lames de terrasse", "أرضيات التراس الخارجية", "户外地板"], {
    sure: ["decking", "deck board", "deck tile", "wpc deck", "composite deck", "wood deck", "wpc floor", "wpc flooring", "wood plastic composite floor", "ipe wood", "lame de terrasse", "lames de terrasse", "terrasse composite", "terrasse bois", "terrasse en bois", "bois ipe"],
    except: ["metal decking", "steel decking", "decking sheet", "roof decking", "floor decking", "decking machine", "wpc vinyl flooring"],
  }),
  type("carpet", ["Carpets & artificial grass", "Moquettes et gazon synthétique", "السجاد والعشب الصناعي", "地毯与人造草坪"], {
    sure: ["carpet", "moquette", "artificial grass", "synthetic grass", "artificial turf", "synthetic turf", "gazon synthetique", "gazon artificiel"],
    except: ["carpet cleaner", "carpet cleaning"],
  }),
  type("raised", ["Raised access floors", "Planchers techniques", "أرضيات مرتفعة", "架空地板"], { sure: ["raised floor", "raised flooring", "raised access", "access floor", "access flooring", "plancher technique", "planchers techniques", "faux plancher", "faux planchers"] }),
  type("accessories", ["Tile & floor accessories", "Accessoires de pose", "ملحقات تركيب البلاط والأرضيات", "铺装配件"], {
    sure: [
      ...["tile", "ceramic tile", "porcelain tile"].flatMap((tile) => followed(tile, "spacer", "trim", "leveling", "levelling", "edge", "accessories")), ...followed("flooring", "accessories", "underlayment"), "floor underlayment", "floor trim", "floor profile", "skirting", "baseboard", "transition strip", "stair nosing", "edge trim",
      "paver pedestal", "adjustable pedestal", "decking clip", "deck clip", "croisillon", "plinthe", "baguette carrelage", "profile carrelage", "quart de rond", "nez de marche",
    ],
  }),
]);

const MARBLE_COPIES = [
  ...copyOf("marble", "marbre"), ...followed("marble", "sheet", "wall panel", "porcelain", "ceramic", "tile adhesive", "glue", "adhesive", "polish", "polishing", "machine", "cutter", "print", "saw", "film"),
  "uv marble", "pvc marble", "spc marble", "artificial marble", "cultured marble", "marble granite adhesive",
];

const STONE = type("stone", ["Natural & artificial stone", "Pierre naturelle et artificielle", "الحجر الطبيعي والصناعي", "天然石与人造石"], {
  terms: ["natural stone", "stone slab", "building stone", "stone countertop", "pierre naturelle", "pierre de taille"],
}, [
  type("marble", ["Marble", "Marbre", "رخام", "大理石"], { sure: ["marble", "marbre", "marmo", "marmol"], except: MARBLE_COPIES }),
  type("granite", ["Granite", "Granit", "جرانيت", "花岗岩"], {
    sure: ["granite", "granit"],
    except: [...copyOf("granite", "granit"), ...followed("granite", "sink", "composite sink", "kitchen sink", "paint", "coating", "gravel", "aggregate", "chip", "stone paint", "saw", "adhesive", "ballast"), "crushed granite", "marble granite adhesive", "evier granit", "evier en granit", "evier granite", "evier en granite", "quartz granite sink"],
  }),
  type("artificial", ["Quartz & artificial stone", "Quartz et pierre reconstituée", "كوارتز وحجر صناعي", "石英石与人造石"], {
    sure: [
      "quartz stone", "quartz slab", "quartz countertop", "quartz surface", "artificial quartz", "artificial stone", "engineered stone", "solid surface", "corian", "artificial marble", "cultured marble", "silestone", "cosentino", "terrazzo slab",
      "pierre reconstituee", "plan de travail quartz",
    ],
    except: ["artificial stone machine", "solid surface basin", "solid surface bathtub"],
  }),
  type("slate-travertine", ["Slate, travertine & limestone", "Ardoise, travertin et calcaire", "أردواز وترافرتين وحجر جيري", "板岩、洞石与石灰石"], {
    sure: ["slate", "travertine", "limestone", "sandstone", "onyx", "bluestone", "basalt tile", "basalt stone", "ardoise", "travertin", "pierre calcaire", "pierre bleue"],
    except: [
      ...copyOf("slate", "ardoise"), ...copyOf("travertine", "travertin"), ...followed("travertine", "porcelain", "ceramic"), ...followed("limestone", "cement", "powder", "aggregate", "gravel", "crusher"), "portland limestone", "crushed limestone", "asphalt slate",
      "travertine flexible stone", "flexible travertine", "travertine soft stone",
    ],
  }),
]);

const SANITARY = type("sanitary", ["Bathroom & sanitary ware", "Salle de bain et sanitaires", "الحمامات والأدوات الصحية", "卫浴洁具"], {
  terms: [
    "sanitary ware", "sanitaryware", "sanitary product", "sanitaire", "sanitaires", ...followed("bathroom", "furniture", "fitting", "accessories", "set", "suite", "product", "cabinet", "vanity", "sink", "faucet", "mirror"),
    "meuble de salle de bain", "meubles de salle de bain", "meuble salle de bain", "equipement salle de bain",
  ],
}, [
  type("faucets", ["Faucets & mixers", "Robinets et mitigeurs", "حنفيات وخلاطات", "水龙头"], {
    sure: [
      "faucet", "mixer tap", "tapware", "water mixer", ...["basin", "kitchen", "sink", "kitchen sink", "bath", "bathtub", "shower"].flatMap((place) => followed(place, "mixer", "tap")), "water tap", "bathroom tap",
      "robinet", "robinetterie", "mitigeur", "melangeur", "griferia", "grifo", "rubinetteria",
    ],
    except: ["robinet d'arret", "robinet arret"],
  }),
  type("basins", ["Washbasins", "Lavabos et vasques", "مغاسل", "洗手盆"], {
    sure: ["basin", "washbasin", "bathroom sink", "vessel sink", "pedestal sink", "hand wash sink", "lavabo", "vasque"],
    except: [...followed("basin", "mixer", "tap", "faucet", "waste", "drain"), ...followed("bathroom sink", "faucet", "drain", "mixer", "tap"), "mitigeur lavabo", "mitigeur de lavabo", "robinet lavabo", "robinet de lavabo", "mitigeur vasque", "vessel sink faucet"],
  }),
  type("kitchen-sinks", ["Kitchen sinks", "Éviers", "أحواض المطبخ", "厨房水槽"], {
    sure: ["kitchen sink", "undermount sink", "farmhouse sink", "apron sink", "stainless steel sink", "double bowl sink", "single bowl sink", "granite sink", "workstation sink", "topmount sink", "drop in sink", "evier"],
    except: [
      ...followed("kitchen sink", "faucet", "mixer", "tap", "drain", "strainer", "waste"), "mitigeur evier", "mitigeur d'evier", "mitigeur pour evier", "robinet evier", "robinet d'evier", "robinet pour evier", "robinet mitigeur evier", "undermount bathroom sink",
    ],
  }),
  type("toilets", ["Toilets & urinals", "WC et urinoirs", "مراحيض ومباول", "马桶与小便器"], {
    sure: ["toilet", "water closet", "urinal", "squat pan", "wc", "cuvette", "urinoir", "toilette"],
    except: [
      ...followed("toilet", "brush", "paper", "tissue", "roll", "partition", "cubicle", "cleaner", "sprayer", "holder"), "portable toilet", "mobile toilet", "container toilet", "prefab toilet", "public toilet", "brosse wc", "brosse de toilette", "douchette wc", "brosse a toilette",
      "container house toilet", "toilet bidet sprayer",
    ],
  }),
  type("showers", ["Showers & enclosures", "Douches et cabines", "الدُش وكبائن الاستحمام", "淋浴与淋浴房"], {
    sure: ["shower", "douche", "receveur de douche", ...SHOWER_GLASS],
    except: [...followed("shower", "curtain", "caddy", "wall panel", "chair", "stool", "mat"), "for shower", "rideau de douche", "tapis de douche"],
  }),
  type("bathtubs", ["Bathtubs", "Baignoires", "أحواض الاستحمام", "浴缸"], {
    sure: ["bathtub", "bath tub", "soaking tub", "freestanding tub", "massage tub", "hot tub", "whirlpool", "jacuzzi", "baignoire"],
    except: [...followed("bathtub", "faucet", "mixer", "tap", "mat"), "bathtub shower faucet"],
  }),
  type("vanities", ["Vanities, cabinets & mirrors", "Meubles et miroirs de salle de bain", "خزائن ومرايا الحمام", "浴室柜与浴室镜"], {
    sure: [
      "bathroom vanity", "bathroom vanities", "vanity", "vanities", "bathroom cabinet", "bathroom furniture", "mirror cabinet", "bathroom mirror", "led mirror",
      "meuble vasque", "meubles vasques", "meuble sous vasque", "meuble de salle de bain", "meubles de salle de bain", "meuble salle de bain", "miroir de salle de bain", "miroir salle de bain",
    ],
  }),
  type("accessories", ["Bathroom accessories", "Accessoires de salle de bain", "إكسسوارات الحمام", "浴室配件"], {
    sure: [
      "bathroom accessories", "bathroom accessory", "bathroom hardware", "towel rack", "towel bar", "towel rail", "towel holder", "soap dispenser", "soap dish", "toilet brush", "toilet paper holder", "toilet roll holder", "bidet sprayer", "shattaf", "shower curtain", "shower caddy", "grab bar", "robe hook", "floor drain", "hand dryer", "bath mat",
      "accessoires de salle de bain", "accessoires salle de bain", "porte serviette", "porte savon", "porte papier", "douchette wc", "douchette hygienique", "brosse wc", "siphon de sol", "rideau de douche",
    ],
  }),
]);

const SCAFFOLDING = type("scaffolding", ["Scaffolding, ladders & formwork", "Échafaudages, échelles et coffrages", "السقالات والسلالم والشدات", "脚手架、梯子与模板"], {
  terms: ["scaffold", "scaffolding", "echafaudage", "andamio", "ponteggio"],
}, [
  type("scaffolds", ["Scaffolding", "Échafaudages", "سقالات", "脚手架"], {
    terms: ["scaffold", "scaffolding", "echafaudage", "andamio", "ponteggio"],
    sure: ["ringlock", "cuplock", "kwikstage"],
    except: ["scaffolding", "scaffold"].flatMap((word) => followed(word, "coupler", "clamp", "tube", "pipe", "plank", "board", "prop", "part", "accessories", "accessory", "jack", "wheel", "caster", "fitting", "coupling", "steel plank", "steel prop")),
  }),
  type("parts", ["Props, couplers & scaffold parts", "Étais, raccords et pièces d’échafaudage", "دعامات ووصلات وقطع السقالات", "支撑、扣件与脚手架配件"], {
    sure: [
      ...["scaffolding", "scaffold"].flatMap((word) => followed(word, "coupler", "clamp", "tube", "pipe", "plank", "board", "prop", "part", "accessories", "accessory", "jack", "wheel", "caster", "fitting", "coupling", "steel plank", "steel prop")),
      "steel prop", "acrow prop", "shoring prop", "adjustable prop", "props shoring", "screw jack", "base jack", "jack base", "u head", "ringlock ledger", "ringlock standard", "etai", "etai metallique",
    ],
    except: ["hydraulic screw jack", "worm gear screw jack"],
  }),
  type("formwork", ["Formwork", "Coffrages", "شدات الخرسانة", "建筑模板"], {
    sure: ["formwork", "form work", "shuttering", "form tie", "tie rod", "precast magnet", "precast concrete magnet", "magnet mold", "h20 beam", "h20 timber beam", "column form", "coffrage", "banche", "encofrado"],
    except: ["formwork vibrator"],
  }),
  type("ladders", ["Ladders", "Échelles et escabeaux", "سلالم متنقلة", "梯子"], {
    sure: ["ladder", "step stool", "echelle", "escabeau", "escabeaux", "marchepied"],
    except: ["cable ladder", "ladder tray", "ladder rack", "ladder type"],
  }),
]);

const STAIRS = type("stairs", ["Stairs & railings", "Escaliers et garde-corps", "السلالم والدرابزين", "楼梯与栏杆"], {
  terms: ["stair", "staircase", "railing", "balustrade", "handrail", "escalier", "garde corps"],
  except: ["stair nosing", "stair climbing", "stair climber", "railing machine", "stair carpet"],
}, [
  type("staircases", ["Staircases", "Escaliers", "سلالم", "楼梯"], { terms: ["stair", "staircase", "escalier"], except: ["stair nosing", "stair railing", "stair handrail", "staircase railing", "staircase handrail", "rampe d'escalier"] }),
  type("railings", ["Railings & balustrades", "Garde-corps et balustrades", "درابزين", "栏杆与扶手"], {
    terms: ["railing", "balustrade", "handrail", "garde corps"],
    sure: ["railing", "balustrade", "handrail", "baluster", "garde corps", "main courante", "mains courantes", "rampe d'escalier"],
    except: ["railing machine"],
  }),
]);

const FENCES = type("fences", ["Fences & gates", "Clôtures et portails", "الأسوار والبوابات", "围栏与大门"], {
  terms: ["fence", "fencing", "gate", "cloture", "portail", "portillon"],
  except: ["gate valve", "gate opener", "silt fence", "fence machine", "flood gate"],
});

const TIMBER = type("timber", ["Timber & lumber", "Bois de construction", "أخشاب البناء", "建筑木材"], {
  terms: ["timber", "lumber", "glulam", "sawn wood", "i joist", "bois de construction", "bois de charpente", "bois lamelle", "madrier", "bastaing"],
  except: ["timber look", "timber effect", "timber flooring", "timber decking", "h20 timber beam"],
});

const EQUIPMENT = type("equipment", ["Machinery & tools", "Machines et outillage", "الآلات والعدد", "施工机械与工具"], {
  only: true,
  terms: [
    "machine", "machinery", "maquinaria", "production line", "concrete mixer", "cement mixer", "mortar mixer", "batching plant", "concrete plant", "cement plant", "asphalt plant", "asphalt mixing plant", "asphalt mix plant", "asphalt batch plant", "concrete pump", "concrete vibrator",
    "vibrating screed", "laser screed", "crusher", "excavator", "bulldozer", "wheel loader", "skid steer", "backhoe", "road roller", "plate compactor", "asphalt paver", "asphalt roller", "tower crane", "construction hoist", "suspended platform", "scissor lift", "mast climber",
    "tile cutter", "power trowel", "concrete saw", "rebar cutter", "rebar bender", "rebar tier", "concrete grinder", "core drill", "tile leveling pliers",
    ...["paver", "paving", "concrete", "block", "brick", "precast", "precast concrete", "plaster"].flatMap((goods) => followed(goods, "mold", "mould")),
    "betonniere", "malaxeur", "centrale a beton", "centrales a beton", "pompe a beton", "pelle mecanique", "mini pelle", "concasseur", "grue a tour", "nacelle", "moule a beton", "coupe carrelage",
  ],
  except: ["paint mixing machine", "washing machine", "machine room", "for machine", "coffee machine", "crusher run", "crusher dust", ...followed("machine", "made", "cut", "finish", "finished", "mesh", "split", "grade")],
}, [
  type("concrete", ["Concrete machines & plants", "Machines et centrales à béton", "آلات ومحطات الخرسانة", "混凝土设备"], {
    sure: ["concrete mixer", "cement mixer", "mortar mixer", "batching plant", "concrete plant", "cement plant", "concrete pump", "concrete vibrator", "vibrating screed", "laser screed", "power trowel", "concrete machine", "betonniere", "malaxeur", "centrale a beton", "centrales a beton", "pompe a beton"],
  }),
  type("blocks", ["Brick & block machines", "Machines à briques et parpaings", "آلات الطوب والبلوك", "制砖与砌块设备"], {
    both: [["block", "brick", "paver", "brique", "parpaing", "interlock"], ["machine", "machinery", "production line"]],
  }),
  type("panels", ["Panel, tile & roofing machines", "Machines à panneaux, carreaux et tôles", "آلات الألواح والبلاط والصفائح", "板材、瓷砖与瓦楞板设备"], {
    sure: ["roll forming machine", "tile making machine", "tile machine", "wall panel machine", "corrugated machine"],
    both: [["panel", "roofing", "roof", "gypsum", "plasterboard", "sheet", "tile", "drywall", "gutter"], ["machine", "machinery", "production line"]],
    except: ["tile cutting machine", "tile saw machine"],
  }),
  type("earthmoving", ["Earthmoving & road machines", "Engins de terrassement et routiers", "معدات الحفر والطرق", "土方与道路机械"], {
    sure: ["excavator", "bulldozer", "wheel loader", "skid steer", "backhoe", "road roller", "plate compactor", "asphalt paver", "asphalt plant", "asphalt mixing plant", "asphalt mix plant", "asphalt batch plant", "asphalt roller", "crusher", "pelle mecanique", "mini pelle", "concasseur"],
    except: ["crusher run", "crusher dust"],
  }),
  type("lifting", ["Cranes, hoists & platforms", "Grues, monte-charges et nacelles", "الرافعات والمنصات", "起重机与升降平台"], {
    sure: ["tower crane", "construction hoist", "suspended platform", "scissor lift", "mast climber", "grue a tour", "monte charge", "nacelle"],
  }),
  type("tools", ["Tools", "Outillage", "عدد وأدوات", "工具"], {
    sure: ["power tool", "hand tool", "construction tool", "tools", "tile cutter", "tile cutting machine", "tile saw machine", "concrete saw", "concrete grinder", "core drill", "rebar cutter", "rebar bender", "rebar tier", "rebar tying machine", "tile leveling pliers", "outillage", "herramienta", "coupe carrelage"],
  }),
  type("molds", ["Molds for concrete & pavers", "Moules à béton et pavés", "قوالب الخرسانة والرصف", "混凝土与路砖模具"], {
    sure: [...["paver", "paving", "concrete", "block", "brick", "precast", "precast concrete", "plaster"].flatMap((goods) => followed(goods, "mold", "mould")), "moule a beton", "moule pour pave", "moules pour paves"],
  }),
]);

/* ------------------------------------ Chips ------------------------------------ */

const THICKNESSES = [
  "0.3", "0.4", "0.5", "0.75", "1", "1.2", "1.5", "2", "2.5", "3", "4", "5", "6", "7", "8", "9", "9.5", "10", "11", "12", "12.5", "14", "15", "16", "18", "20", "25", "30", "40", "50", "60", "75", "80", "100", "120", "150", "200",
];
/** In "1200x150mm" the last number is the width of a plank, not how thick it is. */
const PLANK_LENGTHS = ["300", "400", "500", "600", "800", "900", "910", "915", "920", "1000", "1200", "1210", "1220", "1500", "1800", "1820", "1830", "2000", "2200", "2400", "2440", "3000"];
/** French plasterboards are named after their thickness. */
const PLASTERBOARDS: Record<string, string> = { "9.5": "ba10", "12.5": "ba13", "15": "ba15", "18": "ba18" };
const THICKNESS: FilterValue[] = THICKNESSES.map((n) =>
  value(
    n,
    [`${n} mm thick`, `Épaisseur ${n} mm`, `سماكة ${n} مم`, `厚 ${n} 毫米`],
    [...[n, ...(n.includes(".") ? [] : [`${n}.0`])].flatMap((size) => [`${size}mm`, `${size} mm`]), ...(PLASTERBOARDS[n] ? [PLASTERBOARDS[n]] : [])],
    Number(n) < 60 ? undefined : [...PLANK_LENGTHS, n].flatMap((length) => [`${length} x ${n}mm`, `${length} x ${n} mm`]),
  ),
);

/** Tiles and slabs are sold in millimeters, centimeters and inches. */
const slab = (a: number, b: number, ...inches: string[]): FilterValue => {
  const size = dimensions(`${a}`, `${b}`);
  const cm = [`${a / 10} x ${b / 10}`, `${b / 10} x ${a / 10}`];
  return { ...size, terms: [...size.terms, ...cm.flatMap((s) => [s, `${s}cm`]), ...inches], except: cm.flatMap((s) => [`${s}mm`, `${s} mm`]) };
};

const kilograms = (...numbers: string[]) => figures(["# kg pack", "Conditionnement # kg", "عبوة # كغ", "# 公斤装"], ["kg", "kgs"], ...numbers);

export const CONSTRUCTION: CategoryFilterTree = {
  id: "construction",
  category: "Construction",
  types: [
    CEMENT, CONCRETE, ROOFING, AGGREGATES, MORTARS, CHEMICALS, PANELS, STRUCTURAL_STEEL, BUILDINGS, INSULATION, GYPSUM, MASONRY, WATERPROOFING, ASPHALT, FLOORING, STONE, DOORS_WINDOWS, SANITARY,
    SCAFFOLDING, STAIRS, FENCES, TIMBER, GEOSYNTHETICS, EQUIPMENT,
  ],
  attributes: [
    {
      id: "material",
      values: [
        ...materials("steel", "stainless", "aluminum", "brass", "zinc", "cast-iron", "ceramic", "glass", "fiberglass", "wood", "bamboo", "pvc", "hdpe", "ldpe", "pp", "pu", "acrylic", "pc", "epdm", "rubber", "polyester", "plastic"),
        value("porcelain", ["Porcelain material", "En grès cérame", "من البورسلين", "瓷质材质"], ["porcelain", "porcelanato", "porcellanato", "gres cerame"], ["soft porcelain"]),
        value("clay", ["Clay material", "En terre cuite", "من الطين المحروق", "粘土材质"], ["clay", "terracotta", "terre cuite"], ["expanded clay", "fire clay", "clay pebble", "clay ball"]),
        value("bitumen", ["Bitumen (asphalt) material", "En bitume", "من البيتومين", "沥青材质"], ["bitumen", "bituminous", "asphalt", "bitume", "bitumineuse"], ["asphalt plant", "asphalt paver", "asphalt mixing plant"]),
        value("sbs", ["SBS-modified bitumen", "Bitume modifié SBS", "بيتومين معدل SBS", "SBS 改性沥青"], ["sbs"]),
        value("app", ["APP-modified bitumen", "Bitume modifié APP", "بيتومين معدل APP", "APP 改性沥青"], ["app modified", "app membrane", "app bitumen", "app waterproof", "app waterproofing", "sbs/app", "app/sbs"]),
        value("tpo", ["TPO material", "En TPO", "من TPO", "TPO 材质"], ["tpo"]),
        value("asa", ["ASA resin material", "En résine ASA", "من راتنج ASA", "ASA 树脂材质"], ["asa", "synthetic resin"]),
        value("epoxy", ["Epoxy-based", "À base d’époxy", "أساسه إيبوكسي", "环氧基"], ["epoxy", "epoxide"]),
        value("spc", ["SPC (stone-plastic) material", "En SPC (pierre-plastique)", "من SPC (حجر وبلاستيك)", "石塑（SPC）材质"], ["spc", "stone plastic"]),
        value("wpc", ["WPC (wood-plastic) material", "En bois composite (WPC)", "من WPC (خشب وبلاستيك)", "木塑（WPC）材质"], ["wpc", "wood plastic", "composite wood", "bois composite"]),
        value("vinyl", ["Vinyl (LVT) material", "En vinyle (LVT)", "من الفينيل (LVT)", "乙烯基（LVT）材质"], ["vinyl", "lvt", "lvp", "vinyle"], ["mass loaded vinyl", "vinyl coated"]),
        value("solid-wood", ["Solid wood", "Bois massif", "خشب صلب", "实木"], ["solid wood", "solid oak", "solid teak", "hardwood", "bois massif", "chene massif"]),
        value("engineered-wood", ["Engineered wood", "Bois contrecollé", "خشب هندسي", "多层实木复合"], ["engineered wood", "engineered oak", "engineered floor", "engineered flooring", "multilayer wood", "contrecolle"]),
        value("mdf", ["MDF or HDF material", "En MDF ou HDF", "من MDF أو HDF", "密度板（MDF/HDF）材质"], ["mdf", "hdf"]),
        value("hpl", ["HPL material", "En HPL", "من HPL", "HPL 材质"], ["hpl", "phenolic board", "phenolic panel", "compact laminate"]),
        value("bamboo-charcoal", ["Bamboo charcoal material", "En charbon de bambou", "من فحم الخيزران", "竹炭材质"], ["bamboo charcoal", "carbon crystal", "charcoal board"]),
        value("fiber-cement", ["Fiber cement material", "En fibres-ciment", "من ألياف الأسمنت", "纤维水泥材质"], ["fiber cement", "fibre cement", "cement fiber", "cement fibre", "fibre ciment", "fibres ciment"]),
        value("calcium-silicate", ["Calcium silicate material", "En silicate de calcium", "من سيليكات الكالسيوم", "硅酸钙材质"], ["calcium silicate", "silicate de calcium"]),
        value("mgo", ["Magnesium oxide (MgO) material", "En oxyde de magnésium (MgO)", "من أكسيد المغنيسيوم (MgO)", "氧化镁（MgO）材质"], ["mgo", "magnesium oxide"]),
        value("marble", ["Marble material", "En marbre", "من الرخام", "大理石材质"], ["marble", "marbre"], MARBLE_COPIES),
        value("quartz", ["Quartz material", "En quartz", "من الكوارتز", "石英材质"], ["quartz"]),
        value("solid-surface", ["Solid surface material", "En solid surface", "من السوليد سيرفس", "实体面材材质"], ["solid surface", "corian"]),
        value("basalt", ["Basalt material", "En basalte", "من البازلت", "玄武岩材质"], ["basalt", "basalte"]),
        value("aerogel", ["Aerogel material", "En aérogel", "من الأيروجيل", "气凝胶材质"], ["aerogel"]),
        value("coir", ["Coconut fiber (coir) material", "En fibre de coco", "من ألياف جوز الهند", "椰棕材质"], ["coir", "coconut", "fibre de coco"]),
        value("wrought-iron", ["Wrought iron", "Fer forgé", "حديد مشغول", "铁艺"], ["wrought iron", "fer forge"]),
      ],
    },
    {
      id: "feature",
      values: [
        ...features("waterproof", "moisture-resistant", "corrosion-resistant", "heat-resistant", "uv-resistant", "insulated", "heavy-duty", "self-adhesive", "custom", "eco-friendly", "recycled"),
        value("fire-resistant", ["Fire-resistant", "Résistant au feu", "مقاوم للحريق", "防火阻燃"], ["fire resistant", "fire rated", "fireproof", "fire proof", "fire retardant", "flame retardant", "fire door", "coupe feu", "ignifuge", "ignifugee"]),
        value("soundproof", ["Soundproof or acoustic", "Acoustique, insonorisant", "عازل للصوت", "隔音吸音"], ["soundproof", "sound proof", "soundproofing", "sound insulation", "sound absorbing", "sound absorption", "acoustic", "acoustique", "phonique"]),
        value("anti-slip", ["Anti-slip", "Antidérapant", "مانع للانزلاق", "防滑"], ["anti slip", "antislip", "non slip", "nonslip", "slip resistant", "antiderapant", "antiderapante"]),
        value("lightweight", ["Lightweight", "Léger", "خفيف الوزن", "轻质"], ["lightweight", "light weight", "leger", "legere"]),
        value("easy-install", ["Easy to install", "Pose facile", "سهل التركيب", "易安装"], ["easy installation", "easy install", "easy to install", "easy assembly", "easy assembled", "quick installation", "fast installation", "quick assembly", "pose facile", "sans percage"]),
        value("low-carbon", ["Low-carbon", "Bas carbone", "منخفض الكربون", "低碳"], ["low carbon", "lower carbon", "ecoplanet", "ecopact", "bas carbone"], ["low carbon steel", "low carbon wire"]),
        value("smart", ["Smart", "Connecté", "ذكي", "智能"], ["smart", "intelligent", "wifi", "bluetooth", "connecte"]),
        value("thermal-break", ["Thermal break", "Rupture de pont thermique", "بعازل حراري في الإطار", "断桥隔热"], ["thermal break", "thermally broken", "broken bridge", "rpt", "rupture de pont thermique"]),
        value("impact-resistant", ["Hurricane & impact resistant", "Anti-ouragan et antichoc", "مقاوم للأعاصير والصدمات", "抗飓风抗冲击"], ["hurricane", "impact resistant", "impact window", "impact door", "impact glass", "antichoc"]),
        value("reinforced", ["Reinforced", "Renforcé", "مسلّح", "加强型"], ["reinforced", "steel reinforced", "fiber reinforced", "renforce", "renforcee"]),
      ],
    },
    {
      id: "finish",
      values: [
        ...finishes("polished", "matte", "glossy", "brushed", "mirror", "embossed", "frosted", "galvanized", "painted", "powder-coated", "anodized"),
        value("glazed", ["Glazed finish", "Finition émaillée", "تشطيب مزجج", "釉面"], ["glazed", "emaille", "emaillee"], ["double glazed", "triple glazed", "single glazed"]),
        value("rough", ["Rough or flamed finish", "Finition rugueuse ou flammée", "تشطيب خشن أو ملهب", "粗面或火烧面"], ["rough", "flamed", "bush hammered", "r11", "flamme", "flammee", "bouchardee"]),
        value("split", ["Split face", "Face éclatée", "وجه مشقوق", "劈裂面"], ["split face", "splitface", "split stone", "face eclatee"]),
        value("pvdf", ["PVDF coating", "Revêtement PVDF", "طلاء PVDF", "PVDF 涂层"], ["pvdf"]),
        value("pe", ["PE coating", "Revêtement PE", "طلاء PE", "PE 涂层"], ["pe coating", "pe coated"]),
      ],
    },
    {
      id: "color",
      under: ["cement", "mortars", "chemicals", "panels", "roofing", "masonry", "flooring", "stone", "sanitary", "doors-windows", "gypsum", "aggregates", "geosynthetics", "stairs", "fences"],
      values: [
        ...colors("white", "black", "grey", "beige", "brown", "red", "blue", "green", "gold"),
        value("nickel", ["Brushed nickel", "Nickel brossé", "نيكل مفرّش", "拉丝镍"], ["brushed nickel", "nickel brosse"]),
        value("chrome", ["Chrome", "Chromé", "كروم", "镀铬"], ["chrome", "chromed", "chrome plated", "chromee"]),
      ],
    },
    {
      id: "look",
      under: ["panels", "flooring", "stone", "masonry", "roofing", "gypsum", "insulation/acoustic", "sanitary", "doors-windows"],
      values: [
        value("wood", ["Wood look", "Aspect bois", "بمظهر الخشب", "仿木纹"], ["wood look", "wood grain", "woodgrain", "wood effect", "wood texture", "wood design", "wood pattern", "wood like", "wooden look", "timber look", "aspect bois", "effet bois", "imitation bois", "imitation parquet"]),
        value("marble", ["Marble look", "Aspect marbre", "بمظهر الرخام", "仿大理石"], [...copyOf("marble", "marbre"), "marble sheet", "marble wall panel", "uv marble", "pvc marble", "calacatta porcelain"]),
        value("stone", ["Stone look", "Aspect pierre", "بمظهر الحجر", "仿石材"], ["stone look", "stone effect", "stone texture", "stone pattern", "faux stone", "culture stone", "cultured stone", "pu stone", "granite look", "slate look", "aspect pierre", "effet pierre", "imitation pierre", "fausse pierre"]),
        value("travertine", ["Travertine look", "Aspect travertin", "بمظهر الترافرتين", "仿洞石"], [...copyOf("travertine", "travertin"), "travertine porcelain", "travertine flexible stone", "flexible travertine", "travertine soft stone"]),
        value("terrazzo", ["Terrazzo look", "Aspect terrazzo", "بمظهر التيرازو", "水磨石"], ["terrazzo", "granito"]),
        value("concrete", ["Concrete look", "Aspect béton", "بمظهر الخرسانة", "仿水泥"], [...copyOf("concrete", "beton"), ...copyOf("cement", "ciment")]),
        value("brick", ["Brick look", "Aspect brique", "بمظهر الطوب", "仿砖"], [...copyOf("brick", "brique"), "faux brick", "brick wall panel", "brick panel"]),
        value("3d", ["3D relief", "Relief 3D", "نقش ثلاثي الأبعاد", "3D 立体"], ["3d"], ["3d printing", "3d printed", "3d render"]),
        value("fluted", ["Fluted or slatted", "Cannelé ou à tasseaux", "مضلع أو بشرائح", "格栅或凹槽"], ["fluted", "slat", "slatted", "grille", "tasseau", "tasseaux", "cannele"]),
      ],
    },
    { id: "shape", under: ["sanitary", "flooring", "masonry", "aggregates", "doors-windows"], values: shapes("round", "square", "rectangular", "hexagonal", "oval") },
    {
      id: "thickness",
      under: [
        "doors-windows/glass", "sanitary/showers", ...["tiles", "sintered-stone", "vinyl", "laminate", "wood", "rubber", "decking", "carpet"].map((kind) => `flooring/${kind}`), "stone", "gypsum", "panels", "insulation", "waterproofing", "roofing", "masonry", "geosynthetics/geomembranes", "geosynthetics/drainage", "structural-steel/floor-deck",
      ],
      values: THICKNESS,
    },
    {
      id: "size",
      under: ["flooring", "stone", "panels", "gypsum", "roofing/skylights", "insulation", "masonry/pavers"],
      values: [
        slab(200, 200), slab(300, 300, "12 x 12 inch"), slab(400, 400), slab(500, 500), slab(300, 900), slab(300, 600, "12 x 24", "12 x 24 inch"), slab(600, 600, "24 x 24", "24 x 24 inch"), slab(595, 595), slab(600, 900), slab(600, 1200, "24 x 48", "24 x 48 inch", "2 x 4 ft"), slab(200, 1000), slab(200, 1200, "8 x 48"),
        slab(750, 1500), slab(800, 800), slab(900, 1800), slab(1200, 1200), slab(1200, 2400), dimensions("1220", "2440", "4 x 8", "4 x 8 ft", "4 x 8ft"), slab(1200, 2700), slab(1600, 3200),
      ],
    },
    {
      id: "use",
      under: ["panels", "insulation", "waterproofing", "gypsum", "flooring", "stone", "mortars", "chemicals", "buildings", "doors-windows", "geosynthetics", "masonry", "concrete", "asphalt", "aggregates"],
      values: [
        value("floors", ["For floors", "Pour sols", "للأرضيات", "地面用"], ["floor", "sol", "sols"], [
          ...followed("floor", "tile", "mat", "decking"), ...["vinyl", "wood", "wooden", "laminate", "spc", "access", "raised", "metal"].map((kind) => `${kind} floor`), "sol vinyle", "sols vinyles", "sol pvc", "sols pvc", "sol stratifie", "sols stratifies",
        ]),
        value("interior-walls", ["For interior walls", "Pour murs intérieurs", "للجدران الداخلية", "内墙用"], ["interior wall", "indoor wall", "partition", "partition wall", "wall tile", "wallboard", "interior decoration", "cloison", "mur interieur", "murs interieurs"]),
        value("facades", ["For facades & exterior walls", "Pour façades et murs extérieurs", "للواجهات والجدران الخارجية", "外墙用"], [
          "facade", "exterior wall", "external wall", "outdoor wall", "exterior cladding", "siding", "curtain wall", "bardage", "mur exterieur", "murs exterieurs",
        ]),
        value("ceilings", ["For ceilings", "Pour plafonds", "للأسقف الداخلية", "天花用"], ["ceiling", "plafond"]),
        value("roofs", ["For roofs", "Pour toitures", "للأسطح", "屋面用"], ["roof", "roofing", "rooftop", "toiture", "toit"]),
        value("bathrooms", ["For bathrooms", "Pour salles de bain", "للحمامات", "浴室用"], ["bathroom", "wet room", "washroom", "shower", "salle de bain", "salles de bain", "douche"]),
        value("kitchens", ["For kitchens", "Pour cuisines", "للمطابخ", "厨房用"], ["kitchen", "backsplash", "cuisine", "credence"]),
        value("outdoors", ["For outdoors", "Pour l’extérieur", "للاستخدام الخارجي", "户外用"], ["outdoor", "exterior", "garden", "patio", "terrace", "exterieur", "exterieure", "jardin", "terrasse"]),
        value("basements", ["For basements", "Pour sous-sols", "للأقبية", "地下室用"], ["basement", "foundation", "sous sol", "fondation"], ["foundation building materials"]),
        value("pools", ["For swimming pools", "Pour piscines", "لأحواض السباحة", "泳池用"], ["swimming pool", "pool", "piscine"]),
        value("tunnels", ["For tunnels", "Pour tunnels", "للأنفاق", "隧道用"], ["tunnel"]),
        value("roads", ["For roads & driveways", "Pour routes et allées", "للطرق والممرات", "道路与车道用"], ["road", "highway", "driveway", "pavement", "voirie", "route", "allee"], ["railroad"]),
        value("railways", ["For railways", "Pour voies ferrées", "للسكك الحديدية", "铁路用"], ["railway", "railroad", "voie ferree", "voies ferrees", "ferroviaire"]),
        value("ponds", ["For ponds", "Pour bassins", "للبرك والأحواض", "水塘用"], ["pond", "fish farm", "aquaculture", "bassin"]),
        value("dams", ["For dams & canals", "Pour barrages et canaux", "للسدود والقنوات", "水坝与渠道用"], ["dam", "canal", "reservoir", "barrage"]),
        value("landfills", ["For landfills", "Pour décharges", "لمدافن النفايات", "垃圾填埋场用"], ["landfill", "decharge"]),
        value("cold-rooms", ["For cold rooms", "Pour chambres froides", "لغرف التبريد", "冷库用"], ["cold room", "cold storage", "chambre froide", "chambres froides"]),
        value("clean-rooms", ["For clean rooms", "Pour salles blanches", "للغرف النظيفة", "洁净室用"], ["clean room", "cleanroom", "salle blanche", "salles blanches"]),
        value("sports", ["For gyms & sports", "Pour salles de sport", "للصالات الرياضية", "健身房与运动场用"], ["gym", "fitness", "sport", "sports", "basketball", "running track", "sportif"]),
        value("playgrounds", ["For playgrounds", "Pour aires de jeux", "لملاعب الأطفال", "儿童乐园用"], ["playground", "kindergarten", "aire de jeux", "aires de jeux"]),
        value("garages", ["For garages", "Pour garages", "للكراجات", "车库用"], ["garage"]),
      ],
    },
    {
      id: "strength-class",
      under: ["cement"],
      values: ["32.5", "42.5", "52.5"].map((n) =>
        value(n, [`Class ${n}`, `Classe ${n}`, `فئة ${n}`, `${n} 级`], [n, `${n}n`, `${n}r`, `${n} n`, `${n} r`, ...(n === "32.5" ? ["cpj 35"] : n === "42.5" ? ["cpj 45"] : ["cpa 55"])]),
      ),
    },
    {
      id: "cement-grade",
      under: ["cement"],
      values: ["33", "43", "53"].map((n) => value(n, [`Grade ${n}`, `Grade ${n}`, `رتبة ${n}`, `${n} 级强度`], [`${n} grade`, `grade ${n}`, `opc ${n}`, `opc-${n}`, `opc${n}`])),
    },
    {
      id: "cement-type",
      under: ["cement"],
      values: [
        value("cem-i", "CEM I", ["cem i"]),
        value("cem-ii", "CEM II", ["cem ii", "cpj"]),
        value("cem-iii", "CEM III", ["cem iii"]),
        value("type-i", ["Type I", "Type I", "نوع I", "I 型"], ["type i", "type 1", "type i/ii"]),
        value("type-ii", ["Type II", "Type II", "نوع II", "II 型"], ["type ii", "type 2"]),
        value("type-v", ["Type V", "Type V", "نوع V", "V 型"], ["type v", "type 5"]),
        value("slag", ["Slag cement", "Ciment au laitier", "أسمنت الخبث", "矿渣水泥"], ["slag", "laitier"]),
        value("pozzolana", ["Pozzolana cement (PPC)", "Ciment pouzzolanique (PPC)", "أسمنت بوزولاني (PPC)", "火山灰水泥（PPC）"], ["ppc", "pozzolana", "pozzolan", "pouzzolanique"]),
        value("sulfate-resistant", ["Sulfate-resistant", "Résistant aux sulfates", "مقاوم للكبريتات", "抗硫酸盐"], ["sulfate resistant", "sulphate resistant", "sulfate resisting", "sulphate resisting", "resistant aux sulfates"]),
        value("oil-well", ["Oil-well cement", "Ciment pétrolier", "أسمنت آبار النفط", "油井水泥"], ["oil well", "petrolier"]),
        value("low-heat", ["Low heat", "Faible chaleur d’hydratation", "منخفض الحرارة", "低热"], ["low heat", "faible chaleur"]),
        value("rapid", ["Rapid hardening", "Prise rapide", "سريع التصلب", "快硬"], ["rapid hardening", "rapid setting", "quick setting", "fast setting", "prise rapide", "prompt"]),
        value("aluminate", ["Refractory (aluminate)", "Réfractaire (alumineux)", "حراري (ألومينات)", "耐火（铝酸盐）"], ["aluminate", "refractory", "ca50", "ca70", "ca80", "alumineux", "fondu"]),
        value("nuclear", ["Nuclear-grade", "Qualité nucléaire", "للمنشآت النووية", "核电级"], ["nuclear", "nucleaire"]),
      ],
    },
    { id: "concrete-grade", under: ["concrete"], values: ["C20", "C25", "C30", "C35", "C40", "C45", "C50", "C60"].map((n) => value(n.toLowerCase(), [`${n} concrete`, `Béton ${n}`, `خرسانة ${n}`, `${n} 混凝土`], [n, `${n}/${Number(n.slice(1)) + (Number(n.slice(1)) < 50 ? 5 : 10)}`])) },
    {
      id: "pack",
      under: ["cement", "mortars", "chemicals", "aggregates", "waterproofing", "asphalt"],
      values: [
        ...kilograms("1", "4", "5", "10", "15", "20", "25", "40", "50"),
        value("big-bag", ["Big bag", "Big bag", "كيس كبير (بيغ باغ)", "吨袋"], ["big bag", "jumbo bag", "ton bag", "tonne bag"]),
        value("bulk", ["In bulk", "En vrac", "سائب", "散装"], ["bulk", "vrac"]),
      ],
    },
    {
      id: "adhesive-class",
      under: ["mortars/tile-adhesive"],
      values: ["C1", "C2", "C2TE", "S1", "S2"].map((n) => value(n.toLowerCase(), [`Class ${n}`, `Classe ${n}`, `فئة ${n}`, `${n} 级`], [n, ...(n === "C2" ? ["c2t", "c2te", "c2tes1"] : n === "C1" ? ["c1t", "c1te"] : n === "S1" ? ["c2tes1", "c2s1"] : [])])),
    },
    {
      id: "mortar",
      under: ["mortars"],
      values: [
        value("plastering", ["For plastering", "Pour enduit", "للياسة", "抹灰用"], ["plaster", "plastering", "render", "enduit"], ["plaster of paris"]),
        value("block-joining", ["For laying blocks & bricks", "Pour montage de blocs et briques", "لبناء البلوك والطوب", "砌筑用"], ["block joining", "masonry", "bricklaying", "thin bed", "montage"]),
        value("polymer", ["Polymer-modified", "Modifié aux polymères", "معدل بالبوليمر", "聚合物改性"], ["polymer modified", "polymer cement", "polymer"]),
        value("non-shrink", ["Non-shrink", "Sans retrait", "غير قابل للانكماش", "无收缩"], ["non shrink", "nonshrink", "shrinkage free", "sans retrait"]),
        value("refractory", ["Refractory", "Réfractaire", "حراري", "耐火"], ["refractory", "refractaire", "fire resistant"]),
      ],
    },
    {
      id: "form",
      under: ["chemicals", "waterproofing/coatings", "mortars"],
      values: [
        value("powder", ["Powder", "Poudre", "مسحوق", "粉状"], ["powder", "poudre"]),
        value("liquid", ["Liquid", "Liquide", "سائل", "液体"], ["liquid", "liquide"]),
      ],
    },
    {
      id: "grain",
      under: ["aggregates"],
      values: ["0-2", "0-4", "0.5-4", "1-2", "2-4", "2-8", "4-10", "10-20", "20-40"].map((range) => {
        const [from, to] = range.split("-");
        return value(range, [`${from}–${to} mm grain`, `Granulométrie ${from}–${to} mm`, `حبيبات ${from}–${to} مم`, `粒径 ${from}–${to} 毫米`], [`${range}mm`, `${range} mm`, `${from}/${to}`]);
      }),
    },
    { id: "rebar-grade", under: ["structural-steel/rebar"], values: REBAR_GRADES },
    {
      id: "rebar-form",
      under: ["structural-steel/rebar"],
      values: [
        value("straight", ["Straight bars", "Barres droites", "قضبان مستقيمة", "直条"], ["straight", "barre droite", "barres droites"]),
        value("coiled", ["In coils", "En couronnes", "ملفوف", "盘卷"], ["coiled", "coil", "spooled", "couronne"]),
        value("fabricated", ["Cut & bent", "Façonné", "مقصوص ومثني", "加工成型"], ["fabricated", "cut and bent", "bent", "faconne", "faconnee"]),
        value("epoxy", ["Epoxy-coated", "Revêtu époxy", "مطلي بالإيبوكسي", "环氧涂层"], ["epoxy coated", "epoxy"]),
      ],
    },
    { id: "steel-grade", under: ["structural-steel", "scaffolding", "buildings"], values: ["Q235", "Q345", "Q355", "S235", "S355"].map((n) => value(n.toLowerCase(), n, [n, `${n}b`, `${n}jr`])).concat(standard("ASTM", "A36")) },
    {
      id: "profile",
      under: ["roofing"],
      values: [
        value("corrugated", ["Corrugated", "Ondulé", "مموج", "波纹"], ["corrugated", "ondule", "ondulee"]),
        value("trapezoidal", ["Trapezoidal", "Nervuré (trapézoïdal)", "شبه منحرف", "梯形"], ["trapezoidal", "ibr", "nervure", "nervuree", "bac acier"]),
        value("standing-seam", ["Standing seam", "Joint debout", "درز قائم", "直立锁边"], ["standing seam", "joint debout"]),
        value("bond", ["Bond tile", "Tuile Bond", "نمط Bond", "Bond 瓦型"], ["bond type", "bond tile", "bond"]),
        value("classic", ["Classic tile", "Tuile Classic", "نمط كلاسيكي", "经典瓦型"], ["classic", "classical"]),
        value("roman", ["Roman tile", "Tuile romane", "نمط روماني", "罗马瓦型"], ["roman", "romane"]),
        value("milano", ["Milano tile", "Tuile Milano", "نمط ميلانو", "米兰瓦型"], ["milano", "milan"]),
        value("spanish", ["Spanish tile", "Tuile canal", "نمط إسباني", "西班牙瓦型"], ["spanish", "tuile canal", "s tile"]),
      ],
    },
    {
      id: "core",
      under: ["panels/sandwich", "buildings", "doors-windows"],
      values: [
        value("eps", ["EPS core", "Âme EPS", "حشوة EPS", "EPS 芯材"], ["eps"]),
        value("xps", ["XPS core", "Âme XPS", "حشوة XPS", "XPS 芯材"], ["xps"]),
        value("pu", ["PU core", "Âme polyuréthane (PU)", "حشوة PU", "聚氨酯芯材"], ["pu", "polyurethane"]),
        value("pir", ["PIR core", "Âme PIR", "حشوة PIR", "PIR 芯材"], ["pir", "polyisocyanurate"]),
        value("rock-wool", ["Rock wool core", "Âme laine de roche", "حشوة صوف صخري", "岩棉芯材"], ["rock wool", "rockwool", "mineral wool", "laine de roche"]),
        value("glass-wool", ["Glass wool core", "Âme laine de verre", "حشوة صوف زجاجي", "玻璃棉芯材"], ["glass wool", "laine de verre"]),
        value("honeycomb", ["Honeycomb core", "Âme nid d’abeille", "حشوة خلية النحل", "蜂窝芯材"], ["honeycomb", "nid d'abeille", "nid d’abeille"]),
      ],
    },
    {
      id: "fire-class",
      under: ["insulation", "panels", "gypsum", "doors-windows/fire", "flooring/carpet"],
      values: ["A1", "A2", "B1", "B2"].map((n) => value(n.toLowerCase(), [`Fire class ${n}`, `Classe au feu ${n}`, `فئة مقاومة الحريق ${n}`, `${n} 级防火`], [n, `class ${n}`, `grade ${n}`, ...(n === "A1" ? ["non combustible", "incombustible"] : [])])),
    },
    {
      id: "insulation-form",
      under: ["insulation"],
      values: [
        value("board", ["Board or panel", "Panneau", "ألواح", "板状"], ["board", "panel", "slab", "sheet", "panneau", "plaque"]),
        value("roll", ["Roll or blanket", "Rouleau ou matelas", "لفائف أو بطانيات", "卷毡"], ["roll", "blanket", "batt", "rouleau", "matelas"]),
        value("pipe", ["For pipes", "Pour tuyaux", "للأنابيب", "管壳"], ["pipe", "tube", "pipe section", "coquille", "tuyau"]),
        value("loose", ["Loose or blown-in", "En vrac ou à souffler", "سائب أو منفوخ", "散棉或喷吹"], ["loose", "blown in", "blowing", "a souffler", "en vrac"]),
      ],
    },
    { id: "compressive", under: ["insulation"], values: figures(["# kPa strength", "Résistance # kPa", "مقاومة # كيلوباسكال", "抗压 # kPa"], ["kpa"], "150", "200", "250", "300", "350", "400", "500", "700") },
    { id: "density", under: ["insulation"], values: figures(["# kg/m³ density", "Densité # kg/m³", "كثافة # كغ/م³", "密度 # kg/m³"], ["kg/m3", "kg/m³", "kgm3", "k"], "16", "24", "32", "40", "48", "50", "60", "80", "100", "120", "140") },
    {
      id: "board-type",
      under: ["gypsum"],
      values: [
        value("perforated", ["Perforated", "Perforé", "مثقب", "穿孔"], ["perforated", "perforation", "perfore", "perforee"]),
        value("mineral-fiber", ["Mineral fiber", "Fibre minérale", "ألياف معدنية", "矿棉"], ["mineral fiber", "mineral fibre", "mineral wool", "fibre minerale"]),
        value("metal", ["Metal ceiling", "Plafond métallique", "سقف معدني", "金属天花"], ["metal ceiling", "aluminum ceiling", "aluminium ceiling", "steel ceiling", "aluminum", "aluminium", "plafond metallique"], ["aluminum foil"]),
        value("pvc-laminated", ["PVC-laminated", "Revêtu PVC", "مغلف بـ PVC", "PVC 覆膜"], ["pvc laminated", "vinyl laminated", "vinyl faced", "pvc gypsum"]),
        value("grg", ["Glass-reinforced gypsum (GRG)", "Staff (GRG)", "جبس مقوى بالألياف (GRG)", "GRG"], ["grg", "glass reinforced gypsum", "gfrg", "staff"]),
        value("stretch", ["Stretch ceiling", "Plafond tendu", "سقف مشدود", "软膜天花"], ["stretch ceiling", "plafond tendu"]),
        value("paper-faced", ["Paper-faced", "À parement papier", "مكسو بالورق", "纸面"], ["paper faced", "paper surface", "paperfaced"]),
      ],
    },
    {
      id: "building",
      under: ["buildings"],
      values: [
        value("warehouse", ["Warehouse", "Entrepôt", "مستودع", "仓库"], ["warehouse", "entrepot", "storage building"]),
        value("workshop", ["Workshop or factory", "Atelier ou usine", "ورشة أو مصنع", "车间或厂房"], ["workshop", "factory", "factories", "atelier", "usine"]),
        value("hangar", ["Hangar", "Hangar", "حظيرة طائرات", "机库"], ["hangar"]),
        value("house", ["House or villa", "Maison ou villa", "منزل أو فيلا", "住宅或别墅"], ["house", "home", "villa", "residential", "log cabin", "wood cabin", "wooden cabin", "garden cabin", "maison", "chalet"], ["poultry house", "chicken house", "hen house", "green house"]),
        value("apartment", ["Apartments", "Appartements", "شقق", "公寓"], ["apartment", "appartement"]),
        value("hotel", ["Hotel or resort", "Hôtel ou complexe touristique", "فندق أو منتجع", "酒店或度假村"], ["hotel", "resort"]),
        value("office", ["Office", "Bureau", "مكتب", "办公室"], ["office", "bureau"]),
        value("camp", ["Site camp or dormitory", "Base vie ou dortoir", "سكن العمال", "工地营房或宿舍"], ["camp", "dormitory", "accommodation", "labor", "labour", "base vie", "bases vie", "dortoir"]),
        value("shop", ["Shop or café", "Boutique ou café", "متجر أو مقهى", "商铺或咖啡店"], ["shop", "store", "cafe", "coffee", "restaurant", "supermarket", "boutique"]),
        value("school", ["School", "École", "مدرسة", "学校"], ["school", "classroom", "ecole"]),
        value("clinic", ["Clinic or hospital", "Clinique ou hôpital", "عيادة أو مستشفى", "诊所或医院"], ["clinic", "hospital", "clinique", "hopital"]),
        value("sports", ["Sports hall", "Salle de sport", "صالة رياضية", "体育馆"], ["sports hall", "stadium", "gymnasium", "salle de sport"]),
        value("farm", ["Farm building", "Bâtiment agricole", "مبنى زراعي", "农用建筑"], ["farm", "poultry", "chicken house", "livestock", "barn", "agricultural", "agricole"]),
        value("carport", ["Garage or carport", "Garage ou abri voiture", "كراج أو مظلة سيارات", "车库或车棚"], ["garage", "carport", "abri voiture"]),
        value("toilet", ["Toilet block", "Sanitaires", "دورات مياه", "厕所"], ["toilet", "sanitaire"]),
      ],
    },
    {
      id: "structure",
      under: ["buildings"],
      values: [
        value("peb", ["Pre-engineered (PEB)", "Préfabriqué en usine (PEB)", "مسبق الهندسة (PEB)", "预工程（PEB）"], ["peb", "pre engineered", "preengineered"]),
        value("light-steel", ["Light steel frame", "Ossature en acier léger", "هيكل فولاذي خفيف", "轻钢结构"], ["light steel", "light gauge", "lgs", "lsf", "acier leger"]),
        value("steel-frame", ["Steel frame", "Ossature métallique", "هيكل فولاذي", "钢框架"], ["steel frame", "steel framed", "ossature metallique"]),
        value("large-span", ["Large span", "Grande portée", "بحور واسعة", "大跨度"], ["large span", "long span", "wide span", "clear span", "grande portee"]),
        value("space-frame", ["Space frame", "Structure spatiale", "هيكل فراغي", "网架结构"], ["space frame", "structure spatiale"]),
        value("high-rise", ["High-rise", "Grande hauteur", "مبانٍ عالية", "高层"], ["high rise", "multi storey", "multi story", "multistorey", "multistory", "multi floor", "grande hauteur"]),
        value("sandwich", ["Sandwich panel walls", "Murs en panneaux sandwich", "جدران ساندويتش", "夹芯板墙体"], ["sandwich panel", "sandwich", "panneau sandwich", "panneaux sandwich"]),
        value("wood", ["Timber frame", "Ossature bois", "هيكل خشبي", "木结构"], ["wooden house", "wood house", "timber frame", "log house", "log cabin", "ossature bois", "chalet en bois", "chalet bois"]),
      ],
    },
    {
      id: "house",
      under: ["buildings/houses", "buildings/container"],
      values: [
        value("expandable", ["Expandable", "Extensible", "قابل للتوسيع", "可扩展"], ["expandable", "extendable", "extensible"]),
        value("folding", ["Folding", "Pliable", "قابل للطي", "折叠式"], ["folding", "foldable", "fold out", "pliable"]),
        value("flat-pack", ["Flat pack", "En kit (flat pack)", "مفكك (Flat pack)", "打包箱"], ["flat pack", "flatpack", "en kit"]),
        value("detachable", ["Detachable", "Démontable", "قابل للفك", "可拆装"], ["detachable", "demountable", "demontable", "assembled"]),
        value("capsule", ["Capsule", "Capsule", "كبسولة", "太空舱"], ["capsule"]),
        value("modular", ["Modular", "Modulaire", "وحدات تركيبية", "模块化"], ["modular", "modulaire"]),
        value("tiny", ["Tiny house", "Mini-maison (tiny house)", "منزل صغير", "小型屋"], ["tiny"]),
        value("a-frame", ["A-frame", "Maison en A", "على شكل A", "A 字形"], ["a frame", "maison en a"]),
        value("mobile", ["Mobile or portable", "Mobile", "متنقل", "移动式"], ["mobile", "portable", "movable", "on wheels"]),
        value("granny-flat", ["Granny flat or studio", "Studio de jardin", "استوديو أو ملحق سكني", "单间附属房"], ["granny flat", "studio"]),
        value("two-storey", ["Two storeys", "À étage (R+1)", "طابقان", "两层"], ["two storey", "two story", "2 story", "2 storey", "double storey", "double story", "two floor", "2 floor", "r+1"]),
      ],
    },
    {
      id: "bedrooms",
      under: ["buildings"],
      values: [
        value("1", ["1 bedroom", "1 chambre", "غرفة نوم واحدة", "1 间卧室"], ["1 bedroom", "1bedroom", "one bedroom", "1 chambre"]),
        ...["2", "3", "4", "5"].map((n, i) =>
          value(n, [`${n} bedrooms`, `${n} chambres`, `${n} غرف نوم`, `${n} 间卧室`], [`${n} bedroom`, `${n}bedroom`, `${["two", "three", "four", "five"][i]} bedroom`, `${n} chambre`, `${n} bed room`, `t${Number(n) + 1}`]),
        ),
      ],
    },
    { id: "container-length", under: ["buildings"], values: figures(["# ft long", "Longueur # pieds", "طول # قدم", "# 英尺长"], ["ft", "feet", "foot", "pieds"], "10", "20", "30", "40") },
    {
      id: "opening",
      under: ["doors-windows"],
      values: [
        value("sliding", ["Sliding", "Coulissant", "منزلق", "推拉"], ["sliding", "slide", "lift and slide", "coulissant", "coulissante", "corredera"]),
        value("folding", ["Bi-fold, folding", "Pliant (accordéon)", "قابل للطي", "折叠"], ["bi fold", "bifold", "folding", "foldable", "pliante", "accordeon"]),
        value("swing", ["Hinged (swing)", "Battant", "مفصلي", "平开"], ["swing", "hinged", "battant", "battante", "casement"]),
        value("tilt-turn", ["Tilt & turn", "Oscillo-battant", "قلاب ومفصلي", "内开内倒"], ["tilt and turn", "tilt & turn", "tilt turn", "oscillo battant", "oscillo battante"]),
        value("awning", ["Awning or top-hung", "À soufflet ou à l’italienne", "علوي المفصل", "上悬"], ["awning", "top hung", "a soufflet", "a l'italienne"]),
        value("hung", ["Single or double hung", "À guillotine", "رفع عمودي", "上下提拉"], ["double hung", "single hung", "guillotine"]),
        value("fixed", ["Fixed", "Fixe", "ثابت", "固定"], ["fixed", "picture window", "fixe"]),
        value("pivot", ["Pivot", "Pivotant", "محوري", "轴转"], ["pivot", "pivoting", "pivotant", "pivotante"]),
        value("roll-up", ["Roll-up", "Enroulable", "لفّاف", "卷帘"], ["roll up", "rolling", "roller shutter", "rideau", "enroulable", "volet roulant", "volets roulants"]),
        value("sectional", ["Sectional", "Sectionnel", "مقطعي", "分节式"], ["sectional", "sectionnelle"]),
        value("automatic", ["Automatic", "Motorisé", "أوتوماتيكي", "自动"], ["automatic", "motorized", "motorised", "electric", "remote control", "motorise", "motorisee", "automatique"]),
        value("high-speed", ["High speed", "Rapide", "سريع", "快速"], ["high speed", "rapid", "fast", "rapide"]),
        value("french", ["French door", "Porte-fenêtre", "باب فرنسي", "法式门"], ["french door", "porte fenetre", "portes fenetres"]),
      ],
    },
    {
      id: "glazing",
      under: ["doors-windows", "sanitary/showers", "stairs/railings"],
      values: [
        value("tempered", ["Tempered glass", "Verre trempé", "زجاج مقسّى", "钢化玻璃"], ["tempered", "toughened", "securit", "verre trempe"]),
        value("laminated", ["Laminated glass", "Verre feuilleté", "زجاج مغلف (لامينيت)", "夹层玻璃"], ["laminated glass", "pvb", "sgp", "verre feuillete"]),
        value("double", ["Double glazed (insulated)", "Double vitrage", "زجاج مزدوج عازل", "双层中空玻璃"], ["double glazed", "double glazing", "double glass", "insulated glass", "insulating glass", "igu", "double vitrage"]),
        value("triple", ["Triple glazed", "Triple vitrage", "زجاج ثلاثي", "三层玻璃"], ["triple glazed", "triple glazing", "triple vitrage"]),
        value("low-e", ["Low-E glass", "Faible émissivité (Low-E)", "زجاج منخفض الانبعاث (Low-E)", "低辐射（Low-E）玻璃"], ["low e", "low-e", "lowe", "faible emissivite"]),
        value("low-iron", ["Low-iron (extra clear)", "Extra-clair", "شديد الصفاء", "超白玻璃"], ["low iron", "ultra clear", "extra clear", "extra clair"]),
        value("reflective", ["Reflective glass", "Verre réfléchissant", "زجاج عاكس", "反射玻璃"], ["reflective", "reflechissant"]),
        value("tinted", ["Tinted glass", "Verre teinté", "زجاج ملون", "有色玻璃"], ["tinted", "teinte"]),
        value("bulletproof", ["Bulletproof", "Pare-balles", "مضاد للرصاص", "防弹"], ["bulletproof", "bullet proof", "bullet resistant", "ballistic", "pare balles"]),
      ],
    },
    {
      id: "hardware",
      under: ["doors-windows/hardware"],
      values: [
        value("handles", ["Handles & knobs", "Poignées", "مقابض", "拉手"], ["handle", "knob", "poignee"]),
        value("hinges", ["Hinges", "Charnières et paumelles", "مفصلات", "合页铰链"], ["hinge", "charniere", "paumelle"]),
        value("locks", ["Locks & cylinders", "Serrures et cylindres", "أقفال وأسطوانات", "门锁与锁芯"], ["lock", "cylinder", "latch", "serrure", "cylindre"]),
        value("closers", ["Door closers", "Ferme-portes", "رادّات الأبواب", "闭门器"], ["closer", "ferme porte", "ferme portes"]),
        value("rollers", ["Rollers & tracks", "Galets et rails", "عجلات ومسارات", "滑轮与导轨"], ["roller", "track", "rail", "galet"]),
        value("screens", ["Insect screens", "Moustiquaires", "شبكات الحشرات", "纱窗"], ["screen", "mosquito net", "moustiquaire"]),
        value("seals", ["Seals", "Joints", "جوانات", "密封条"], ["seal", "seal strip", "weatherstrip", "weather strip", "joint"]),
        value("panic", ["Panic bars", "Barres antipanique", "قضبان الهروب", "推杠锁"], ["panic", "exit device", "antipanique"]),
      ],
    },
    {
      id: "install",
      under: ["flooring", "waterproofing", "panels/wall-panels"],
      values: [
        value("click", ["Click lock", "À clipser", "نظام كليك", "锁扣"], ["click", "clic", "click lock", "clipsable", "a clipser", "unilin", "uniclic"]),
        value("tongue-groove", ["Tongue & groove", "Rainure et languette", "لسان ومجرى", "企口"], ["tongue and groove", "tongue & groove", "t&g", "rainure et languette"]),
        value("glue-down", ["Glue-down", "À coller", "يثبت بالغراء", "胶粘"], ["glue down", "dry back", "dryback", "a coller"]),
        value("loose-lay", ["Loose lay", "Pose libre", "يوضع دون تثبيت", "免胶自铺"], ["loose lay", "pose libre"]),
        value("floating", ["Floating", "Pose flottante", "تركيب عائم", "悬浮铺装"], ["floating", "flottant", "flottante"]),
        value("interlocking", ["Interlocking", "Emboîtable", "متداخل", "拼接"], ["interlocking", "interlock", "puzzle", "emboitable"]),
        value("torch-on", ["Torch-on", "À souder au chalumeau", "يلحم باللهب", "热熔"], ["torch on", "torch down", "torch applied", "torched", "chalumeau"]),
        value("liquid", ["Liquid applied", "Application liquide", "يطبق سائلاً", "液体涂刷"], ["liquid", "liquid applied", "brush on", "spray applied", "liquide"]),
      ],
    },
    {
      id: "floor-format",
      under: ["vinyl", "laminate", "wood", "rubber", "decking", "carpet"].map((kind) => `flooring/${kind}`),
      values: [
        value("plank", ["Plank", "Lame", "ألواح طولية", "长条板"], ["plank", "lame"]),
        value("tile", ["Tile", "Dalle ou carreau", "بلاطات", "方块"], ["tile", "dalle", "carreau", "carreaux"]),
        value("roll", ["Roll", "Rouleau", "لفائف", "卷材"], ["roll", "sheet", "rouleau"]),
        value("herringbone", ["Herringbone", "Bâtons rompus", "نمط متعرج (هيرنجبون)", "人字拼"], ["herringbone", "fishbone", "baton rompu", "batons rompus"]),
        value("chevron", ["Chevron", "Point de Hongrie", "شيفرون", "鱼骨拼"], ["chevron", "point de hongrie"]),
        value("wide", ["Wide plank", "Lame large", "ألواح عريضة", "宽板"], ["wide plank", "extra wide", "lame large", "lames larges"]),
      ],
    },
    { id: "wear", under: ["flooring/laminate"], values: ["AC1", "AC2", "AC3", "AC4", "AC5"].map((n) => value(n.toLowerCase(), [`${n} wear class`, `Classe d’usure ${n}`, `فئة التآكل ${n}`, `耐磨等级 ${n}`], [n])) },
    {
      id: "emission",
      under: ["flooring", "panels", "timber", "doors-windows/interior"],
      values: ["E0", "E1", "E2"].map((n) => value(n.toLowerCase(), [`${n} formaldehyde class`, `Formaldéhyde ${n}`, `فئة الفورمالديهايد ${n}`, `甲醛 ${n} 级`], [n])).concat(value("carb-p2", "CARB P2", ["carb", "carb p2", "carb2"])),
    },
    {
      id: "decking-build",
      under: ["flooring/decking"],
      values: [
        value("hollow", ["Hollow boards", "Lames alvéolaires", "ألواح مفرغة", "空心"], ["hollow", "alveolaire"]),
        value("solid", ["Solid boards", "Lames pleines", "ألواح مصمتة", "实心"], ["solid", "pleine"], ["solid wood"]),
        value("co-extruded", ["Co-extruded (capped)", "Coextrudé", "مبثوق مشترك", "共挤"], ["co extruded", "co extrusion", "coextruded", "capped", "coextrude"]),
        value("diy", ["DIY deck tiles", "Dalles à clipser", "بلاطات تركيب ذاتي", "DIY 拼装"], ["diy", "deck tile"]),
      ],
    },
    {
      id: "floor-accessory",
      under: ["flooring/accessories"],
      values: [
        value("spacers", ["Tile spacers", "Croisillons", "فواصل البلاط", "瓷砖十字架"], ["spacer", "croisillon"]),
        value("leveling", ["Tile leveling systems", "Croisillons autonivelants", "أنظمة تسوية البلاط", "瓷砖找平器"], ["leveling", "levelling", "autonivelant", "autonivelants"]),
        value("trims", ["Tile trims & profiles", "Profilés et baguettes", "زوايا وحليات البلاط", "收边条"], ["trim", "edge", "profile", "transition strip", "baguette", "quart de rond"]),
        value("skirting", ["Skirting boards", "Plinthes", "وزرات", "踢脚线"], ["skirting", "baseboard", "plinthe"]),
        value("nosing", ["Stair nosings", "Nez de marche", "حواف الدرج", "楼梯防滑条"], ["stair nosing", "nosing", "nez de marche"]),
        value("pedestals", ["Pedestals", "Plots réglables", "قواعد قابلة للتعديل", "支撑器"], ["pedestal", "plot reglable", "plots reglables"]),
        value("underlayment", ["Underlayment", "Sous-couche", "طبقة تحتية", "地垫"], ["underlayment", "underlay", "sous couche"]),
        value("clips", ["Decking clips", "Clips de terrasse", "مشابك التراس", "地板扣件"], ["clip"]),
      ],
    },
    {
      id: "stone-form",
      under: ["stone", "flooring/sintered-stone"],
      values: [
        value("slab", ["Slabs", "Tranches", "ألواح كبيرة", "大板"], ["slab", "tranche"]),
        value("tile", ["Tiles", "Carreaux et dalles", "بلاط", "规格板"], ["tile", "carreau", "carreaux", "dalle"]),
        value("countertop", ["Countertops", "Plans de travail", "أسطح العمل", "台面"], ["countertop", "worktop", "kitchen top", "vanity top", "plan de travail", "plans de travail"]),
        value("block", ["Rough blocks", "Blocs bruts", "كتل خام", "荒料"], ["block", "bloc"]),
        value("paving", ["Paving", "Pavage", "رصف", "铺路石"], ["paving", "paver", "cobble", "cobblestone", "pave", "pavage"]),
        value("cladding", ["Wall cladding", "Parement", "تكسية جدران", "墙面石材"], ["cladding", "wall panel", "ledger", "parement"]),
      ],
    },
    {
      id: "masonry-build",
      under: ["masonry"],
      values: [
        value("hollow", ["Hollow", "Creux", "مفرغ", "空心"], ["hollow", "creux"]),
        value("solid", ["Solid", "Plein", "مصمت", "实心"], ["solid", "plein"]),
        value("interlocking", ["Interlocking", "Autobloquant", "متداخل", "联锁"], ["interlocking", "interlock", "autobloquant", "autobloquants"]),
        value("antique", ["Antique or reclaimed", "Ancien ou de récupération", "عتيق أو معاد استخدامه", "仿古或旧砖"], ["antique", "reclaimed", "old brick", "ancien", "ancienne"]),
      ],
    },
    {
      id: "geotextile",
      under: ["geosynthetics"],
      values: [
        value("nonwoven", ["Nonwoven", "Non tissé", "غير منسوج", "无纺"], ["nonwoven", "non woven", "non tisse"]),
        value("woven", ["Woven", "Tissé", "منسوج", "机织"], ["woven", "tisse"], ["non woven", "non tisse"]),
        value("needle-punched", ["Needle-punched", "Aiguilleté", "مثقب بالإبر", "针刺"], ["needle punched", "needle punch", "aiguillete"]),
        value("filament", ["Long filament", "Filaments continus", "شعيرات طويلة", "长丝"], ["filament", "long fiber", "long fibre"]),
        value("smooth", ["Smooth surface", "Surface lisse", "سطح أملس", "光面"], ["smooth", "lisse"]),
        value("textured", ["Textured surface", "Surface texturée", "سطح خشن", "糙面"], ["textured", "rough surface", "texture", "texturee"]),
        value("composite", ["Composite", "Composite", "مركب", "复合"], ["composite"]),
        value("uniaxial", ["Uniaxial", "Uniaxiale", "أحادي المحور", "单向"], ["uniaxial", "uniaxiale"]),
        value("biaxial", ["Biaxial", "Biaxiale", "ثنائي المحور", "双向"], ["biaxial", "biaxiale"]),
        value("triaxial", ["Triaxial", "Triaxiale", "ثلاثي المحور", "三向"], ["triaxial", "triaxiale"]),
      ],
    },
    { id: "grammage", under: ["geosynthetics", "flooring/carpet"], values: figures("# g/m²", ["gsm", "g/m2", "g/m²", "g"], "100", "120", "150", "200", "250", "300", "400", "500", "600", "800", "1000") },
    { id: "tensile", under: ["geosynthetics/geogrids"], values: figures(["# kN/m strength", "Résistance # kN/m", "مقاومة # كيلونيوتن/م", "抗拉 # kN/m"], ["kn/m", "kn", "knm"], "20", "30", "40", "50", "80", "100", "120") },
    {
      id: "mount",
      under: ["sanitary"],
      values: [
        value("wall", ["Wall-mounted", "Suspendu ou mural", "معلق على الجدار", "壁挂式"], ["wall mounted", "wall mount", "wall hung", "suspendu", "suspendue", "mural", "murale"]),
        value("freestanding", ["Freestanding or pedestal", "Sur pied ou en îlot", "قائم بذاته", "独立式"], ["freestanding", "free standing", "pedestal", "floor standing", "floor mounted", "ilot", "sur pied", "sur colonne"]),
        value("countertop", ["Countertop", "À poser", "فوق السطح", "台上式"], ["countertop", "counter top", "above counter", "vessel", "a poser"]),
        value("undermount", ["Undermount", "Sous plan", "تحت السطح", "台下式"], ["undermount", "under counter", "undercounter", "sous plan"]),
        value("deck", ["Deck-mounted", "Sur gorge", "مثبت على السطح", "台面安装"], ["deck mounted", "deck mount", "sur gorge"]),
        value("concealed", ["Concealed", "Encastré", "مخفي داخل الجدار", "暗装"], ["concealed", "in wall", "recessed", "encastre", "encastree"]),
      ],
    },
    {
      id: "faucet",
      under: ["sanitary/faucets", "sanitary/showers"],
      values: [
        value("basin", ["For washbasins", "Pour lavabo", "للمغسلة", "面盆用"], ["basin", "bathroom sink", "lavabo", "vasque", "bathroom faucet"]),
        value("kitchen", ["For kitchen sinks", "Pour évier", "لحوض المطبخ", "厨房用"], ["kitchen", "evier", "cuisine"]),
        value("bath", ["For bathtubs", "Pour baignoire", "لحوض الاستحمام", "浴缸用"], ["bathtub", "bath", "baignoire"]),
        value("shower", ["For showers", "Pour douche", "للدُش", "淋浴用"], ["shower", "douche"], [
          ...SHOWER_GLASS, ...followed("shower", "enclosure", "tray", "cabin", "room", "base"), "cabine de douche", "cabines de douche", "receveur de douche",
        ]),
        value("single", ["Single handle", "Monocommande", "ذراع واحد", "单把"], ["single handle", "single lever", "single hole", "mitigeur", "monotrou"]),
        value("dual", ["Two handles", "Mélangeur à deux poignées", "ذراعان", "双把"], ["dual handle", "double handle", "two handle", "melangeur"]),
        value("pull-out", ["Pull-out spray", "Douchette extractible", "رأس قابل للسحب", "抽拉式"], ["pull out", "pull down", "douchette", "extractible"]),
        value("sensor", ["Touchless (sensor)", "Automatique (infrarouge)", "بمستشعر دون لمس", "感应式"], ["sensor", "touchless", "infrared", "automatic", "infrarouge"]),
        value("waterfall", ["Waterfall", "Cascade", "شلال", "瀑布式"], ["waterfall", "cascade"]),
        value("thermostatic", ["Thermostatic", "Thermostatique", "ثرموستاتي", "恒温"], ["thermostatic", "thermostatique"]),
      ],
    },
    {
      id: "toilet",
      under: ["sanitary/toilets"],
      values: [
        value("one-piece", ["One-piece", "Monobloc", "قطعة واحدة", "连体式"], ["one piece", "monobloc"]),
        value("two-piece", ["Two-piece", "Deux pièces", "قطعتان", "分体式"], ["two piece", "2 piece"]),
        value("bidet", ["With bidet", "Avec bidet", "مع شطاف", "带冲洗"], ["bidet"]),
        value("squat", ["Squat toilet", "WC à la turque", "مرحاض أرضي", "蹲便器"], ["squat", "squatting", "turque"]),
        value("rimless", ["Rimless", "Sans bride", "بدون حافة", "无边冲水"], ["rimless", "sans bride"]),
      ],
    },
    {
      id: "bowl",
      under: ["sanitary/kitchen-sinks", "sanitary/basins", "sanitary/vanities"],
      values: [
        value("single", ["Single bowl", "1 bac", "حوض واحد", "单槽"], ["single bowl", "single sink", "single basin", "1 bac", "un bac"]),
        value("double", ["Double bowl", "2 bacs", "حوضان", "双槽"], ["double bowl", "double sink", "double basin", "2 bacs", "double vasque"]),
      ],
    },
    {
      id: "scaffold",
      under: ["scaffolding"],
      values: [
        value("frame", ["Frame scaffolding", "Échafaudage à cadres", "سقالات إطارية", "门式脚手架"], ["frame scaffold", "frame scaffolding", "h frame", "walk through", "door frame", "a cadres"]),
        value("ringlock", ["Ringlock", "Multidirectionnel (Ringlock)", "رينغ لوك", "盘扣式"], ["ringlock", "ring lock", "layher", "multidirectionnel"]),
        value("cuplock", ["Cuplock", "Cuplock", "كب لوك", "碗扣式"], ["cuplock", "cup lock"]),
        value("kwikstage", ["Kwikstage", "Kwikstage", "كويك ستيج", "快装式（Kwikstage）"], ["kwikstage", "quickstage"]),
        value("folding", ["Folding", "Pliable", "قابل للطي", "折叠式"], ["folding", "foldable", "pliable", "pliante"]),
        value("mobile", ["Mobile tower", "Échafaudage roulant", "برج متحرك", "移动式"], ["mobile", "rolling", "scaffold tower", "roulant"]),
        value("lift", ["Electric lift", "Échafaudage élévateur", "سقالة كهربائية", "电动升降"], ["electric", "lift", "elevateur"]),
        value("telescopic", ["Telescopic", "Télescopique", "تلسكوبي", "伸缩式"], ["telescopic", "telescoping", "telescopique"]),
        value("step", ["Step ladder", "Escabeau", "سلم مزدوج", "人字梯"], ["step ladder", "stepladder", "step stool", "escabeau", "escabeaux"]),
        value("extension", ["Extension ladder", "Échelle coulissante", "سلم قابل للمد", "延伸梯"], ["extension ladder", "echelle coulissante"]),
      ],
    },
    { id: "load", under: ["scaffolding"], values: figures(["# kg load", "Charge # kg", "حمولة # كغ", "承重 # 公斤"], ["kg"], "150", "300", "400", "500", "800") },
    {
      id: "formwork",
      under: ["scaffolding/formwork"],
      values: [
        value("column", ["For columns", "Pour poteaux", "للأعمدة", "柱模"], ["column", "poteau"]),
        value("wall", ["For walls", "Pour murs", "للجدران", "墙模"], ["wall", "mur"]),
        value("slab", ["For slabs", "Pour dalles", "للبلاطات الخرسانية", "楼板模板"], ["slab", "dalle", "ceiling"]),
        value("h20", ["H20 beams", "Poutrelles H20", "عوارض H20", "H20 木工字梁"], ["h20"]),
        value("reusable", ["Reusable", "Réutilisable", "قابل لإعادة الاستخدام", "可重复使用"], ["reusable", "reutilisable"]),
      ],
    },
    {
      id: "automation",
      under: ["equipment"],
      values: [
        value("automatic", ["Automatic", "Automatique", "آلي", "全自动"], ["automatic", "fully automatic", "full automatic", "automatique"], ["semi automatic", "semi automatique"]),
        value("semi-automatic", ["Semi-automatic", "Semi-automatique", "نصف آلي", "半自动"], ["semi automatic", "semi automatique"]),
        value("manual", ["Manual", "Manuel", "يدوي", "手动"], ["manual", "manuel", "manuelle"]),
        value("mobile", ["Mobile", "Mobile", "متنقل", "移动式"], ["mobile", "portable"]),
      ],
    },
    {
      id: "standard",
      values: [
        standard("ASTM", "C150"), value("en-197-1", "EN 197-1", ["en 197", "en197"]), standard("ASTM", "C1396"), value("as-2047", "AS 2047", ["as 2047", "as2047", "as/nzs 2047", "as/nzs2047"]), value("as-nzs-2208", "AS/NZS 2208", ["as/nzs 2208", "as/nzs2208"]),
        value("nfrc", "NFRC", ["nfrc"]), value("bs-476", "BS 476", ["bs 476", "bs476"]), value("gri-gm13", "GRI-GM13", ["gm13", "gri gm13"]), value("gri-gm17", "GRI-GM17", ["gm17", "gri gm17"]),
        value("bs-1139", "BS 1139", ["bs 1139", "bs1139"]), value("en-1004", "EN 1004", ["en 1004", "en1004"]), value("en-12811", "EN 12811", ["en 12811", "en12811"]),
      ],
    },
  ],
};
