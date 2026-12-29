import {
  formChips, formTypes, grade, standard, type, value, wordsOf,
  GALVANIZED, NICKEL_WORDS, STAINLESS_GRADES, STAINLESS_PHRASES, STAINLESS_SERIES, STAINLESS_WORDS,
  type CategoryFilterTree, type FilterNode,
} from "./build";
import { ALUMINUM_GRADES, ALUMINUM_SERIES, BRASS, BRONZE, COPPER, NICKEL, TEMPERS, TITANIUM } from "./grades";
import { DRAWINGS, FABRICATION, features, finishes, materials, shapes, REBAR_GRADES, TOLERANCES, uses } from "./shared";
import { FLANGE_TYPES } from "./valves";

/* ---------------------------------- Grades ---------------------------------- */

const STRUCTURAL = [
  grade("A36", "sa36"), grade("Q195"), grade("Q235", "q235a", "q235b"), grade("Q345", "q345b"), grade("Q355", "q355b"),
  grade("S235JR", "s235"), grade("S275JR", "s275"), grade("S355JR", "s355"), grade("S355J2"), grade("SS400"), grade("ST37"), grade("ST52"),
];
const SHEET = [
  "DC01", "DC03", "DC04", "SPCC", "SPCD", "SPCE", "DX51D", "DX52D", "DX53D", "SGCC", "SGCH", "CGCC", "S350GD", "S550GD", "G550",
].map((name) => grade(name));
const HIGH_STRENGTH = [
  grade("A514"), grade("A572"), grade("S420"), grade("S460"), grade("Q460"), grade("Q550"),
  grade("S690QL", "s690"), grade("Q690", "q690d"), grade("S700MC"), grade("S890QL", "s890"), grade("Q890"), grade("S960QL", "s960"),
];
const PRESSURE = [
  grade("A387"), grade("A515"), grade("A516", "sa516"), grade("P235GH"), grade("P265GH"), grade("P295GH"), grade("P355GH"), grade("Q245R"), grade("Q345R"),
];
const SHIP = ["AH32", "AH36", "DH32", "DH36", "EH32", "EH36", "FH32", "FH36"].map((name) => grade(name));
const WEATHERING = [
  grade("Corten A", "cor-ten a"), grade("Corten B", "cor-ten b"), grade("A588"), grade("A606"),
  grade("S355J0W"), grade("S355J2W"), grade("S355J2WP"), grade("Q235NH"), grade("Q355NH"), grade("SPA-H"),
];
const ENGINEERING = [
  grade("C20 (1020, S20C)"), grade("C45 (1045, S45C)", "ck45", "c45e"), grade("1018"), grade("12L14"), grade("16MnCr5"),
  grade("20Cr"), grade("20CrMnTi"), grade("40Cr (5140)", "41cr4"), grade("42CrMo4 (4140, SCM440)", "42crmo", "1.7225"),
  grade("34CrNiMo6 (4340)", "40crnimo"), grade("8620", "20nicrmo2"),
];
const BEARING = grade("100Cr6 (52100, GCr15, SUJ2)");
const SPRING = [
  grade("51CrV4", "50crva"), grade("60Si2Mn"), grade("65Mn"), grade("C67S (CK67)"), grade("C75S (CK75, 1075)"), grade("SK5"), grade("1095"),
];
const TOOL = [
  grade("D2 (1.2379, SKD11)"), grade("H13 (1.2344, SKD61)"), grade("P20 (1.2311)"), grade("718H (1.2738)"), grade("Cr12MoV"),
  grade("A2"), grade("D3 (1.2080)"), grade("M2 (1.3343)", "skh51", "skh9"), grade("S136 (1.2083)"), grade("NAK80"), grade("1.2316"), grade("1.2714"),
];
/** Grades that make a steel special. Next to the word "steel" the short names count too. */
const ALLOY = ENGINEERING.slice(4);
const SPECIAL = [BEARING, ...SPRING, ...TOOL];

/** Grades nobody mistakes for a size: they name steel, or a kind of it, without the word. */
const named = (grades: { terms: string[] }[]) => wordsOf(grades).filter((word) => /[a-z]/i.test(word) && word.length > 3);

const REFRACTORY = [
  grade("Mo1"), grade("TZM"), grade("Mo-La", "mola"), grade("MoRe47 (Mo-47Re)", "more47.5", "more 47", "more 47.5", "mo-47.5re"),
  grade("Nb1 (R04200)"), grade("Nb2 (R04210)"), grade("C103 (Nb-10Hf-1Ti)", "c-103"),
  grade("Ta1 (R05200)"), grade("Ta2 (R05400)"), grade("Ta-2.5W (R05252)", "ta2.5w"), grade("Ta-10W", "ta10w"),
  grade("W1"), grade("WNiFe", "w-ni-fe"), grade("WCu", "w-cu"),
];

/* ----------------------------- Types under a metal ----------------------------- */

const REFRACTORY_METALS = [
  type("tungsten", ["Tungsten", "Tungstène", "التنغستن", "钨"], { terms: ["tungsten", "tungstene", "wolfram", "wnife"], except: ["tungsten carbide", "carbure de tungstene"] }),
  type("molybdenum", ["Molybdenum", "Molybdène", "الموليبدينوم", "钼"], {
    terms: ["molybdenum", "molybdene", "tzm"],
    except: ["chrome molybdenum", "chromium molybdenum", "nickel molybdenum"],
  }),
  type("molybdenum-rhenium", ["Molybdenum-rhenium (MoRe)", "Molybdène-rhénium (MoRe)", "موليبدينوم-رينيوم (MoRe)", "钼铼合金（MoRe）"], {
    terms: ["molybdenum rhenium", "molybdenum/rhenium", "molybdene rhenium", "more41", "more47", "more 47", "more47.5", "mo-re", "mo-47re", "mo-47.5re"],
  }),
  type("niobium", ["Niobium", "Niobium", "النيوبيوم", "铌"], { terms: ["niobium", "columbium", "r04200", "r04210"] }),
  type("tantalum", ["Tantalum", "Tantale", "التنتالوم", "钽"], { terms: ["tantalum", "tantale", "r05200", "r05252", "r05400"] }),
  type("rhenium", ["Rhenium", "Rhénium", "الرينيوم", "铼"], { terms: ["rhenium"] }),
];

/** Names with a form after them, because "zinc coated" or "lead time" are not products. */
const withForm = (...metals: string[]) =>
  metals.flatMap((metal) => ["ingot", "metal", "alloy", "sheet", "plate", "bar", "wire", "strip", "foil", "powder", "anode"].map((form) => `${metal} ${form}`));
const OTHER_METALS = [
  type("zinc", ["Zinc", "Zinc", "الزنك", "锌"], { terms: [...withForm("zinc"), "zinc based alloy", "zinc diecasting alloy", "zinc die casting alloy", "zamak", "lingot de zinc", "lingots de zinc"] }),
  type("tin", ["Tin & solder", "Étain et soudure", "القصدير واللحام", "锡与焊料"], { terms: [...withForm("tin"), "pure tin", "solder", "etain"] }),
  type("lead", ["Lead", "Plomb", "الرصاص", "铅"], { terms: [...withForm("lead"), "pure lead", "refined lead", "plomb"] }),
  type("magnesium", ["Magnesium", "Magnésium", "المغنيسيوم", "镁"], {
    terms: [...withForm("magnesium"), "az31b", "az61", "az91d", "zk60", "we43"],
    except: ["zinc magnesium"],
  }),
  type("zirconium", ["Zirconium", "Zirconium", "الزركونيوم", "锆"], { terms: ["zirconium", "zircaloy", "zr702", "r60702", "zr705", "r60705"] }),
  type("silicon", ["Silicon metal", "Silicium métal", "معدن السيليكون", "金属硅"], { terms: ["silicon metal", "metal silicon", "metallic silicon", "silicon ingot", "silicium metal"] }),
  type("manganese", ["Manganese", "Manganèse", "المنغنيز", "锰"], { terms: ["manganese metal", "manganese ingot", "manganese flake", "manganese alloy", "electrolytic manganese"] }),
  type("antimony", ["Antimony", "Antimoine", "الأنتيمون", "锑"], { terms: ["antimony", "antimoine"] }),
  type("bismuth", ["Bismuth", "Bismuth", "البزموت", "铋"], { terms: ["bismuth"] }),
  type("indium", ["Indium", "Indium", "الإنديوم", "铟"], { terms: ["indium"] }),
  type("rare-earth", ["Rare earths", "Terres rares", "العناصر الأرضية النادرة", "稀土"], {
    terms: ["rare earth", "terre rare", "terres rares", "neodymium metal", "neodymium oxide", "praseodymium", "cerium", "lanthanum", "yttrium", "scandium"],
    except: ["rare earth magnet"],
  }),
];

/** Names that would read as a plural: HBIS is a steel group, HBI a kind of iron. */
const STEEL_MAKERS = ["hbis"];

const IRON = [
  type("ore", ["Iron ore", "Minerai de fer", "خام الحديد", "铁矿石"], { terms: ["iron ore", "minerai de fer", "minerais de fer"] }),
  type("dri", ["Direct reduced iron (DRI, HBI)", "Fer réduit direct (DRI, HBI)", "الحديد المختزل المباشر (DRI، HBI)", "直接还原铁（DRI、HBI）"], {
    terms: ["direct reduced iron", "sponge iron", "hot briquetted iron", "dri", "hbi"],
    except: STEEL_MAKERS,
  }),
  type("pig-iron", ["Pig iron", "Fonte brute", "الحديد الغفل", "生铁"], { terms: ["pig iron", "fonte brute"] }),
  type("cast-iron", ["Cast & ductile iron", "Fonte grise et ductile", "حديد الزهر والدكتايل", "铸铁与球墨铸铁"], {
    terms: ["cast iron", "ductile iron", "grey iron", "gray iron", "fonte"],
    except: ["fonte brute"],
  }),
  type("ferroalloys", ["Ferroalloys", "Ferroalliages", "السبائك الحديدية", "铁合金"], {
    terms: [
      "ferroalloy", "ferro alloy", "ferroalliage", "ferrochrome", "ferro chrome", "ferrosilicon", "ferro silicon", "ferromanganese", "ferro manganese",
      "silicomanganese", "silico manganese", "manganese alloy", "calcium silicon", "ferroniobium", "ferro niobium", "ferrotungsten", "ferromolybdenum", "ferrovanadium", "ferrotitanium", "ferronickel", "vanadium",
    ],
  }),
  type("iron-powder", ["Iron powder", "Poudre de fer", "مسحوق الحديد", "铁粉"], { terms: ["iron powder", "iron alloy powder", "iron alloyed powder", "iron based powder", "poudre de fer"] }),
];

const HOT_ROLLED = ["hot rolled", "hot and cold rolled", "hot / cold rolled", "hrc", "lamine a chaud", "lamines a chaud", "laminee a chaud", "laminees a chaud"];
const COLD_ROLLED = ["cold rolled", "crc", "lamine a froid", "lamines a froid", "laminee a froid", "laminees a froid"];

const STEEL: FilterNode[] = [
  type("flat", ["Sheet, coil & strip", "Tôles fines, bobines et feuillards", "صفائح ولفائف وشرائط", "薄板、卷材与带材"], {
    terms: [
      "sheet", "coil", "strip", "flat rolled", "cold rolled", "flat steel", "flat products", "tole", "bobine", "feuillard",
    ],
    sure: [
      "hrc", "crc", "hot rolled coil", "hot rolled sheet", "hot rolled strip",
      "cold rolled coil", "cold rolled sheet", "cold rolled strip", "coated strip",
    ],
    except: [
      "sheet pile", "sheet metal", "perforated sheet", "wire rod coil", "rebar in coil", "straight bar and coil", "straight bar / coil",
      ...["forte", "epaisse", "anti abrasion", "hardox", "creusabro", "larmee", "striee", "perforee"].map((kind) => `tole ${kind}`),
      ...["fortes", "epaisses", "anti abrasion", "larmees", "striees", "perforees"].map((kind) => `toles ${kind}`),
    ],
  }, [
    type("hot-rolled", ["Hot-rolled", "Laminés à chaud", "مدرفلة على الساخن", "热轧"], { terms: HOT_ROLLED }),
    type("cold-rolled", ["Cold-rolled", "Laminés à froid", "مدرفلة على البارد", "冷轧"], {
      terms: COLD_ROLLED,
      sure: ["dc01", "dc03", "dc04", "spcc", "spcd", "spce"],
    }),
    type("pickled-oiled", ["Pickled & oiled", "Décapés huilés", "مخللة ومزيتة", "酸洗涂油"], {
      terms: ["pickled", "decape", "decapee"],
      sure: ["hrpo", "pickled and oiled", "pickled & oiled", "pickled coil", "pickled strip", "pickled sheet", "decape huile", "decapee huilee"],
    }),
    type("coated", ["Galvanized & coated", "Galvanisés et revêtus", "مجلفنة ومطلية", "镀锌与镀层"], {
      terms: [...GALVANIZED, "coated", "revetu", "revetue"],
    }, [
      type("galvanized", ["Galvanized (GI)", "Galvanisés (GI)", "مجلفنة (GI)", "镀锌（GI）"], {
        terms: [...GALVANIZED, "zinc coated"],
        sure: [
          ...["coil", "sheet", "strip", "iron", "steel sheet", "steel coil", "steel strip"].flatMap((form) => [`galvanized ${form}`, `galvanised ${form}`]),
          "tole galvanisee", "toles galvanisees", "dx51d", "dx52d", "dx53d", "sgcc", "sgch",
        ],
        except: ["aluminum zinc coated", "aluminium zinc coated"],
      }),
      type("galvalume", ["Aluminum-zinc (Galvalume)", "Aluzinc (Galvalume)", "ألومنيوم-زنك (جالفالوم)", "镀铝锌（Galvalume）"], {
        sure: ["galvalume", "zincalume", "aluzinc", "aluminum zinc", "aluminium zinc"],
      }),
      type("zam", ["Zinc-magnesium (ZAM)", "Zinc-magnésium (ZAM)", "زنك-مغنيسيوم (ZAM)", "锌铝镁（ZAM）"], {
        sure: ["zam", "magnelis", "zinc aluminum magnesium", "zinc aluminium magnesium", "zinc magnesium"],
      }),
      type("pre-painted", ["Pre-painted (PPGI)", "Prélaqués (PPGI)", "مطلية مسبقًا (PPGI)", "彩涂（PPGI）"], {
        sure: [
          "ppgi", "ppgl", "colorbond", "greencoat", "pre painted", "prepainted", "painted steel", "color coated", "colour coated", "prelaque", "prelaquee",
        ],
      }),
      type("roofing", ["Roofing & corrugated", "Couverture et tôles ondulées", "تسقيف وصفائح مموجة", "屋面与瓦楞板"], {
        sure: [
          "roofing sheet", "roof sheet", "metal roofing", "steel roofing", "corrugated sheet", "corrugated steel", "corrugated metal", "corrugated roofing",
          "tole ondulee", "toles ondulees", "bac acier", "bacs acier", "tole nervuree", "toles nervurees",
        ],
      }),
      type("tinplate", ["Tinplate", "Fer-blanc", "الصفيح المقصدر", "马口铁"], { sure: ["tinplate", "tin plate", "fer blanc"] }),
    ]),
    type("electrical", ["Electrical steel", "Aciers électriques", "الصلب الكهربائي", "电工钢"], {
      terms: ["goes", "ngoes"],
      sure: ["electrical steel", "silicon steel", "crgo", "crngo", "acier electrique", "aciers electriques", "acier au silicium", "tole magnetique", "toles magnetiques"],
    }),
  ]),
  type("plate", ["Plate", "Tôles fortes", "ألواح سميكة", "中厚板"], {
    terms: ["plate", "plaque"],
    sure: ["heavy plate", "structural plate", "tole forte", "toles fortes"],
    except: ["perforated plate"],
  }, [
    type("wear-resistant", ["Wear-resistant", "Anti-abrasion", "مقاومة للاهتراء", "耐磨钢板"], {
      sure: [
        "wear plate", "wear steel", "wear resistant", "wear resisting", "abrasion resistant", "abrasion resisting", "anti abrasion", "antiabrasion", "anti usure",
        "hardox", "rockhard", "creusabro", "raex", "xar", "dillidur", "ar400", "ar450", "ar500", "ar600",
        "nm360", "nm400", "nm450", "nm500", "nm550", "nm600",
      ],
      except: ["wear resistant pipe", "wear resistant steel pipe", "wear resistant casting"],
    }),
    type("high-strength", ["High-strength", "Haute limite d’élasticité", "عالية المقاومة", "高强度钢板"], {
      terms: ["high strength", "high tensile", "hsla", "haute limite", "haute resistance", ...named(HIGH_STRENGTH)],
      sure: ["strenx", "weldox", "s690ql", "q690", "q690d", "s700mc", "s890ql", "q890", "s960ql"],
    }),
    type("weathering", ["Weathering (Corten)", "Patinables (Corten)", "مقاومة للعوامل الجوية (كورتن)", "耐候钢（Corten）"], {
      sure: ["weathering steel", "weathering resistant steel", "weather resistant steel", "corten", "cor-ten", "diweten", "acier patinable", "acier autopatinable", ...named(WEATHERING.slice(4))],
    }),
    type("ship-offshore", ["Shipbuilding & offshore", "Navales et offshore", "بناء السفن والمنشآت البحرية", "船舶与海工"], {
      terms: ["ship", "shipbuilding", "offshore", "marine", "navale"],
      sure: ["ship plate", "shipbuilding plate", "shipbuilding steel plate", ...named(SHIP)],
    }),
    type("pressure-vessel", ["Boiler & pressure vessel", "Chaudières et appareils à pression", "الغلايات وأوعية الضغط", "锅炉与压力容器"], {
      terms: ["pressure vessel", "boiler", "appareil a pression", "appareils a pression", "chaudiere", ...named(PRESSURE)],
      sure: ["pressure vessel plate", "boiler plate", "a387", "a515", "a516", "sa516", "q245r", "q345r"],
    }),
    type("checkered", ["Checkered (tread) plate", "Tôles larmées", "ألواح منقوشة مانعة للانزلاق", "花纹板"], {
      sure: [
        ...["checkered", "checker", "chequered", "chequer", "tread", "diamond"].flatMap((word) => [`${word} plate`, `${word} steel plate`, `${word} sheet`]),
        "tole larmee", "toles larmees", "tole striee", "toles striees",
      ],
    }),
  ]),
  type("rebar", ["Rebar", "Ronds à béton", "حديد التسليح", "螺纹钢"], {
    sure: [
      "rebar", "tmt", "reinforcing bar", "reinforcing steel", "reinforcement bar", "ribbed bar", "deformed bar", "deformed steel bar",
      "hrb335", "hrb400", "hrb500", "b500b", "rond a beton", "ronds a beton", "fer a beton", "fers a beton",
    ],
  }),
  type("wire-rod", ["Wire rod", "Fil machine", "قضبان الأسلاك", "盘条"], { sure: ["wire rod", "fil machine"] }),
  type("wire", ["Wire & strand", "Fils et torons", "أسلاك وجدائل", "钢丝与钢绞线"], {
    terms: ["wire", "strand", "fil", "toron"],
    sure: ["pc strand", "pc wire", "prestressing strand", "steel strand", "iron wire", "binding wire", "tie wire", "annealed wire", "gi wire", "spring wire", "music wire", "fil de fer"],
    except: ["wire rod", "wire mesh", "wire cloth", "wire rope", "welded wire", "barbed wire", "razor wire", "wire edm", "wire cutting", "fil machine", "fil barbele"],
  }),
  type("bar", ["Bars", "Barres", "قضبان", "棒材"], {
    terms: ["bar", "rounds", "squares", "hexes", "barre", "rond", "meplat"],
    sure: ["fer plat", "fers plats", "chrome plated bar", "chromed bar", "hard chrome bar"],
    except: ["angle bar", "bar grating", "reinforcing bar", "reinforcing steel bar", "reinforcement bar", "ribbed bar", "deformed bar", "deformed steel bar", "straight bar", "tmt bar", "rond a beton", "ronds a beton"],
  }, [
    type("engineering", ["Engineering steel (SBQ)", "Construction mécanique (SBQ)", "صلب هندسي (SBQ)", "工程用钢（SBQ）"], {
      terms: ["engineering steel", "alloy steel", "special steel", "quality steel", ...wordsOf(ENGINEERING)],
      sure: ["sbq", "special bar quality"],
    }),
    type("merchant", ["Merchant bar", "Laminés marchands", "قضبان تجارية", "商品棒材"], { sure: ["merchant bar", "lamine marchand", "lamines marchands"] }),
  ]),
  type("sections", ["Beams & sections", "Poutrelles et profilés", "عوارض ومقاطع", "型钢"], {
    terms: ["section", "structurals", "structural shape", "shapes", "profile", "profil", "poutrelle", "angle", "channel", "purlin"],
    sure: ["structural section", "offshore section", "histar"],
    except: ["hollow section", "hollow structural section", "profil creux", "profils creux"],
  }, [
    type("beams", ["I & H beams", "Poutrelles I et H", "عوارض I وH", "工字钢与 H 型钢"], {
      sure: ["beam", "ipe", "ipn", "hea", "heb", "poutrelle"],
    }),
    type("channels", ["Channels (U, C)", "Profilés en U et C", "مقاطع U وC", "槽钢与 C 型钢"], {
      terms: ["channel", "purlin"],
      sure: ["upe", "upn", "ms channel", "c purlin", "z purlin", "fer en u"],
    }),
    type("angles", ["Angles (L)", "Cornières", "زوايا L", "角钢"], {
      terms: ["angle"],
      sure: ["equal angle", "unequal angle", "angle bar", "angle iron", "corniere"],
    }),
  ]),
  type("rails", ["Rails & track", "Rails et voies", "قضبان السكك", "钢轨"], {
    sure: ["rail", "railway track"],
    except: ["guard rail", "hand rail", "slide rail", "guide rail", "linear rail", "din rail", "curtain rail"],
  }),
  type("sheet-piles", ["Sheet piles", "Palplanches", "الخوازيق اللوحية", "钢板桩"], { sure: ["sheet pile", "sheet piling", "palplanche", "larssen"] }),
  type("special", ["Special & alloy steel", "Aciers spéciaux et alliés", "صلب خاص وسبائكي", "特殊钢与合金钢"], {
    terms: [
      "special steel", "specialty steel", "speciality steel", "special long steel", "alloy steel", "alloy special steel", "acier special", "aciers speciaux",
      ...wordsOf([...ALLOY, ...SPECIAL]).filter((word) => word.length > 2),
    ],
  }, [
    type("alloy", ["Alloy steel", "Aciers alliés", "صلب سبائكي", "合金钢"], {
      terms: wordsOf(ALLOY),
      sure: ["alloy steel", "alloy and tool steel", "acier allie", "aciers allies", "aisi 4140", "aisi 4340", ...named(ALLOY)],
    }),
    type("tool", ["Tool & mold steel", "Aciers à outils et à moules", "صلب العدد والقوالب", "工具钢与模具钢"], {
      terms: wordsOf(TOOL),
      sure: [
        "tool steel", "mold steel", "mould steel", "die steel", "high speed steel", "acier a outils", "aciers a outils", "acier a moules", "acier rapide", "aciers rapides",
        "d2 steel", ...named(TOOL), "1.2379", "1.2344", "1.2311", "1.2738",
      ],
    }),
    type("bearing", ["Bearing steel", "Aciers à roulements", "صلب المحامل", "轴承钢"], {
      terms: ["bearing"],
      sure: ["bearing steel", "acier a roulement", "aciers a roulements", ...BEARING.terms],
    }),
    type("spring", ["Spring steel", "Aciers à ressorts", "صلب النوابض", "弹簧钢"], {
      terms: wordsOf(SPRING),
      sure: ["spring steel", "spring wire", "acier a ressort", "aciers a ressorts", ...named(SPRING)],
    }),
  ]),
  type("semi", ["Billets, blooms & slabs", "Billettes, blooms et brames", "كتل وعروق وبلاطات", "钢坯"], {
    terms: ["slab", "ingot", "lingot"],
    sure: ["billet", "bloom", "billette", "brame"],
  }),
  type("forgings", ["Forgings & rings", "Pièces forgées et couronnes", "مطروقات وحلقات", "锻件与环件"], {
    terms: ["forging", "ring", "piece forgee", "pieces forgees"],
  }),
  type("pipe", ["Pipe & tube", "Tubes", "أنابيب", "管材"], { terms: ["pipe", "tube", "tubing", "tubular"], sure: ["line pipe", "hollow section", "profil creux", "profils creux"] }, [
    type("seamless", ["Seamless", "Sans soudure", "غير ملحومة", "无缝"], { terms: ["seamless", "sans soudure"] }),
    type("welded", ["Welded", "Soudés", "ملحومة", "焊接"], { terms: ["welded", "erw", "ssaw", "lsaw", "saw", "spiral", "soude"] }),
    type("hollow", ["Square & rectangular", "Carrés et rectangulaires", "مربعة ومستطيلة", "方矩管"], {
      terms: ["square", "rectangular", "shs", "rhs", "carre", "rectangulaire"],
      sure: ["hollow section", "hollow structural section", "profil creux", "profils creux"],
    }),
    type("line-pipe", ["Line pipe", "Tubes de conduite", "أنابيب خطوط النقل", "管线管"], { terms: ["pipeline"], sure: ["line pipe", "api 5l"] }),
    type("precision", ["Precision tube", "Tubes de précision", "أنابيب دقيقة", "精密管"], { terms: ["precision", "cold drawn", "din 2391", "en 10305"] }),
  ]),
  type("structures", ["Steel structures", "Charpentes métalliques", "منشآت فولاذية", "钢结构"], {
    sure: ["steel structure", "steel building", "steel warehouse", "steel workshop", "steel frame", "steel framing", "prefabricated steel", "charpente metallique", "charpente acier"],
  }),
];

const WORKSHOP: FilterNode[] = [
  ...FABRICATION,
  type("tanks", ["Tanks & cylinders", "Réservoirs et bouteilles", "خزانات وأسطوانات", "储罐与气瓶"], { sure: ["pressure cylinder", "gas cylinder", "storage tank", "steel tank", "bouteille de gaz"] }),
];

const MESH: FilterNode[] = [
  type("wire-mesh", ["Wire & welded mesh", "Grillages et treillis soudés", "شبك سلكي وملحوم", "金属丝网与焊接网"], {
    sure: [
      "wire mesh", "welded mesh", "welded wire", "welded steel fabric", "wire cloth", "wire netting", "steel mesh", "reinforcing mesh", "chain link", "gabion",
      "treillis", "grillage", "toile metallique", "toiles metalliques", "toile inox",
    ],
  }),
  type("perforated", ["Perforated sheet", "Tôles perforées", "صفائح مثقبة", "冲孔板"], { sure: ["perforated", "tole perforee", "toles perforees"] }),
  type("expanded", ["Expanded metal", "Métal déployé", "معدن ممدد", "钢板网"], { sure: ["expanded metal", "expanded mesh", "expanded steel", "metal deploye"] }),
  type("grating", ["Grating", "Caillebotis", "شبكات أرضية", "钢格板"], { sure: ["grating", "caillebotis"] }),
  type("wire-rope", ["Wire rope & slings", "Câbles et élingues", "حبال سلكية وحبال رفع", "钢丝绳与吊索"], {
    sure: ["wire rope", "steel rope", "steel cable", "cable acier", "cables acier", "elingue"],
  }),
  type("barbed", ["Barbed wire", "Fils barbelés", "أسلاك شائكة", "刺绳"], { sure: ["barbed wire", "razor wire", "concertina", "fil barbele", "fils barbeles"] }),
];

/* ------------------------------------- Tree ------------------------------------- */

const ALUMINUM_FORMS = ["sheet", "plate", "coil", "strip", "foil", "bar", "profiles", "pipe", "wire"].map((form) => `aluminum/${form}`);

export const METALS: CategoryFilterTree = {
  id: "metals",
  category: "Steel & Metals",
  types: [
    type("steel", ["Steel", "Acier", "الصلب", "钢材"], {
      base: true,
      terms: [
        "steel", "acier", "ms", "alloy and stainless", "carbon and stainless",
        ...named([...STRUCTURAL, ...SHEET, ...HIGH_STRENGTH, ...PRESSURE, ...SHIP, ...WEATHERING.slice(4), ...ENGINEERING, ...SPRING]),
      ],
      except: STAINLESS_PHRASES,
    }, STEEL),
    type("stainless", ["Stainless steel", "Acier inoxydable", "الصلب المقاوم للصدأ", "不锈钢"], { base: true, terms: STAINLESS_WORDS }, [
      ...formTypes("sheet", "plate", "coil", "strip", "foil", "bar", "wire", "pipe"),
      type("profiles", ["Angles & channels", "Cornières et profilés U", "زوايا ومقاطع U", "角钢与槽钢"], { terms: ["angle", "channel", "profile", "beam", "corniere", "profil"] }),
      type("balls", ["Balls", "Billes", "كرات", "钢球"], { terms: ["ball", "bille"], except: ["ball valve", "ball bearing"] }),
      ...formTypes("ingot"),
    ]),
    type("aluminum", ["Aluminum", "Aluminium", "الألومنيوم", "铝材"], {
      base: true,
      terms: ["aluminum", "aluminium", "alu", "5083", "5086", "5754", "6061", "6063", "6082", "7075"],
      except: [
        "aluminum zinc", "aluminium zinc", "aluminum bronze", "aluminium bronze", "zinc aluminum magnesium", "zinc aluminium magnesium",
      ],
    }, [
      ...formTypes("sheet", "plate", "coil", "strip", "foil", "bar"),
      type("profiles", ["Extrusions & profiles", "Profilés extrudés", "مقاطع مبثوقة", "挤压型材"], { terms: ["extruded", "profile", "profil", "angle", "channel", "beam"], sure: ["extrusion"] }),
      ...formTypes("pipe", "wire", "ingot", "powder"),
    ]),
    type("copper", ["Copper, brass & bronze", "Cuivre, laiton et bronze", "النحاس وسبائكه", "铜及铜合金"], {
      base: true,
      terms: ["copper", "brass", "bronze", "cuivre", "laiton", "cupronickel", ...named([...COPPER, ...BRASS, ...BRONZE])],
      except: ["copper coated", "copper plated", "copper clad", "brass plated"],
    }, [
      type("brass", ["Brass", "Laiton", "النحاس الأصفر", "黄铜"], { terms: ["brass", "laiton", ...wordsOf(BRASS)] }),
      type("bronze", ["Bronze", "Bronze", "البرونز", "青铜"], { terms: ["bronze", ...wordsOf(BRONZE)] }),
      ...formTypes("sheet", "plate", "coil", "strip", "foil", "bar", "pipe", "wire"),
      type("cathode", ["Cathode", "Cathodes", "الكاثود", "阴极铜"], { terms: ["cathode"] }),
      ...formTypes("ingot", "powder"),
    ]),
    type("nickel", ["Nickel & cobalt alloys", "Alliages nickel et cobalt", "سبائك النيكل والكوبالت", "镍钴合金"], {
      base: true,
      terms: NICKEL_WORDS,
      except: ["nickel plated", "nickel plating", "nickel coated", "copper nickel", "cupro nickel", "nickel silver", "nickel molybdenum", "samarium cobalt"],
    }, [
      type("superalloy", ["Superalloys (Inconel, Hastelloy, Monel)", "Superalliages (Inconel, Hastelloy, Monel)", "سبائك فائقة (إنكونيل، هاستيلوي، مونيل)", "高温合金（Inconel、Hastelloy、Monel）"], {
        terms: ["superalloy", "superalliage", "inconel", "incoloy", "monel", "hastelloy", "haynes", "nimonic", "nickel alloy", "nickel based alloy"],
      }),
      type("cobalt", ["Cobalt alloys", "Alliages de cobalt", "سبائك الكوبالت", "钴合金"], { terms: ["cobalt", "stellite", "haynes 25", "haynes 188"] }),
    ]),
    type("titanium", ["Titanium", "Titane", "التيتانيوم", "钛材"], {
      base: true,
      terms: ["titanium", "titane", "ti-6al-4v", "ti6al4v", "ta6v"],
      except: ["titanium coated", "titanium dioxide"],
    }, formTypes("sheet", "plate", "foil", "bar", "pipe", "wire", "ingot", "powder")),
    type("refractory", ["Tungsten, molybdenum, niobium & tantalum", "Tungstène, molybdène, niobium et tantale", "التنغستن والموليبدينوم والنيوبيوم والتنتالوم", "钨、钼、铌与钽"], {
      base: true,
      terms: wordsOf(REFRACTORY_METALS),
      except: REFRACTORY_METALS.flatMap((metal) => metal.except ?? []),
    }, REFRACTORY_METALS),
    type("other", ["Zinc, tin, lead & other metals", "Zinc, étain, plomb et autres métaux", "الزنك والقصدير والرصاص ومعادن أخرى", "锌、锡、铅及其他金属"], {
      base: true,
      terms: wordsOf(OTHER_METALS),
      except: OTHER_METALS.flatMap((metal) => metal.except ?? []),
    }, OTHER_METALS),
    type("carbide", ["Tungsten carbide", "Carbure de tungstène", "كربيد التنغستن", "硬质合金"], {
      base: true,
      terms: ["tungsten carbide", "cemented carbide", "carbide", "carbure de tungstene", "yg6", "yg8"],
      except: ["silicon carbide", "calcium carbide", "boron carbide"],
    }),
    type("magnets", ["Magnets", "Aimants", "المغناطيسات", "磁铁"], { sure: ["magnet", "ndfeb", "aimant"] }, [
      type("neodymium", ["Neodymium", "Néodyme", "نيوديميوم", "钕铁硼"], { terms: ["neodymium", "ndfeb", "neodyme", "rare earth"] }),
      type("ferrite", ["Ferrite", "Ferrite", "فيريت", "铁氧体"], { terms: ["ferrite", "ceramic"] }),
      type("other", ["Samarium-cobalt & Alnico", "Samarium-cobalt et Alnico", "ساماريوم-كوبالت وألنيكو", "钐钴与铝镍钴"], { terms: ["samarium", "smco", "alnico"] }),
    ]),
    type("mesh", ["Mesh, grating & wire rope", "Treillis, caillebotis et câbles", "شبك وشبكات أرضية وحبال سلكية", "丝网、钢格板与钢丝绳"], {
      terms: ["mesh"],
      // The grain size of a powder.
      except: ["80", "100", "200", "300", "325"].map((n) => `${n} mesh`),
    }, MESH),
    type("fabrication", ["Fabrication & custom parts", "Fabrication et pièces sur mesure", "التصنيع والقطع حسب الطلب", "加工与定制件"], {
      terms: ["blank", "fabrication", "fabricated", "fabricating", "custom metal part", "piece sur mesure", "pieces sur mesure"],
      except: ["pre fabricated"],
    }, WORKSHOP),
    type("fittings", ["Pipe fittings & flanges", "Raccords et brides", "وصلات أنابيب وفلنجات", "管件与法兰"], { sure: ["pipe fitting", "tube fitting", "raccord"] }, [
      type("flanges", ["Flanges", "Brides", "الفلنجات", "法兰"], { sure: ["flange", "bride"], except: ["parallel flange", "wide flange", "flange beam"] }),
      type("elbows", ["Elbows, tees & reducers", "Coudes, tés et réductions", "أكواع ووصلات T ومخفضات", "弯头、三通与异径管"], {
        terms: ["elbow", "tee", "reducer", "coude", "reduction"],
        sure: ["pipe elbow", "steel elbow", "pipe tee", "pipe reducer", "steel reducer", "concentric reducer", "eccentric reducer", "pipe bend", "butt weld fitting", "butt weld elbow", "butt weld tee", "butt weld reducer", "butt weld cap", "butt welding fitting"],
      }),
    ]),
    type("raw", ["Ores, iron & ferroalloys", "Minerais, fer et ferroalliages", "خامات وحديد وسبائك حديدية", "矿石、铁与铁合金"], {
      base: true,
      terms: wordsOf(IRON),
      except: STEEL_MAKERS,
    }, IRON),
    type("scrap", ["Scrap & recycling", "Ferrailles et recyclage", "الخردة وإعادة التدوير", "废金属与回收"], {
      sure: ["scrap", "ferraille", "hms 1&2", "millberry", "recycling", "recyclage"],
      except: ["recycling machine", "recycling line", "recycling plant", "machine de recyclage", "machines de recyclage"],
    }, [
      type("steel", ["Steel & iron scrap", "Ferraille d’acier et de fonte", "خردة الصلب والحديد", "废钢铁"], { terms: ["steel", "iron", "hms", "ferrous"], except: [...STAINLESS_PHRASES, "non ferrous"] }),
      type("stainless", ["Stainless scrap", "Déchets d’inox", "خردة الصلب المقاوم للصدأ", "废不锈钢"], { terms: ["stainless", "inox"] }),
      type("aluminum", ["Aluminum scrap", "Déchets d’aluminium", "خردة الألومنيوم", "废铝"], { terms: ["aluminum", "aluminium"] }),
      type("copper", ["Copper scrap", "Déchets de cuivre", "خردة النحاس", "废铜"], { terms: ["copper", "brass", "millberry", "cuivre"] }),
      type("lead", ["Lead scrap", "Déchets de plomb", "خردة الرصاص", "废铅"], { terms: ["lead", "battery", "plomb"] }),
      type("titanium", ["Titanium scrap", "Déchets de titane", "خردة التيتانيوم", "废钛"], { terms: ["titanium", "titane"] }),
    ]),
  ],
  attributes: [
    {
      id: "hardness",
      under: ["steel/plate/wear-resistant"],
      values: ["360", "400", "450", "500", "550", "600"].map((n) => value(n, `${n} HBW`, [n, `ar${n}`, `nm${n}`])),
    },
    { id: "structural-grade", under: ["steel/flat", "steel/plate", "steel/bar", "steel/sections", "steel/semi", "steel/pipe", "steel/structures"], values: STRUCTURAL },
    { id: "sheet-grade", under: ["steel/flat"], values: SHEET },
    { id: "high-strength-grade", under: ["steel/plate/high-strength"], values: HIGH_STRENGTH },
    { id: "pressure-grade", under: ["steel/plate/pressure-vessel"], values: PRESSURE },
    { id: "ship-grade", under: ["steel/plate/ship-offshore"], values: SHIP },
    { id: "weathering-grade", under: ["steel/plate/weathering"], values: WEATHERING },
    { id: "rebar-grade", under: ["steel/rebar"], values: REBAR_GRADES },
    { id: "wire-rod-grade", under: ["steel/wire-rod"], values: ["1006", "1008", "1010", "1018"].map((n) => value(n, `SAE ${n}`, [n, `sae${n}`])).concat(grade("82B")) },
    { id: "engineering-grade", under: ["steel/bar", "steel/special/alloy", "steel/forgings"], values: ENGINEERING },
    { id: "special-grade", under: ["steel/special"], values: SPECIAL },
    { id: "rail-grade", under: ["steel/rails"], values: ["55Q", "50Mn", "U71Mn", "900A", "A75"].map((name) => grade(name)) },
    { id: "pile-grade", under: ["steel/sheet-piles"], values: ["SY295", "SY390", "S355GP"].map((name) => grade(name)) },
    { id: "section-standard", under: ["steel/sections"], values: [standard("EN", "10365", "en 10365")] },
    {
      id: "pipe-standard",
      under: ["steel/pipe"],
      values: [
        standard("ASTM", "A53"), standard("ASTM", "A106"), standard("ASTM", "A500"), standard("API", "5L", "api 5l"), standard("API", "5CT", "api 5ct"),
        standard("EN", "10219"), standard("EN", "10305", "din 2391"),
      ],
    },
    { id: "stainless-series", under: ["stainless"], values: STAINLESS_SERIES },
    { id: "stainless-grade", under: ["stainless"], values: STAINLESS_GRADES },
    { id: "aluminum-series", under: ["aluminum"], values: ALUMINUM_SERIES },
    { id: "aluminum-grade", under: ["aluminum"], values: ALUMINUM_GRADES },
    { id: "temper", under: ALUMINUM_FORMS, values: TEMPERS },
    { id: "copper-grade", under: ["copper"], values: COPPER },
    { id: "brass-grade", under: ["copper/brass"], values: BRASS },
    { id: "bronze-grade", under: ["copper/bronze"], values: BRONZE },
    { id: "nickel-grade", under: ["nickel"], values: NICKEL },
    { id: "titanium-grade", under: ["titanium"], values: TITANIUM },
    {
      id: "titanium-standard",
      under: ["titanium"],
      values: [standard("ASTM", "B265"), standard("ASTM", "B338"), standard("ASTM", "B348"), standard("ASTM", "F136"), standard("ASTM", "F67"), standard("AMS", "4911")],
    },
    { id: "refractory-grade", under: ["refractory"], values: REFRACTORY },
    { id: "magnesium-grade", under: ["other/magnesium"], values: ["AZ31B", "AZ61", "AZ91D", "AM60", "WE43", "WE54", "ZK60"].map((name) => grade(name)) },
    { id: "zirconium-grade", under: ["other/zirconium"], values: [grade("Zr702 (R60702)"), grade("Zr704 (R60704)"), grade("Zr705 (R60705)")] },
    { id: "carbide-grade", under: ["carbide"], values: [grade("YG6 (K10)"), grade("YG8 (K20)"), grade("K40")] },
    { id: "magnet-grade", under: ["magnets"], values: ["N35", "N42", "N45", "N48", "N50", "N52"].map((name) => grade(name)) },
    {
      id: "purity",
      under: ["aluminum", "copper", "nickel", "titanium", "refractory", "other"],
      values: [["99.5"], ["99.7"], ["99.9", "3n"], ["99.95", "3n5"], ["99.99", "4n"], ["99.995", "4n5"], ["99.999", "5n"]].map(([n, ...more]) =>
        value(n!, [`${n}% purity`, `Pureté ${n} %`, `نقاوة ${n}%`, `纯度 ${n}%`], [`${n}%`, `${n} %`, ...more]),
      ),
    },
    {
      id: "coating-weight",
      under: ["steel/flat/coated"],
      values: ["Z40", "Z60", "Z80", "Z100", "Z120", "Z140", "Z180", "Z275", "AZ40", "AZ60", "AZ100", "AZ120", "AZ150"].map((n) =>
        value(n.toLowerCase(), [`${n} coating`, `Revêtement ${n}`, `طلاء ${n}`, `${n} 镀层`], [n]),
      ),
    },
    {
      id: "grain",
      under: ["steel/flat/electrical"],
      values: [
        value("oriented", ["Grain-oriented (GO)", "Grains orientés (GO)", "موجه الحبيبات (GO)", "取向（GO）"], ["grain oriented", "go", "goes", "crgo", "grains orientes"], ["non grain oriented", "non oriented", "non orientes"]),
        value("non-oriented", ["Non-oriented (NGO)", "Grains non orientés (NGO)", "غير موجه الحبيبات (NGO)", "无取向（NGO）"], ["non grain oriented", "non oriented", "ngo", "ngoes", "crngo", "non orientes"]),
      ],
    },
    { id: "flat-form", under: ["steel/flat"], values: formChips("sheet", "coil", "strip") },
    { id: "form", under: ["copper/brass", "copper/bronze", "nickel", "refractory", "other"], values: formChips("sheet", "plate", "coil", "strip", "foil", "bar", "wire", "pipe", "ingot", "powder") },
    {
      id: "beam",
      under: ["steel/sections/beams"],
      values: [
        value("ipe", "IPE", ["ipe"]), value("ipn", "IPN", ["ipn"]), value("hea", "HEA", ["hea"]), value("heb", "HEB", ["heb"]), value("hem", "HEM", ["hem"]),
        value("w", ["W shapes (US)", "Profilés W (US)", "مقاطع W (أمريكية)", "W 型钢（美标）"], ["w beam", "w shape", "wide flange"]),
      ],
    },
    {
      id: "angle",
      under: ["steel/sections/angles", "stainless/profiles"],
      values: [
        value("equal", ["Equal legs", "Ailes égales", "أضلاع متساوية", "等边"], ["equal angle", "equal", "ailes egales"], ["equal / unequal", "equal and unequal"]),
        value("unequal", ["Unequal legs", "Ailes inégales", "أضلاع غير متساوية", "不等边"], ["unequal", "ailes inegales"]),
      ],
    },
    {
      id: "pile",
      under: ["steel/sheet-piles"],
      values: [
        value("u", ["U type", "Type U", "نوع U", "U 型"], ["u type", "u profile", "larssen"]),
        value("z", ["Z type", "Type Z", "نوع Z", "Z 型"], ["z type", "z profile"]),
      ],
    },
    {
      id: "shape",
      values: [...shapes("round", "square", "rectangular", "hexagonal"), value("flat", ["Flat bar shape", "Méplat", "شكل مسطح", "扁平形"], ["flat bar", "flats", "meplat", "fer plat"])],
    },
    {
      id: "process",
      under: ["steel/plate", "steel/rebar", "steel/bar", "steel/sections", "steel/sheet-piles", "steel/semi", "steel/pipe", "stainless", "aluminum", "copper", "nickel", "titanium", "refractory"],
      values: [
        value("hot-rolled", ["Hot-rolled", "Laminé à chaud", "مدرفل على الساخن", "热轧"], HOT_ROLLED),
        value("cold-rolled", ["Cold-rolled", "Laminé à froid", "مدرفل على البارد", "冷轧"], COLD_ROLLED),
        value("cold-drawn", ["Cold-drawn", "Étiré à froid", "مسحوب على البارد", "冷拔"], ["cold drawn", "etire a froid", "etiree a froid"]),
        value("forged", ["Forged", "Forgé", "مطروق", "锻造"], ["forged", "forging", "forge", "forgee"]),
        value("extruded", ["Extruded", "Extrudé", "مبثوق", "挤压"], ["extruded", "extrusion", "extrude", "extrudee"]),
        value("continuous-cast", ["Continuous cast", "Coulée continue", "صب مستمر", "连铸"], ["continuous cast", "coulee continue"]),
      ],
    },
    {
      id: "stainless-finish",
      under: ["stainless"],
      values: ["2B", "2D", "BA", "No.1", "No.4", "HL"].map((n) =>
        value(n.toLowerCase().replace(".", ""), [`${n} finish`, `Finition ${n}`, `تشطيب ${n}`, `${n} 表面`], [n, n.replace(".", ". "), ...(n === "HL" ? ["hairline"] : [])]),
      ),
    },
    {
      id: "finish",
      values: finishes(
        "galvanized", "painted", "powder-coated", "anodized", "plated", "polished", "brushed", "mirror", "embossed", "wood-grain", "mill", "bright", "black", "pickled", "blasted",
      ),
    },
    {
      id: "strength",
      values: [value("high", ["High strength", "Haute résistance", "مقاومة عالية", "高强度"], ["high strength", "high tensile", "strenx", "weldox", "histar", "haute resistance"])],
    },
    {
      id: "material",
      under: ["fabrication", "mesh", "fittings"],
      values: materials("carbon-steel", "stainless", "galvanized", "spring-steel", "aluminum", "brass", "bronze", "copper", "cast-iron", "titanium", "zinc", "pvc-coated"),
    },
    { id: "flange-type", under: ["fittings/flanges"], values: FLANGE_TYPES },
    { id: "tolerance", under: ["fabrication"], values: TOLERANCES },
    { id: "drawing", under: ["fabrication"], values: DRAWINGS },
    {
      id: "hole",
      under: ["mesh"],
      values: [
        value("round", ["Round hole", "Trou rond", "ثقب دائري", "圆孔"], ["round hole", "round holes", "trou rond", "trous ronds"]),
        value("square", ["Square hole", "Trou carré", "ثقب مربع", "方孔"], ["square hole", "square mesh", "trou carre", "trous carres"]),
        value("diamond", ["Diamond hole", "Maille losange", "ثقب معيني", "菱形孔"], ["diamond", "losange"]),
        value("hexagonal", ["Hexagonal hole", "Maille hexagonale", "ثقب سداسي", "六角孔"], ["hexagonal", "chicken wire"]),
      ],
    },
    {
      id: "rope",
      under: ["mesh/wire-rope"],
      values: ["1x7", "1x19", "6x19", "6x36", "7x7", "7x19"].map((n) => value(n, [`${n} construction`, `Composition ${n}`, `تركيب ${n}`, `${n} 结构`], [n.replace("x", " x ")])),
    },
    { id: "feature", values: features("waterproof", "corrosion-resistant", "heat-resistant", "custom") },
    {
      id: "use",
      values: uses(
        "industrial", "automotive", "aerospace", "shipbuilding", "offshore", "bridges", "energy", "oil-gas", "construction", "pressure-vessels", "machinery",
        "medical", "food", "chemical", "electronics", "decoration", "windows", "packaging", "agriculture",
      ),
    },
  ],
};
