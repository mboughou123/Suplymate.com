import { apart, dimensions, figures, spelled, type, value, type CategoryFilterTree } from "./build";
import { features, finishes, materials, shapes, uses } from "./shared";

/* ------------------------------------ Types ------------------------------------ */

/** Resins that say "plastic" once the item is known: a "PET" alone may be a film or a strap. */
const PLASTICS = ["plastic", "pet", "petg", "rpet", "pp", "polypropylene", "pe", "hdpe", "ldpe", "ps", "pvc", "acrylic", "abs", "plastique", "pehd", "polyethylene"];
/** What another item is made for. */
const FOR_BOTTLES = ["", "pet ", "plastic ", "glass ", "water ", "beer ", "wine "].map((kind) => `for ${kind}bottle`).concat("pour bouteille", "pour flacon");

/** Corrugated, but not cardboard. */
const CORRUGATED_PLASTIC = ["pp corrugated", "corrugated pp", "corrugated plastic", "plastic corrugated", "polypropylene corrugated", "corrugated polypropylene", "pe mango corrugated"];

const PAPER = type("paper", ["Paper & cardboard", "Papier et carton", "الورق والكرتون", "纸类包装"], {
  base: true,
  terms: ["paper", "cardboard", "paperboard", "corrugated", "carton", "karton", "kartonage", "kartonagen", "containerboard", "papier"],
  except: [
    "paper cup", "paper bowl", "paper plate", "paper straw", "paper tape", "kraft paper tape", "paper gummed tape", "carton sealing", "carton sealer", "carton tape",
    "gobelet carton", "papier bulle", "papier a bulles", "papier aluminium", "papier alu",
    ...CORRUGATED_PLASTIC,
  ],
}, [
  type("corrugated", ["Corrugated & shipping boxes", "Caisses en carton ondulé", "صناديق الكرتون المموج والشحن", "瓦楞纸箱与运输箱"], {
    terms: ["cardboard box", "carton box", "karton", "kartonage", "kartonagen"],
    sure: [
      "corrugated", "corrugated box", "shipping box", "shipping carton", "master carton", "export carton", "moving box", "rsc", "box manufacturer",
      "carton ondule", "caisse carton", "caisse en carton", "caisse americaine", "boite d'expedition",
    ],
    except: ["corrugated point of sale", "corrugated retail floor display", "corrugated display", ...CORRUGATED_PLASTIC],
  }),
  type("mailer", ["Mailer boxes", "Boîtes postales", "علب بريدية", "飞机盒"], {
    sure: ["mailer box", "postal box", "e-commerce box", "ecommerce box", "boite postale", "boites postales"],
  }),
  type("folding", ["Folding cartons", "Étuis pliants", "علب كرتونية قابلة للطي", "折叠纸盒"], {
    terms: ["folding"],
    sure: ["folding carton", "folding box", "folding gift box", "tuck end box", "tuck box", "paper box", "custom box", "printed box", "etui carton", "etui pliant", "etuis pliants"],
    except: ["folding carton board", "pvc folding box", "pet folding box", "plastic folding box"],
  }),
  type("rigid", ["Rigid & gift boxes", "Boîtes rigides et coffrets cadeaux", "علب صلبة وعلب هدايا", "硬盒与礼品盒"], {
    sure: [
      "gift box", "rigid box", "rigid gift", "rigid/magnetic", "magnetic box", "magnetic gift", "jewelry box", "jewellery box", "drawer box", "book shaped box", "luxury box",
      "coffret cadeau", "coffrets cadeaux", "boite cadeau", "boites cadeaux", "boite rigide", "boites rigides", "boite aimantee",
    ],
    except: ["wooden jewelry box", "wooden gift box"],
  }),
  type("liquid", ["Beverage & aseptic cartons", "Briques et cartons pour liquides", "كراتين المشروبات والتعبئة المعقمة", "饮料与无菌纸盒"], {
    sure: [
      "beverage carton", "aseptic carton", "milk carton", "juice carton", "gable top", "tetra brik", "tetra prisma", "asepto", "aseptic liquid packaging", "liquid packaging board",
      "liquid packaging carton", "brique alimentaire", "briques alimentaires",
    ],
  }),
  type("bags", ["Paper bags & sacks", "Sacs en papier", "أكياس ورقية", "纸袋"], {
    sure: ["paper bag", "paper sack", "paper carrier bag", "paper shopping bag", "kraft bag", "sos bag", "self opening bag", "self opening sack", "sac papier", "sacs papier", "sac en papier", "sacs en papier", "sac kraft", "sacs kraft"],
  }, [
    type("multiwall", ["Multiwall & valve sacks", "Sacs multiplis et à valve", "أكياس متعددة الطبقات وبصمام", "多层纸袋与阀口袋"], {
      sure: ["multiwall", "multi wall", "valve bag", "valve sack", "cement bag", "cement sack", "sac a valve", "sacs a valve", "sac ciment", "sacs a ciment"],
    }),
  ]),
  type("tubes", ["Tubes, cores & paper cans", "Tubes, mandrins et boîtes rondes", "أنابيب ولفافات وعلب ورقية", "纸管、纸芯与纸罐"], {
    sure: ["paper tube", "paper core", "cardboard tube", "mailing tube", "tube and core", "tubes and cores", "core tube", "cardboard core", "paper can", "composite can", "kraft tube", "mandrin", "tube carton", "tubes en carton"],
  }),
  type("board", ["Paperboard & containerboard", "Cartons plats et papiers pour ondulé", "ألواح الكرتون وورق التمويج", "纸板与箱板纸"], {
    sure: ["paperboard", "cardboard sheet", "packaging board", "grey board", "gray board", "greyboard", "carton gris", "carton plat"],
  }, [
    type("containerboard", ["Containerboard & fluting", "Papiers pour ondulé", "ورق الحاويات والتمويج", "箱板纸与瓦楞原纸"], {
      sure: ["containerboard", "corrugating medium", "linerboard", "liner board", "kraftliner", "kraft liner", "testliner", "test liner", "fluting"],
      except: ["fluting pp"],
    }),
    type("boxboard", ["Folding boxboard", "Carton pour étuis", "كرتون العلب القابلة للطي", "折叠纸盒板"], {
      sure: ["boxboard", "folding carton board", "sbs", "solid bleached", "duplex board", "ivory board", "recycled board", "carton duplex", "carton ivoire", "fbb"],
    }),
  ]),
  type("papers", ["Kraft & specialty papers", "Papiers kraft et spéciaux", "ورق الكرافت والأوراق الخاصة", "牛皮纸与特种纸"], {
    sure: [
      "kraft paper", "specialty paper", "speciality paper", "coated paper", "uncoated", "freesheet", "packaging paper", "art paper", "greaseproof", "glassine", "communication paper",
      "release paper", "baking paper", "wax paper", "papier kraft", "papier sulfurise", "papier ingraissable",
    ],
    except: ["bag", "sack", "pouch", "stand up", "box", "tube", "tape", "gummed tape", "bowl", "salad bowl", "soup", "cup", "mailer", "envelope", "label", "sticker", "gift", "food", "shopping"].map((item) => `kraft paper ${item}`),
  }),
  type("tissue", ["Tissue & wrapping paper", "Papier de soie et papier cadeau", "ورق المناديل وورق التغليف", "薄页纸与包装纸"], {
    sure: ["tissue", "wrapping paper", "gift wrap", "papier de soie", "papier cadeau", "papier d'emballage"],
  }),
  type("pulp", ["Pulp", "Pâte à papier", "لب الورق", "纸浆"], { sure: ["pulp", "pate a papier"], except: ["molded pulp", "moulded pulp", "pulp mold", "pulp tray", "pulp carton", "pulp egg", "egg tray pulp"] }),
  type("molded", ["Molded fiber", "Cellulose moulée", "ألياف مقولبة", "纸浆模塑"], {
    sure: ["molded fiber", "moulded fiber", "molded fibre", "moulded fibre", "molded pulp", "moulded pulp", "plant fiber", "plant fibre", "egg tray", "egg carton", "cellulose moulee"],
  }),
]);

const FLEXIBLE = type("flexible", ["Bags, pouches & films", "Sacs, sachets et films", "أكياس وجيوب وأفلام تغليف", "包装袋与薄膜"], {
  terms: ["flexible", "emballage souple", "emballages souples"],
  except: ["flexible tube"],
}, [
  type("pouches", ["Pouches", "Sachets et doypacks", "أكياس قائمة (دوي باك)", "自立袋与包装袋"], {
    sure: [
      "pouch", "doypack", "doy pack", "sachet", "stand up bag", "bag stand up", "mylar bag", "coffee bag", "snack bag", "vacuum bag", "vacuum sealer bag", "retort bag", "4d bag", "flat bottom bag",
      "side gusset bag", "aluminum foil bag", "aluminium foil bag", "sac sous vide", "sacs sous vide",
    ],
    except: ["velvet pouch", "drawstring pouch", "cotton pouch", "courier pouch", "sterilization pouch", "sterilisation pouch"],
  }),
  type("bags", ["Plastic bags", "Sacs plastiques", "أكياس بلاستيكية", "塑料袋"], {
    sure: ["polybag", "retail bag"],
    both: [["plastic", "poly", "opp", "pe", "hdpe", "ldpe", "plastique", "pehd", "pebd"], ["bag", "sac"]],
    except: ["woven bag", "sac tisse", "garment bag"],
  }, [
    type("shopping", ["Shopping bags", "Sacs de caisse", "أكياس التسوق", "购物袋"], {
      // Alone, a "shopping bag" may be paper, cotton or plastic.
      terms: ["shopping bag", "carrier bag"],
      sure: ["t-shirt bag", "t-shirt carrier bag", "t-shirt plastic bag", "tshirt bag", "vest bag", "sac de caisse", "sacs de caisse", "sac bretelle", "sacs bretelles"],
    }),
    type("garbage", ["Garbage bags", "Sacs-poubelle", "أكياس القمامة", "垃圾袋"], { sure: ["garbage bag", "trash bag", "bin bag", "rubbish bag", "refuse sack", "bin liner", "sac poubelle", "sacs poubelle"] }),
    type("zipper", ["Zipper bags", "Sachets zip", "أكياس بسحّاب", "拉链袋与自封袋"], {
      sure: ["zipper bag", "zip lock bag", "ziplock", "zip lock", "zip bag", "reclosable bag", "slider bag", "sachet zip", "sachets zip", "sac zip"],
    }),
  ]),
  type("mailers", ["Mailers & courier bags", "Pochettes d’expédition", "أكياس ومغلفات الشحن", "快递袋与邮寄袋"], {
    sure: [
      "poly mailer", "polymailer", "bubble mailer", "padded mailer", "paper mailer", "kraft mailer", "padded envelope", "courier bag", "courier pouch", "mailing bag", "mailer bag", "shipping bag",
      "pochette d'expedition", "pochettes d'expedition", "enveloppe bulle", "enveloppes a bulles", "enveloppe matelassee",
    ],
  }),
  type("films", ["Films", "Films", "أفلام التغليف", "薄膜"], { sure: ["film", "stretch wrap", "shrink wrap", "pallet wrap", "cling wrap", "food wrap", "plastic wrap"], except: ["for film"] }, [
    type("stretch", ["Stretch film", "Film étirable", "فيلم مطاطي للتغليف", "拉伸膜"], {
      terms: ["stretch", "etirable", "pallet wrapping"],
      sure: ["stretch film", "stretch wrap", "pallet wrap", "film palette"],
    }),
    type("shrink", ["Shrink film", "Film thermorétractable", "فيلم انكماشي", "收缩膜"], {
      terms: ["shrink", "pof", "retractable", "thermoretractable"],
      sure: ["shrink film", "shrink wrap"],
      except: ["shrink sleeve", "shrink label", "shrink band"],
    }),
    type("food", ["Food wrap & cling film", "Film alimentaire", "فيلم تغليف الأغذية", "食品包装膜与保鲜膜"], {
      terms: ["food", "cling", "alimentaire"],
      sure: ["cling film", "cling wrap", "food wrap", "plastic wrap"],
      except: ["food grade"],
    }),
    type("bopp", ["BOPP & CPP film", "Film BOPP et CPP", "فيلم BOPP وCPP", "BOPP 与 CPP 薄膜"], { terms: ["bopp", "cpp", "opp"] }),
    type("polyester", ["Polyester (BOPET) film", "Film polyester (BOPET)", "فيلم بوليستر (BOPET)", "聚酯（BOPET）薄膜"], { terms: ["bopet", "polyester", "pet", "mylar"] }),
    type("pe", ["PE & BOPE film", "Film PE et BOPE", "فيلم PE وBOPE", "PE 与 BOPE 薄膜"], { terms: ["pe", "bope", "ldpe", "hdpe", "polyethylene"] }),
    type("metallized", ["Metallized film", "Film métallisé", "فيلم ممعدن", "镀金属膜"], { terms: ["metallized", "metallised", "metalized", "metallise"] }),
    type("barrier", ["Barrier & lamination film", "Films barrière et de complexage", "أفلام حاجزة وأفلام تصفيح", "阻隔膜与复合膜"], {
      terms: ["barrier", "lamination", "laminating", "evoh", "barriere", "complexage"],
      except: ["sterile barrier", "flexible printed lamination", "films and lamination"],
    }),
    type("label", ["Label film", "Film pour étiquettes", "فيلم الملصقات", "标签膜"], { terms: ["label"], except: ["packaging and label", "self adhesive label"] }),
    type("protective", ["Protective film", "Film de protection", "فيلم حماية الأسطح", "保护膜"], { sure: ["protective film", "protection film", "film de protection", "films de protection"] }),
  ]),
  type("laminates", ["Laminates & roll stock", "Complexes et bobines imprimées", "رقائق مركبة ورولات مطبوعة", "复合材料与卷膜"], {
    sure: ["laminate", "lamination", "roll stock", "rollstock", "printed film", "film imprime", "films imprimes"],
    except: ["lamination film", "lamination and label film", "film lamination", "film thermal lamination", "lamination roll"],
  }),
  type("woven-sacks", ["Woven sacks", "Sacs tissés", "أكياس منسوجة", "编织袋"], {
    sure: ["woven sack", "woven bag", "pp woven", "woven pp", "woven polypropylene", "polypropylene woven", "woven poly", "raffia bag", "leno bag", "onion bag", "rice bag", "feed bag", "sac tisse", "sacs tisses", "sac raphia", "sacs raphia"],
    except: ["non woven bag", "non woven"],
  }),
  type("bag-in-box", ["Bag-in-box & aseptic bags", "Bag-in-box et poches aseptiques", "أكياس داخل صندوق وأكياس معقمة", "盒中袋与无菌袋"], {
    sure: ["bag in box", "aseptic bag", "flexibag", "liquid flexible packaging", "cubitainer", "poche aseptique", "poches aseptiques", "fontaine a vin"],
  }),
]);

const PLASTIC = type("plastic", ["Plastic bottles & containers", "Flacons et contenants en plastique", "عبوات وحاويات بلاستيكية", "塑料瓶与容器"], {
  base: true,
  terms: ["plastic", "corflute", "coroplast", "pp corrugated", "corrugated pp", "pp honeycomb", "blow molded", "blow moulded", "rigid custom packaging", "plastique"],
  except: [
    "plastic bag", "plastic carrier bag", "plastic shopping bag", "plastic garbage bag", "plastic zipper bag", "plastic wrap", "plastic film", "plastic cap", "plastic screw cap", "plastic lid", "plastic pallet", "plastic drum", "plastic barrel", "plastic pail", "plastic bucket", "plastic crate", "plastic ibc",
    "plastic strap", "plastic strapping", "plastic cup", "plastic bowl", "plastic plate", "wood plastic", "cap plastic",
    "sac plastique", "sacs plastiques", "sac en plastique", "sacs en plastique", "film plastique", "films plastiques", "palette plastique", "palettes plastiques", "fut plastique", "futs plastiques",
    "seau plastique", "seaux plastiques", "bidon plastique", "bidons plastiques", "bouchon plastique", "bouchons plastiques", "couvercle plastique", "couvercles plastiques", "gobelet plastique", "gobelets en plastique",
  ],
}, [
  type("bottles", ["Bottles", "Bouteilles et flacons", "زجاجات وقوارير", "瓶"], {
    terms: ["bottle", "bouteille", "flacon"],
    sure: ["shampoo bottle", "lotion bottle", "squeeze bottle", "airless bottle", "airless pump bottle", "foam bottle", "rigid custom bottle"],
    both: [PLASTICS, ["bottle", "bouteille", "flacon"]],
    except: FOR_BOTTLES,
  }),
  type("jars", ["Jars & tubs", "Pots", "برطمانات", "塑料罐"], {
    // Not "tub": its plural "tubes" is another product.
    terms: ["jar", "tubs", "pot"],
    sure: ["cosmetic jar", "cream jar", "jars and tubs", "pot cosmetique", "pots cosmetiques"],
    both: [PLASTICS, ["jar", "tubs", "pot"]],
  }),
  type("preforms", ["Preforms", "Préformes", "بريفورم (قوالب أولية للزجاجات)", "瓶坯"], { sure: ["preform", "preforme"], except: ["pre formed"] }),
  type("tubes", ["Squeeze tubes", "Tubes souples", "أنابيب تُعصر (تيوب)", "软管"], {
    sure: [
      "squeeze tube", "cosmetic tube", "laminated tube", "barrier tube", "flexible tube", "soft tube", "lotion tube", "toothpaste tube", "lip gloss tube", "lipstick tube", "tube packaging",
      "tube souple", "tubes souples", "tube cosmetique", "tubes cosmetiques",
    ],
  }),
  type("boxes", ["Boxes, clamshells & blisters", "Boîtes, coques et blisters", "علب شفافة وبليستر", "塑料盒与吸塑包装"], {
    terms: ["box", "clamshell", "blister", "boite"],
    sure: ["blister pack", "blister packaging", "carded packaging", "acetate box", "coque plastique"],
    both: [["pet", "petg", "pvc", "acrylic", "rpet"], ["box", "clamshell", "boite"]],
    except: ["turnover box", "tote box", "pallet box", "box liner", "bag in box"],
  }),
  type("trays", ["Trays & thermoforms", "Barquettes et thermoformés", "صواني وعبوات مشكّلة حرارياً", "托盘与吸塑件"], {
    terms: ["tray", "barquette"],
    sure: ["thermoformed", "blister tray", "meat tray", "thermoforme", "thermoformee"],
    both: [PLASTICS, ["tray", "barquette"]],
    except: ["barquette aluminium"],
  }),
  type("containers", ["Containers", "Contenants", "حاويات", "容器"], {
    terms: ["container", "contenant"],
    sure: ["rigid container", "rigid packaging container", "blow molded container"],
    both: [PLASTICS, ["container", "contenant"]],
    except: ["container liner", "intermediate bulk container", "tank container", "foam container"],
  }),
  type("corrugated", ["Corrugated plastic (PP)", "Plastique alvéolaire (PP)", "بلاستيك مموج (PP)", "中空板（PP）"], {
    sure: ["corrugated plastic", "pp corrugated", "corrugated pp", "corflute", "coroplast", "pp honeycomb", "pp hollow", "hollow sheet", "polypropylene alveolaire", "akylux"],
  }),
  type("sheets", ["Rigid films & sheets", "Films et feuilles rigides", "أفلام وألواح صلبة", "硬质片材"], {
    terms: ["sheet", "feuille"],
    sure: ["rigid film", "rigid and flexible film", "rigid and flexible packaging film", "rigid sheet", "pet sheet", "pvc sheet", "apet", "thermoforming film"],
    except: ["label sheet"],
  }),
]);

const GLASS = type("glass", ["Glass bottles & jars", "Bouteilles et pots en verre", "زجاجات وبرطمانات زجاجية", "玻璃瓶罐"], {
  base: true,
  terms: ["glass", "verre", "verrerie", "flint", "amber bottle"],
  except: ["flat glass", "automotive and architectural glass", "architectural glass", "automotive glass", "window glass", "glass fiber", "glass fibre", "fibre de verre", "for glass bottle"],
}, [
  type("bottles", ["Bottles", "Bouteilles et flacons", "زجاجات", "瓶"], {
    except: FOR_BOTTLES,
    terms: ["bottle", "bouteille", "flacon"],
    sure: ["perfume bottle", "wine bottle", "spirits bottle", "champagne bottle", "olive oil bottle", "flacon de parfum", "flacons de parfum", "bouteille de vin"],
  }),
  type("jars", ["Jars", "Pots et bocaux", "برطمانات", "罐"], { terms: ["jar", "pot", "bocal", "bocaux"], sure: ["mason jar", "candle jar", "honey jar", "jam jar", "bocal", "bocaux"] }),
  type("tubing", ["Glass tubing", "Tubes en verre", "أنابيب زجاجية", "玻璃管"], { terms: ["tubing", "tube"] }),
]);

const METAL = type("metal", ["Metal cans, tins & foil", "Boîtes métalliques, canettes et aluminium", "علب معدنية ورقائق ألومنيوم", "金属罐与铝箔"], {
  base: true,
  terms: ["metal", "aluminum", "aluminium", "tinplate", "tin", "steel can", "fer blanc", "metallique", "envases metalicos"],
  except: [
    "metal lid", "metal cap", "metal closure", "metal barrel", "metal drum", "aluminum cap", "aluminum foil bag", "aluminium foil bag", "aluminum foil pouch", "aluminum foil tape", "aluminium foil tape",
    "for aluminum", "for aluminium", "for metal", "aluminum profile", "pouch aluminum foil", "bag aluminum foil", "aluminum foil container", "aluminium foil container", "aluminum container", "aluminum tray", "ruban aluminium", "barquette aluminium", "fut metallique", "futs metalliques",
  ],
}, [
  type("cans", ["Cans", "Canettes et boîtes de conserve", "علب المشروبات والأغذية", "饮料罐与食品罐"], {
    terms: ["cans"],
    sure: ["beverage can", "beverage and food can", "food can", "tin can", "aluminum can", "aluminium can", "metal can", "can body"],
    except: ["aerosol can", "aerosol tin can", "spray can"],
  }, [
    type("beverage", ["Beverage cans", "Canettes de boisson", "علب المشروبات", "饮料罐"], { sure: ["beverage can", "beverage and food can", "beer can", "soda can", "drink can", "canette"] }),
    type("food", ["Food cans", "Boîtes de conserve", "علب الأغذية المحفوظة", "食品罐"], {
      sure: ["food can", "beverage and food can", "fish can", "tuna can", "sardine can", "boite de conserve", "boites de conserve", "boite conserve"],
    }),
  ]),
  type("aerosol", ["Aerosol cans", "Boîtiers aérosols", "علب الرذاذ (إيروسول)", "气雾罐"], { sure: ["aerosol", "aerocan", "spray can"], except: ["aerosol valve"] }),
  type("tins", ["Tin boxes", "Boîtes en fer-blanc", "علب صفيح", "马口铁盒"], {
    terms: ["box", "boite"],
    sure: ["tin box", "tea tin", "candle tin", "cookie tin", "mint tin", "metal tin", "boite metallique", "boites metalliques", "boite en fer blanc", "boites en fer blanc"],
    except: ["boite de conserve", "boites de conserve"],
  }),
  type("bottles", ["Aluminum bottles", "Bouteilles en aluminium", "زجاجات ألومنيوم", "铝瓶"], { terms: ["bottle", "bouteille", "flacon"] }),
  type("tubes", ["Aluminum tubes", "Tubes en aluminium", "أنابيب ألومنيوم", "铝管"], { terms: ["tube"] }),
  type("kegs", ["Kegs", "Fûts à bière", "براميل المشروبات (كيغ)", "啤酒桶"], { sure: ["keg", "fut a biere", "futs a biere"], except: ["pet keg", "pet plastic keg", "plastic keg"] }),
  type("foil", ["Aluminum foil", "Papier aluminium", "رقائق الألومنيوم", "铝箔"], {
    terms: ["foil"],
    sure: ["household foil", "foil roll", "papier aluminium", "papier alu"],
    except: ["foil laminate", "foil tray", "foil container", "foil bag", "foil lid"],
  }),
]);

const CLOSURES = type("closures", ["Caps, lids & pumps", "Bouchons, couvercles et pompes", "أغطية وسدادات ومضخات", "瓶盖、盖子与泵头"], { terms: ["closure", "bouchage"] }, [
  type("caps", ["Caps & closures", "Bouchons et capsules", "سدادات وأغطية الزجاجات", "瓶盖"], {
    sure: [
      "closure", "bottle cap", "screw cap", "flip top cap", "disc top cap", "crown cap", "crown cork", "child resistant cap", "plastic cap", "metal cap", "aluminum cap", "cork stopper", "natural cork", "wine cork", "bottle stopper", "pet cap",
      "bouchon", "capsule a vis", "capsules a vis",
    ],
    except: ["with screw cap", "with bamboo cap", "with plastic cap", "with metal cap", "with aluminum cap", "avec bouchon"],
  }),
  type("lids", ["Lids", "Couvercles", "أغطية العلب", "盖子"], {
    sure: ["lid", "couvercle"],
    except: [
      "with lid", "with easy open lid", "with bamboo lid", "with metal lid", "with plastic lid", "with glass lid", "with wooden lid", "with airtight lid", "with clear lid", "lid and base", "avec couvercle",
      "ibc valves, lids", "peel off lid", "heat seal lid",
    ],
  }),
  type("pumps", ["Pumps, sprayers & droppers", "Pompes, sprays et compte-gouttes", "مضخات وبخاخات وقطّارات", "泵头、喷头与滴管"], {
    sure: [
      "lotion pump", "foam pump", "cream pump", "perfume pump", "trigger sprayer", "mist sprayer", "spray pump", "crimp pump", "dropper", "dispensing system", "dispensing packaging", "dispensing pump",
      "dispensing closure", "dosing system", "fitment", "aerosol valve", "pompe a lotion", "pompes a lotion", "pompe doseuse", "pulverisateur", "compte gouttes",
    ],
    except: ["dropper bottle", "with dropper", "with lotion pump", "with foam pump", "with mist sprayer", "with trigger sprayer"],
  }),
  type("lidding", ["Lidding & seals", "Opercules et joints", "أفلام وأختام إغلاق العبوات", "封盖膜与封口垫"], {
    sure: ["lidding", "induction seal", "seal liner", "cap liner", "peel off lid", "heat seal lid", "foil lid", "opercule"],
  }),
]);

const LABELS = type("labels", ["Labels & tags", "Étiquettes", "ملصقات وبطاقات", "标签与吊牌"], {
  terms: ["label", "sticker", "etiquette", "autocollant"],
  except: [
    "label film", "label and specialty packaging film", "label printer", "label machine", "label applicator", "labels/roll", "labels per roll", "in mold label", "private label", "imprimante etiquette",
  ],
}, [
  type("self-adhesive", ["Self-adhesive labels & stickers", "Étiquettes adhésives", "ملصقات ذاتية اللصق", "不干胶标签"], {
    terms: ["self adhesive", "pressure sensitive", "sticker", "adhesive", "adhesif", "adhesive", "autocollant", "autocollante"],
  }),
  type("thermal", ["Thermal & shipping labels", "Étiquettes thermiques et d’expédition", "ملصقات حرارية وللشحن", "热敏与物流标签"], {
    terms: ["thermal", "shipping label", "barcode", "zebra", "dymo", "thermique", "etiquette d'expedition"],
  }),
  type("sheets", ["Sheet & address labels", "Étiquettes en planches", "ملصقات على أوراق وللعناوين", "单张与地址标签"], { terms: ["sheet", "address", "a4", "laser", "inkjet", "avery", "planche"] }),
  type("sleeves", ["Shrink sleeves", "Manchons rétractables", "أكمام انكماشية", "收缩套标"], {
    sure: ["shrink sleeve", "sleeve label", "shrink label", "shrink band", "stretch sleeve", "manchon retractable", "manchons retractables", "manchon thermoretractable"],
  }),
  type("tags", ["Hang tags", "Étiquettes volantes", "بطاقات تعليق", "吊牌"], { sure: ["hang tag", "hangtag", "swing tag", "price tag", "garment tag", "paper tag", "luggage tag"] }),
]);

const TRANSPORT = type("transport", ["Drums, tanks & pallets", "Fûts, cuves et palettes", "براميل وخزانات ومنصات نقالة", "桶、吨桶与托盘"], {
  terms: ["industrial packaging", "emballage industriel"],
}, [
  type("ibc", ["IBC tanks", "Cuves IBC (GRV)", "خزانات IBC", "IBC 吨桶"], {
    sure: ["ibc", "intermediate bulk container", "grv", "cuve 1000 l", "cuve 1000l"],
    except: ["ibc liner", "ibc 1000l aseptic bag", "ibc bag", "liner for ibc"],
  }, [
    type("parts", ["Valves & accessories", "Vannes et accessoires", "صمامات وملحقات", "阀门与配件"], {
      terms: ["accessories", "adapter", "adaptor", "accessoires"],
      sure: ["ibc valve", "ibc tote valve", "ibc tank valve", "ibc tap", "ibc fitting", "ibc lid", "ibc cap", "ibc adapter", "ibc adaptor", "vanne ibc", "raccord ibc", "raccords ibc"],
    }),
  ]),
  type("drums", ["Drums, pails & barrels", "Fûts, seaux et bidons", "براميل ودلاء", "桶"], {
    sure: ["drum", "barrel", "pail", "bucket", "jerry can", "jerrycan", "jerrican", "fut", "bidon", "seau", "seaux"],
    except: ["drum liner", "drum pump", "fut a biere", "futs a biere"],
  }, [
    type("steel", ["Steel drums", "Fûts en acier", "براميل فولاذية", "钢桶"], { terms: ["steel", "metal", "metallique", "acier"] }),
    type("plastic", ["Plastic drums", "Fûts en plastique", "براميل بلاستيكية", "塑料桶"], { terms: ["plastic", "hdpe", "plastique", "pehd"] }),
    type("fiber", ["Fiber drums", "Fûts en carton", "براميل كرتونية", "纸桶"], { terms: ["fiber", "fibre", "carton"] }),
    type("pails", ["Pails & buckets", "Seaux", "دلاء", "提桶"], { sure: ["pail", "bucket", "seau", "seaux"] }),
    type("jerrycans", ["Jerrycans", "Jerricans et bidons", "جراكن", "扁桶（方桶）"], { sure: ["jerry can", "jerrycan", "jerrican", "bidon"] }),
  ]),
  type("fibc", ["Bulk bags (FIBC)", "Big bags (FIBC)", "أكياس ضخمة (FIBC)", "吨袋（FIBC）"], { sure: ["fibc", "big bag", "jumbo bag", "bulk bag", "ton bag", "super sack"] }),
  type("liners", ["Liners & flexitanks", "Housses et flexitanks", "بطانات وخزانات مرنة", "内衬袋与液袋"], {
    sure: ["ibc liner", "liner for ibc", "form fit liner", "container liner", "drum liner", "box liner", "bulk liner", "flexitank", "flexi tank", "housse"],
  }),
  type("crates", ["Crates & turnover boxes", "Caisses et bacs", "صناديق نقل بلاستيكية", "周转箱"], {
    sure: ["crate", "turnover box", "tote box", "pallet box", "logistic box", "euro container", "storage bin", "bac gerbable", "bacs gerbables", "bac plastique", "bacs plastiques", "caisse palette", "caisses palettes"],
    except: ["wooden crate", "wood crate"],
  }),
  type("pallets", ["Pallets", "Palettes", "منصات نقالة", "托盘"], {
    sure: ["pallet", "palet", "slip sheet", "palette bois", "palettes bois", "palette en bois", "palettes en bois", "palette plastique", "palettes plastiques", "palette europe", "europalette"],
    except: ["pallet wrap", "pallet wrapping", "pallet box", "pallet strap", "pallet cover", "pallet rack", "pallet stretch", "ibc valves, lids, pallets"],
  }),
]);

const FOOD_SERVICE = type("food-service", ["Cups, bowls & takeaway", "Gobelets, bols et vente à emporter", "أكواب وأوعية وتغليف الوجبات الجاهزة", "杯碗与外卖包装"], {
  terms: ["foodservice", "food service", "takeaway", "take away", "take out", "takeout", "catering", "vente a emporter", "a emporter", "restauration"],
}, [
  type("cups", ["Cups", "Gobelets", "أكواب", "杯子"], { sure: ["cup", "gobelet"], except: ["cup filling", "suction cup", "cup lid", "cup sleeve"] }, [
    type("paper", ["Paper cups", "Gobelets en carton", "أكواب ورقية", "纸杯"], { terms: ["paper", "papier", "carton"], sure: ["coffee cup"], except: ["paper box"] }),
    type("plastic", ["Plastic cups", "Gobelets en plastique", "أكواب بلاستيكية", "塑料杯"], { terms: ["plastic", "pet", "pp", "pla", "plastique"] }),
  ]),
  type("bowls", ["Bowls", "Bols et saladiers", "أوعية", "碗"], { sure: ["bowl", "soup cup", "bol carton", "bols en carton", "bol kraft", "bols kraft", "saladier"] }),
  type("boxes", ["Takeaway boxes & containers", "Boîtes et barquettes repas", "علب الوجبات الجاهزة", "外卖盒与餐盒"], {
    terms: ["container"],
    sure: [
      "food container", "foam container", "takeaway box", "take away box", "take out box", "lunch box", "burger box", "pizza box", "noodle box", "sandwich box", "salad box", "cake box", "meal box", "bento box",
      "food box", "meal prep container", "bagasse clamshell", "boite a pizza", "boites a pizza", "boite burger", "boites burger", "boite repas", "boites repas",
    ],
    except: ["foil container"],
  }),
  type("tableware", ["Plates, cutlery & straws", "Assiettes, couverts et pailles", "أطباق وأدوات مائدة ومصاصات", "餐盘、餐具与吸管"], {
    sure: [
      "paper plate", "plastic plate", "bagasse plate", "disposable plate", "cutlery", "tableware", "paper straw", "drinking straw", "wooden spoon", "wooden fork",
      "assiette carton", "assiettes en carton", "couverts jetables", "couverts en bois", "paille en papier", "pailles en papier",
    ],
  }),
  type("foil", ["Foil containers", "Barquettes en aluminium", "أوعية ألومنيوم", "铝箔餐盒"], {
    sure: [
      "foil container", "foil tray", "foil pan", "aluminum container", "aluminum tray", "aluminium tray", "aluminum foil container", "aluminium foil container",
      "barquette aluminium", "barquettes aluminium", "barquette alu", "barquettes alu", "barquettes en aluminium",
    ],
  }),
]);

const MEDICAL = type("medical", ["Medical & pharma packaging", "Emballages médicaux et pharmaceutiques", "تغليف طبي وصيدلاني", "医药包装"], {
  terms: ["medical", "medical device", "healthcare", "pharma", "pharmaceutical", "injectable", "medicine", "pharmaceutique", "medicament"],
}, [
  type("sterile", ["Sterile barrier packaging", "Emballages stériles", "تغليف معقم", "无菌屏障包装"], {
    terms: ["sterile"],
    sure: ["sterile barrier", "sterilization pouch", "sterilisation pouch", "sterilization reel", "medical pouch", "tyvek", "sachet de sterilisation", "sachets de sterilisation"],
  }),
  type("vials", ["Vials & ampoules", "Flacons injectables et ampoules", "قوارير وأمبولات دوائية", "西林瓶与安瓿"], { sure: ["vial", "ampoule", "ampule"] }),
  type("bottles", ["Pill bottles", "Flacons à comprimés", "زجاجات الأقراص", "药瓶"], { sure: ["pill bottle", "medicine bottle", "tablet bottle", "capsule bottle", "vitamin bottle", "supplement bottle", "flacon a comprimes"] }),
  type("pill-boxes", ["Pill boxes", "Piluliers", "علب تنظيم الأدوية", "药盒"], { sure: ["pill box", "pill organizer", "pill organiser", "pill case", "pilulier"] }),
  type("blister", ["Blister films & trays", "Films blister et barquettes", "أفلام وصواني بليستر", "药用泡罩膜与吸塑盘"], {
    terms: ["blister", "thermoformed", "tray", "barquette"],
    sure: ["blister film", "blister foil", "ptp foil"],
  }),
  type("ice-packs", ["Ice & gel packs", "Pains de glace et poches de gel", "أكياس ثلج وجل للتبريد", "冰袋"], {
    sure: ["ice pack", "gel pack", "cold pack", "ice bag", "cooling pack", "dry ice pack", "pain de glace", "pains de glace", "poche de glace", "poche gel"],
  }),
]);

const PROTECTIVE = type("protective", ["Protective packaging", "Calage et protection", "تغليف واقٍ", "缓冲保护包装"], {
  terms: ["protective packaging", "cushioning", "calage", "emballage de protection"],
}, [
  type("bubble", ["Bubble wrap & air cushions", "Film à bulles et coussins d’air", "غلاف فقاعي ووسائد هوائية", "气泡膜与气垫"], {
    sure: ["bubble wrap", "bubble film", "bubble roll", "air bubble", "air cushion", "air pillow", "air column", "film bulle", "film a bulles", "papier bulle", "papier a bulles", "coussin d'air", "coussins d'air"],
  }),
  type("foam", ["Foam", "Mousse", "رغوة تغليف", "泡棉"], {
    terms: ["foam", "mousse"],
    sure: ["packaging foam", "epe foam", "eva foam", "epp foam", "pe foam", "foam insert", "foam sheet", "foam roll", "foam corner", "foam box", "eps box", "polystyrene box", "mousse de protection"],
    except: ["foam container", "pe foam tape", "eva foam tape"],
  }),
  type("paper", ["Void fill & cushioning paper", "Papier de calage", "ورق وحشوات ملء الفراغ", "填充纸与缓冲纸"], {
    sure: ["void fill", "honeycomb paper", "crinkle paper", "packing paper", "shredded paper", "paper cushion", "papier de calage", "frisure"],
  }),
  type("edges", ["Edge protectors & layer pads", "Cornières et intercalaires", "زوايا حماية وفواصل طبقات", "护角与垫板"], {
    sure: ["edge protector", "corner protector", "edge board", "edgeboard", "angle board", "layer pad", "corniere carton", "cornieres carton", "intercalaire"],
  }),
  type("dunnage", ["Dunnage bags", "Sacs de calage gonflables", "أكياس هوائية لتثبيت الحمولة", "充气垫舱袋"], { sure: ["dunnage", "sac de calage", "sacs de calage"] }),
]);

const TAPES = type("tapes", ["Tapes", "Rubans adhésifs", "أشرطة لاصقة", "胶带"], {
  terms: ["tape", "ruban adhesif", "rubans adhesifs", "ruban d'emballage"],
  except: ["tape measure", "measuring tape", "tape machine", "tape recorder"],
}, [
  type("packing", ["Packing tape", "Ruban d’emballage", "شريط تغليف", "封箱胶带"], {
    terms: ["bopp", "opp", "packing", "packaging", "carton sealing", "sealing tape", "box tape", "emballage"],
    sure: ["packing tape", "packaging tape", "carton sealing tape", "parcel tape", "ruban d'emballage"],
  }),
  type("double-sided", ["Double-sided tape", "Double face", "شريط لاصق بوجهين", "双面胶"], { terms: ["double sided", "double side", "double coated", "double face"] }),
  type("paper", ["Paper & water-activated tape", "Ruban kraft et gommé", "شريط ورقي وشريط يُفعَّل بالماء", "牛皮纸与湿水胶带"], {
    sure: ["kraft tape", "kraft paper tape", "paper tape", "gummed tape", "water activated tape", "ruban kraft", "ruban gomme"],
    except: ["crepe paper tape", "washi paper tape"],
  }),
  type("masking", ["Masking & washi tape", "Ruban de masquage", "شريط تغطية", "美纹纸与和纸胶带"], { sure: ["masking tape", "painter tape", "painters tape", "crepe paper tape", "washi tape", "washi paper tape", "ruban de masquage"] }),
  type("cloth", ["Duct & cloth tape", "Toile adhésive", "شريط قماشي", "布基胶带"], { sure: ["duct tape", "cloth tape", "gaffer tape", "toile adhesive"] }),
  type("reinforced", ["Filament & reinforced tape", "Ruban armé", "شريط مقوى بالألياف", "纤维增强胶带"], { terms: ["reinforced", "fiberglass"], sure: ["filament tape", "reinforced tape", "strapping tape", "ruban arme"] }),
  type("technical", ["Foil, foam & heat-resistant tape", "Ruban aluminium, mousse et haute température", "شريط ألومنيوم ورغوي ومقاوم للحرارة", "铝箔、泡棉与耐高温胶带"], {
    terms: ["foil", "foam", "kapton", "polyimide", "high temperature", "ptfe", "aluminium", "mousse"],
    sure: ["kapton tape", "polyimide tape"],
  }),
]);

const STRAPPING = type("strapping", ["Strapping, lashing & rope", "Cerclage, arrimage et cordes", "أحزمة الربط والتثبيت والحبال", "打包带、捆绑带与绳索"], {
  terms: ["strapping", "lashing", "cerclage", "arrimage"],
  except: ["strapping tape", "strapping machine"],
}, [
  type("bands", ["Strapping bands", "Feuillards de cerclage", "أحزمة الربط", "打包带"], {
    sure: ["strapping", "strapping band", "pet strap", "pp strap", "polyester strap", "steel strap", "composite strap", "cord strap", "packing strap", "feuillard"],
    except: ["strapping tape", "strapping machine"],
  }),
  type("lashing", ["Lashing straps", "Sangles d’arrimage", "أحزمة تثبيت الحمولة", "捆绑带"], { sure: ["lashing", "ratchet strap", "tie down strap", "cargo strap", "sangle d'arrimage", "sangles d'arrimage"] }),
  type("ropes", ["Rope & twine", "Cordes et ficelles", "حبال وخيوط ربط", "绳索与捆扎绳"], { sure: ["packing rope", "packaging rope", "twine", "jute rope", "cotton rope", "pp rope", "ficelle", "corde"] }),
]);

const TEXTILE = type("textile", ["Fabric bags", "Sacs en tissu", "أكياس قماشية", "布袋"], { terms: ["fabric bag", "textile bag", "sac en tissu", "sacs en tissu", "sac tissu"] }, [
  type("cotton", ["Cotton & canvas bags", "Sacs en coton et toile", "أكياس قطنية وقماش الكانفاس", "棉布与帆布袋"], {
    sure: ["tote bag"],
    both: [["cotton", "canvas", "coton", "en toile"], ["bag", "sac", "tote"]],
    except: ["drawstring bag", "nonwoven tote bag", "non woven tote bag", "jute tote bag", "sac a cordon"],
  }),
  type("jute", ["Jute bags", "Sacs en jute", "أكياس الجوت", "黄麻袋"], { both: [["jute", "burlap", "hessian"], ["bag", "sack", "sac"]] }),
  type("drawstring", ["Drawstring & dust bags", "Pochons et sacs à cordon", "أكياس بحبل وأكياس حفظ", "束口袋与防尘袋"], {
    sure: ["drawstring bag", "drawstring pouch", "dust bag", "velvet bag", "velvet pouch", "organza bag", "satin bag", "cotton pouch", "pochon", "sac a cordon"],
  }),
  type("nonwoven", ["Nonwoven bags", "Sacs non-tissés", "أكياس غير منسوجة", "无纺布袋"], {
    both: [["nonwoven", "non woven", "non tisse"], ["bag", "tote", "sac"]],
  }),
]);

const WOOD = type("wood", ["Wooden boxes & crates", "Caisses et coffrets en bois", "صناديق خشبية", "木箱与木盒"], {
  base: true,
  terms: ["wooden packaging"],
  both: [["wooden", "wood", "bamboo", "plywood", "bois"], ["box", "crate", "case", "caisse", "coffret", "boite"]],
  except: ["bamboo lid", "wood grain"],
});

const DISPLAYS = type("displays", ["Retail displays", "PLV et présentoirs", "منصات وحوامل عرض", "零售展示架"], {
  terms: [
    "retail display", "point of sale", "point of purchase", "pos display", "pop display", "floor display", "counter display", "display stand", "display rack", "display unit", "display packaging", "display box",
    "cardboard display", "corrugated display", "presentoir", "plv",
  ],
});

const MACHINERY = type("machinery", ["Packaging machinery", "Machines d’emballage", "آلات التعبئة والتغليف", "包装机械"], {
  only: true,
  terms: ["machine", "machinery", "packaging equipment", "processing equipment", "packaging line", "filling line", "bottling line", "production line", "label printer", "label applicator"],
  except: [
    "hand and machine", "for machine", "machine use", "film etirable machine", "film machine", "vending machine", "coffee machine", "pos machine",
    ...["stretch", "roll", "grade", "film", "wrap", "strapping", "packing tape", "packaging tape", "length", "glazed", "made"].map((word) => `machine ${word}`),
  ],
}, [
  type("filling", ["Filling & bottling machines", "Remplisseuses et lignes d’embouteillage", "آلات التعبئة", "灌装机"], {
    sure: ["filling machine", "filling line", "bottling line", "bottling machine", "filling, capping", "filling and capping", "remplisseuse", "ligne d'embouteillage", "embouteilleuse"],
  }),
  type("sealing", ["Sealing & wrapping machines", "Scelleuses et banderoleuses", "آلات الإغلاق واللف", "封口机与缠绕机"], {
    sure: ["sealing machine", "wrapping machine", "strapping machine", "shrink machine", "carton sealer", "vacuum packing machine", "vacuum packaging machine", "emballage sous vide", "scelleuse", "banderoleuse", "cercleuse", "fardeleuse"],
  }),
  type("labeling", ["Labeling machines", "Étiqueteuses", "آلات وضع الملصقات", "贴标机"], { sure: ["labeling machine", "labelling machine", "label applicator", "etiqueteuse"] }),
  type("printers", ["Label & date printers", "Imprimantes d’étiquettes et marqueurs", "طابعات الملصقات والتواريخ", "标签与日期打印机"], {
    sure: ["label printer", "coding machine", "date printing machine", "inkjet coder", "imprimante d'etiquettes", "imprimantes d'etiquettes"],
  }),
  type("making", ["Machines that make packaging", "Machines de fabrication d’emballages", "آلات تصنيع مواد التغليف", "包装制品生产设备"], {
    sure: ["making machine", "forming machine", "blowing machine", "blow molding machine", "thermoforming machine", "slitting machine", "extrusion machine", "paper cup machine", "paper bag machine"],
  }),
  type("food", ["Food processing equipment", "Équipements agroalimentaires", "معدات تصنيع الأغذية", "食品加工设备"], { sure: ["food processing equipment", "food processing machine", "food processing line", "equipement agroalimentaire", "equipements agroalimentaires"] }),
]);

/* ------------------------------------ Chips ------------------------------------ */

/** 750 ml is also sold as 75 cl, 0.75 L and 0,75 L. */
const ml = (n: number, ounces = "") => {
  const inLiters = [`${n / 1000}`, `${n / 1000}`.replace(".", ",")].flatMap((l) => spelled(l, "l", "liter", "litre"));
  return value(`${n}ml`, `${n} ml${ounces && ` (${ounces} oz)`}`, [...spelled(`${n}`, "ml", "cc"), ...(n % 10 ? [] : spelled(`${n / 10}`, "cl")), ...inLiters]);
};
const oz = (n: string) => value(`${n}oz`, `${n} oz`, spelled(n, "oz", "ounce"));
const liters = (n: string, ...more: string[]) => value(`${n}l`, `${n} L`, [...spelled(n, "l", "liter", "litre", "ltr"), ...more]);
/** Neck widths, with the thread sizes that share them: "24/410" is a 24 mm neck. */
const neck = (n: string, ...threads: string[]) => value(n, [`${n} mm neck`, `Col ${n} mm`, `عنق ${n} مم`, `${n} 毫米瓶口`], [...spelled(n, "mm"), ...threads]);

export const PACKAGING: CategoryFilterTree = {
  id: "packaging",
  category: "Packaging",
  types: [PAPER, FLEXIBLE, PLASTIC, MEDICAL, FOOD_SERVICE, CLOSURES, GLASS, TRANSPORT, METAL, LABELS, PROTECTIVE, DISPLAYS, TAPES, STRAPPING, TEXTILE, WOOD, MACHINERY],
  attributes: [
    {
      id: "material",
      values: materials(
        "paper", "kraft", "cardboard", "pet", "pp", "pe", "hdpe", "ldpe", "ps", "eps", "pvc", "nylon", "eva", "acrylic", "plastic", "polyester", "glass", "aluminum", "tinplate", "steel", "stainless",
        "wood", "bamboo", "cotton", "jute", "nonwoven", "silicone", "rubber",
      ).concat(
        value("pla", ["PLA / PBAT material", "En PLA / PBAT", "من PLA / PBAT", "PLA / PBAT 材质"], ["pla", "pbat", "corn starch", "cornstarch"]),
        value("bagasse", ["Bagasse material", "En bagasse (canne à sucre)", "من تفل قصب السكر", "甘蔗渣材质"], ["bagasse", "sugarcane"]),
      ),
    },
    {
      id: "feature",
      values: [
        ...features("food-grade", "custom", "waterproof", "moisture-resistant", "heat-resistant", "heavy-duty", "antistatic", "explosion-proof", "eco-friendly", "recycled", "self-adhesive", "foldable", "insulated"),
        value("recyclable", ["Recyclable", "Recyclable", "قابل لإعادة التدوير", "可回收"], ["recyclable", "recycle ready", "recycleready"]),
        value("biodegradable", ["Biodegradable", "Biodégradable", "قابل للتحلل", "可降解"], ["biodegradable"]),
        value("compostable", ["Compostable", "Compostable", "قابل للتحويل إلى سماد", "可堆肥"], ["compostable"]),
        value("disposable", ["Disposable", "Jetable", "للاستعمال مرة واحدة", "一次性"], ["disposable", "single use", "jetable", "einweg"]),
        value("reusable", ["Reusable", "Réutilisable", "قابل لإعادة الاستخدام", "可重复使用"], ["reusable", "returnable", "reutilisable"]),
        value("high-barrier", ["High barrier", "Haute barrière", "عازل عالي الأداء", "高阻隔"], ["high barrier", "barrier film", "barrier tube", "evoh", "haute barriere"], ["sterile barrier"]),
        value("aseptic", ["Aseptic or sterile", "Aseptique ou stérile", "معقم", "无菌"], ["aseptic", "asepto", "sterile", "aseptique"]),
        value("airtight", ["Airtight", "Hermétique", "محكم الإغلاق", "密封"], ["airtight", "air tight", "hermetic", "hermetique"]),
        value("leakproof", ["Leakproof", "Anti-fuite", "مانع للتسرب", "防漏"], ["leak proof", "leakproof", "anti leak", "anti fuite"]),
        value("bpa-free", ["BPA-free", "Sans BPA", "خالٍ من BPA", "不含双酚 A"], ["bpa free", "sans bpa"]),
        value("child-resistant", ["Child-resistant", "Sécurité enfant", "مقاوم لعبث الأطفال", "儿童安全"], ["child resistant", "child proof", "childproof", "crc", "securite enfant"]),
        value("tamper-evident", ["Tamper-evident", "Inviolable", "يكشف العبث", "防拆"], ["tamper evident", "tamper proof", "inviolable"]),
        value("microwave-safe", ["Microwave-safe", "Compatible micro-ondes", "صالح للميكروويف", "可微波"], ["microwave", "microwavable", "micro ondes"]),
        value("smell-proof", ["Smell-proof", "Anti-odeur", "مانع للروائح", "防异味"], ["smell proof", "odor proof", "anti odeur"]),
        value("stackable", ["Stackable", "Empilable", "قابل للتكديس", "可堆叠"], ["stackable", "nestable", "gerbable", "empilable"]),
        value("refillable", ["Refillable", "Rechargeable", "قابل لإعادة التعبئة", "可补充装"], ["refillable", "refill"]),
      ],
    },
    {
      id: "print",
      values: [
        value("printed", ["Printed", "Imprimé", "مطبوع", "印刷"], ["printed", "printing", "imprime", "imprimee", "multi colour", "multi color"], ["printing factory", "printing co", "printing and packaging", "3d printing"]),
        value("offset", ["Offset printing", "Impression offset", "طباعة أوفست", "胶印"], ["offset"]),
        value("flexo", ["Flexo printing", "Impression flexo", "طباعة فلكسو", "柔版印刷"], ["flexo", "flexographic", "flexographie"]),
        value("digital", ["Digital printing", "Impression numérique", "طباعة رقمية", "数码印刷"], ["digital printing", "digitally printed", "impression numerique"]),
        value("gravure", ["Gravure printing", "Impression hélio", "طباعة غائرة", "凹版印刷"], ["gravure", "rotogravure", "heliogravure"]),
        value("silkscreen", ["Silkscreen printing", "Sérigraphie", "طباعة بالشاشة الحريرية", "丝网印刷"], ["silk screen", "silkscreen", "screen printing", "serigraphie"]),
      ],
    },
    {
      id: "finish",
      values: [
        ...finishes("matte", "glossy", "embossed", "frosted", "clear"),
        value("foil-stamped", ["Foil-stamped finish", "Dorure à chaud", "ختم حراري بالرقائق", "烫金"], ["foil stamping", "foil stamped", "hot stamping", "gold foil", "dorure"]),
        value("spot-uv", ["Spot UV finish", "Vernis sélectif UV", "طلاء UV موضعي", "局部 UV"], ["spot uv", "uv coating", "vernis selectif"]),
        value("debossed", ["Debossed finish", "Finition débossée", "تشطيب بنقش غائر", "压凹"], ["debossed", "debossing"]),
        value("holographic", ["Holographic finish", "Finition holographique", "تشطيب هولوغرافي", "镭射效果"], ["holographic", "hologram", "holographique"]),
        value("die-cut", ["Die-cut", "Découpé à la forme", "مقصوص بالقالب", "模切"], ["die cut", "decoupe a la forme"]),
      ],
    },
    {
      id: "shape",
      values: [
        ...shapes("round", "square", "rectangular", "hexagonal", "oval"),
        value("cylinder", ["Cylinder shape", "Forme cylindrique", "شكل أسطواني", "圆柱形"], ["cylinder", "cylindrical", "cylindrique"]),
        value("heart", ["Heart shape", "Forme cœur", "شكل قلب", "心形"], ["heart shape", "heart shaped", "forme coeur"]),
      ],
    },
    {
      id: "bag",
      under: ["flexible", "paper/bags", "textile"],
      values: [
        value("stand-up", ["Stand-up bag", "Sachet doypack", "كيس قائم", "自立袋"], ["stand up", "standup", "doypack", "doy pack"]),
        value("flat-bottom", ["Flat bottom", "Fond plat", "قاع مسطح", "平底"], ["flat bottom", "square bottom", "block bottom", "4d bag", "fond plat", "fond carre"]),
        value("gusset", ["Side gusset", "Soufflet latéral", "طيات جانبية", "侧边风琴"], ["gusset", "gusseted", "soufflet"]),
        value("zipper", ["Resealable zipper", "Fermeture zip", "سحّاب قابل لإعادة الإغلاق", "可重封拉链"], ["zipper", "zip lock", "ziplock", "resealable", "reclosable", "zip"]),
        value("spout", ["With spout", "Avec bec verseur", "بفوهة سكب", "带吸嘴"], ["spout", "spouted", "bec verseur"]),
        value("vacuum", ["Vacuum bag", "Sous vide", "تفريغ هواء", "真空袋"], ["vacuum", "sous vide"]),
        value("retort", ["Retort (sterilizable)", "Stérilisable (retort)", "قابل للتعقيم (ريتورت)", "蒸煮袋"], ["retort"]),
        value("heat-seal", ["Heat-seal", "Thermoscellable", "لحام حراري", "热封"], ["heat seal", "heat sealable", "three side seal", "3 side seal", "thermoscellable"]),
        value("die-cut-handle", ["Die-cut handle", "Poignée découpée", "مقبض مقصوص", "冲孔手提"], ["die cut handle", "d cut", "poignee decoupee"]),
        value("handle", ["Rope or twisted handle", "Poignées corde ou torsadées", "مقابض حبل أو ملتوية", "绳提或扭绳提手"], ["rope handle", "twisted handle", "ribbon handle", "flat handle", "poignee torsadee", "poignees torsadees"]),
        value("window", ["With window", "Avec fenêtre", "بنافذة شفافة", "带视窗"], ["window", "fenetre"]),
        value("drawstring", ["Drawstring", "À cordon", "بحبل سحب", "束口"], ["drawstring", "a cordon"]),
      ],
    },
    {
      id: "wrap",
      under: ["flexible/films"],
      values: [
        value("hand", ["For hand wrapping", "Pour banderolage manuel", "للّف اليدوي", "手工用"], ["hand", "manual", "hand roll", "manuel"]),
        value("machine", ["For machine wrapping", "Pour machine", "للّف الآلي", "机用"], ["machine", "machine roll"]),
        value("jumbo", ["Jumbo roll", "Bobine mère (jumbo)", "رول جامبو", "大卷母卷"], ["jumbo", "master roll"]),
        value("colored", ["Colored film", "Film coloré", "فيلم ملون", "彩色膜"], ["colored", "coloured", "black film", "color stretch", "film noir"]),
      ],
    },
    { id: "thickness", under: ["flexible", "tapes"], values: figures(["# micron", "# microns", "# ميكرون", "# 微米"], ["micron", "mic", "um", "µm", "μm"], "10", "12", "15", "17", "18", "20", "23", "25", "30", "40", "50", "60", "80", "100", "120") },
    { id: "grammage", under: ["paper", "textile"], values: figures("# g/m²", ["gsm", "g/m2", "g/m²"], "17", "60", "70", "80", "100", "120", "150", "200", "250", "300", "350", "400") },
    {
      id: "box",
      under: ["paper/corrugated", "paper/mailer", "paper/folding", "paper/rigid", "plastic/boxes", "wood", "metal/tins", "food-service/boxes"],
      values: [
        value("magnetic", ["Magnetic closure", "Fermeture aimantée", "إغلاق مغناطيسي", "磁吸翻盖"], ["magnetic", "magnet", "aimante", "aimantee"]),
        value("drawer", ["Drawer box", "Boîte tiroir", "علبة بدرج", "抽屉盒"], ["drawer", "sliding box", "tiroir"]),
        value("lid-base", ["Lid and base", "Fond et couvercle", "غطاء وقاعدة", "天地盖"], ["lid and base", "lid and bottom", "lift off lid", "fond et couvercle"]),
        value("window", ["With window", "Avec fenêtre", "بنافذة شفافة", "带视窗"], ["window", "fenetre"]),
        value("ribbon", ["With ribbon", "Avec ruban", "بشريط زينة", "带丝带"], ["ribbon", "avec ruban"]),
        value("handle", ["With handle", "Avec poignée", "بمقبض", "带提手"], ["handle", "poignee"]),
        value("inserts", ["With inserts", "Avec calage intérieur", "بحشوات داخلية", "带内托"], ["insert", "divider", "calage interieur"]),
      ],
    },
    {
      id: "plies",
      under: ["paper/corrugated", "paper/mailer"],
      values: [
        value("3", ["Single wall (3-ply)", "Simple cannelure (3 plis)", "جدار واحد (3 طبقات)", "单瓦楞（三层）"], ["3 ply", "3 layer", "single wall", "simple cannelure"]),
        value("5", ["Double wall (5-ply)", "Double cannelure (5 plis)", "جدار مزدوج (5 طبقات)", "双瓦楞（五层）"], ["5 ply", "5 layer", "double wall", "double cannelure"]),
        value("7", ["Triple wall (7-ply)", "Triple cannelure (7 plis)", "جدار ثلاثي (7 طبقات)", "三瓦楞（七层）"], ["7 ply", "7 layer", "triple wall", "triple cannelure"]),
        value("e-flute", ["E-flute", "Micro-cannelure E", "تمويج E", "E 瓦"], ["e flute", "micro cannelure"]),
      ],
    },
    {
      id: "closure",
      under: ["closures", "plastic/bottles", "plastic/jars", "plastic/tubes", "glass", "metal", "medical/bottles", "medical/vials"],
      values: [
        value("screw", ["Screw cap", "Bouchon à vis", "غطاء لولبي", "螺旋盖"], ["screw cap", "screw top", "screw lid", "threaded cap", "bouchon a vis"]),
        value("flip-top", ["Flip-top cap", "Bouchon à charnière", "غطاء قلاب", "翻盖"], ["flip top", "flip cap", "bouchon a charniere"]),
        value("disc-top", ["Disc-top cap", "Bouchon disc-top", "غطاء قرصي", "千秋盖"], ["disc top", "disc cap"]),
        value("pump", ["Pump", "Pompe", "مضخة", "泵头"], ["pump", "pompe"]),
        value("airless", ["Airless pump", "Pompe airless", "مضخة بلا هواء", "真空泵头"], ["airless"]),
        value("spray", ["Spray", "Spray", "بخاخ", "喷雾"], ["spray", "sprayer", "mist", "atomizer", "pulverisateur"]),
        value("dropper", ["Dropper", "Compte-gouttes", "قطّارة", "滴管"], ["dropper", "compte gouttes"]),
        value("roll-on", ["Roll-on", "Roll-on (bille)", "رول أون", "滚珠"], ["roll on", "roller ball", "roller bottle"]),
        value("cork", ["Cork", "Bouchon en liège", "سدادة فلين", "软木塞"], ["cork", "liege"], ["crown cork"]),
        value("crown", ["Crown cap", "Capsule couronne", "غطاء تاجي", "皇冠盖"], ["crown cap", "crown cork", "capsule couronne"]),
        value("crimp", ["Crimp seal", "Sertissage", "إغلاق بالتجعيد", "轧盖"], ["crimp", "crimped", "flip off"]),
        value("stopper", ["Rubber stopper", "Bouchon en caoutchouc", "سدادة مطاطية", "胶塞"], ["rubber stopper", "bouchon caoutchouc"]),
        value("swing-top", ["Swing top", "Bouchon mécanique", "سدادة متأرجحة", "摇摆盖"], ["swing top", "bouchon mecanique"]),
        value("easy-open", ["Easy-open end", "Ouverture facile", "فتح سهل", "易拉盖"], ["easy open", "eoe", "pull tab", "ring pull", "ouverture facile"]),
        value("bamboo", ["Bamboo lid", "Couvercle en bambou", "غطاء خيزران", "竹盖"], ["bamboo lid", "bamboo cap", "couvercle bambou"]),
        value("metal", ["Metal lid", "Couvercle métallique", "غطاء معدني", "金属盖"], ["metal lid", "metal cap", "aluminum cap", "tin lid"]),
      ],
    },
    {
      id: "neck",
      under: ["closures", "plastic/preforms"],
      values: [
        neck("13"), neck("18", "18/410", "18/415"), neck("20", "20/410", "20/400", "20/415"), neck("24", "24/410", "24/400", "24/415"), neck("28", "28/410", "28/400", "pco1810", "pco 1810", "pco1881", "pco 1881"),
        neck("30"), neck("38", "38/400"), neck("45"), neck("48"), neck("55"),
      ],
    },
    {
      id: "capacity",
      under: ["plastic", "glass", "metal", "food-service", "transport", "medical", "flexible/pouches", "flexible/bag-in-box", "paper/liquid", "closures"],
      values: apart([
        ml(2), ml(3), ml(5), ml(10), ml(15), ml(20), ml(30, "1"), ml(50), ml(60, "2"), ml(80), ml(100), ml(120, "4"), ml(150), ml(200), ml(250, "8"), ml(300), ml(330), ml(350, "12"), ml(375), ml(400), ml(500, "16"), ml(700), ml(750),
        ...["1", "2", "4", "6", "8", "10", "12", "14", "16", "20", "24", "32"].map(oz),
        liters("1", "1000ml", "1000 ml", "100cl", "100 cl"), liters("1.5", "1,5l", "1,5 l", "1,5 litre", "1500ml", "1500 ml"), liters("2"), liters("2.5", "2,5l", "2,5 l", "2,5 litre"), liters("3"), liters("5"), liters("10"), liters("18"), liters("20", "5 gallon"), liters("25"), liters("30"), liters("50"), liters("120"),
        value("200l", "200–230 L (55 gal)", ["200", "205", "208", "210", "216", "220", "230"].flatMap((n) => spelled(n, "l", "liter", "litre", "ltr")).concat("55 gallon", "55 gal")),
        liters("500"), liters("1000", "275 gallon", "1000 kg ibc"), liters("1200", "330 gallon"), liters("1500"), liters("16000"), liters("20000"), liters("24000"),
      ]),
    },
    {
      id: "glass-color",
      under: ["glass", "medical/vials"],
      values: [
        value("clear", ["Clear (flint) glass", "Verre transparent", "زجاج شفاف", "透明玻璃"], ["clear", "flint", "transparent"]),
        value("amber", ["Amber glass", "Verre ambré", "زجاج كهرماني", "琥珀色玻璃"], ["amber", "brown", "ambre"]),
        value("frosted", ["Frosted glass", "Verre dépoli", "زجاج مصنفر", "磨砂玻璃"], ["frosted", "depoli"]),
        value("green", ["Green glass", "Verre vert", "زجاج أخضر", "绿色玻璃"], ["green", "vert"]),
        value("blue", ["Blue glass", "Verre bleu", "زجاج أزرق", "蓝色玻璃"], ["blue", "cobalt", "bleu"]),
        value("black", ["Black glass", "Verre noir", "زجاج أسود", "黑色玻璃"], ["black", "noir"]),
        value("white", ["White or opal glass", "Verre blanc ou opale", "زجاج أبيض أو أوبال", "白色或乳白玻璃"], ["white", "opal", "blanc", "opale"]),
      ],
    },
    {
      id: "glass-type",
      under: ["glass", "medical/vials"],
      values: [
        value("1", ["Type I glass", "Verre de type I", "زجاج نوع I", "I 型玻璃"], ["type i", "type 1", "borosilicate"]),
        value("2", ["Type II glass", "Verre de type II", "زجاج نوع II", "II 型玻璃"], ["type ii", "type i ii", "type 2"]),
        value("3", ["Type III glass", "Verre de type III", "زجاج نوع III", "III 型玻璃"], ["type iii", "type i ii iii", "type 3", "soda lime"]),
      ],
    },
    {
      id: "label-format",
      under: ["labels"],
      values: [
        value("roll", ["Labels on rolls", "Étiquettes en rouleau", "ملصقات على رول", "卷装标签"], ["roll", "rouleau", "rouleaux"]),
        value("sheet", ["Labels on sheets", "Étiquettes en feuille", "ملصقات على أوراق", "张装标签"], ["sheet", "a4", "feuille", "planche"]),
        value("4x6", ["4 × 6 in", "10 × 15 cm", "10 × 15 سم", "10 × 15 厘米"], ["4 x 6", "100 x 150", "100 x 150mm", "10 x 15", "10 x 15cm"]),
        value("direct-thermal", ["Direct thermal", "Thermique direct", "حراري مباشر", "直接热敏"], ["direct thermal", "thermique direct"]),
        value("thermal-transfer", ["Thermal transfer", "Transfert thermique", "نقل حراري", "热转印"], ["thermal transfer", "transfert thermique"]),
      ],
    },
    {
      id: "adhesive",
      under: ["tapes", "labels"],
      values: [
        value("acrylic", ["Acrylic adhesive", "Adhésif acrylique", "لاصق أكريليك", "丙烯酸胶"], ["acrylic", "acrylique"]),
        value("hot-melt", ["Hot-melt adhesive", "Adhésif hot-melt", "لاصق ساخن", "热熔胶"], ["hot melt", "hotmelt"]),
        value("rubber", ["Rubber adhesive", "Adhésif caoutchouc", "لاصق مطاطي", "橡胶胶"], ["rubber", "solvent", "caoutchouc"]),
        value("silicone", ["Silicone adhesive", "Adhésif silicone", "لاصق سيليكون", "硅胶粘剂"], ["silicone"]),
        value("water-activated", ["Water-activated", "Gommé (activé à l’eau)", "يُفعَّل بالماء", "湿水型"], ["water activated", "gummed", "gomme"]),
        value("low-noise", ["Low noise", "Silencieux", "منخفض الضجيج", "低噪音"], ["low noise", "silent", "silencieux"]),
      ],
    },
    { id: "width", under: ["tapes", "strapping"], values: figures(["# mm wide", "Largeur # mm", "عرض # مم", "宽 # 毫米"], ["mm"], "9", "12", "13", "15", "16", "19", "20", "25", "32", "38", "48", "50", "75") },
    {
      id: "wall",
      under: ["food-service/cups", "food-service/bowls"],
      values: [
        value("single", ["Single wall", "Simple paroi", "جدار واحد", "单层杯壁"], ["single wall", "simple paroi"]),
        value("double", ["Double wall", "Double paroi", "جدار مزدوج", "双层杯壁"], ["double wall", "double paroi"]),
        value("ripple", ["Ripple wall", "Paroi cannelée", "جدار مموج", "瓦楞杯壁"], ["ripple", "ripple wall"]),
      ],
    },
    {
      id: "drum",
      under: ["transport/drums"],
      values: [
        value("open-head", ["Open head", "Ouverture totale", "غطاء مفتوح بالكامل", "开口桶"], ["open head", "open top", "mouth open", "ouverture totale"]),
        value("tight-head", ["Tight head", "À bondes", "غطاء مغلق", "闭口桶"], ["tight head", "closed head", "closed top", "mouth closed", "a bondes"]),
        value("lined", ["Lined or composite", "Revêtement intérieur ou composite", "مبطّن أو مركب", "内涂或复合"], ["lined", "composite", "composite/lined"]),
        value("un", ["UN-approved", "Homologué ONU", "معتمد من الأمم المتحدة", "UN 认证"], ["un approved", "un rated", "un certified", "homologue onu"]),
      ],
    },
    {
      id: "ibc",
      under: ["transport/ibc"],
      values: [
        value("composite", ["Composite IBC", "IBC composite", "IBC مركّب", "复合 IBC"], ["composite", "steel cage", "cage"]),
        value("steel", ["Stainless steel IBC", "IBC inox", "IBC من الستانلس", "不锈钢 IBC"], ["stainless", "inox"]),
        value("horizontal", ["Horizontal IBC", "IBC horizontal", "IBC أفقي", "卧式 IBC"], ["horizontal"]),
        value("vertical", ["Vertical IBC", "IBC vertical", "IBC عمودي", "立式 IBC"], ["vertical"]),
      ],
    },
    {
      id: "fibc",
      under: ["transport/fibc"],
      values: [
        value("four-loop", ["4 loops", "4 boucles", "4 حلقات رفع", "四吊带"], ["4 loop", "four loop", "cross corner", "4 boucles"]),
        value("u-panel", ["U-panel", "Panneau en U", "لوح على شكل U", "U 型"], ["u panel"]),
        value("circular", ["Circular woven", "Tissage circulaire", "نسيج دائري", "圆筒布"], ["circular", "tubular"]),
        value("baffle", ["Baffle (Q-bag)", "À cloisons (Q-bag)", "بحواجز داخلية (Q-bag)", "内拉筋（方形）"], ["baffle", "q bag"]),
        value("conductive", ["Type C or D (static)", "Type C ou D (antistatique)", "نوع C أو D (ضد الكهرباء الساكنة)", "C 型或 D 型（防静电）"], ["conductive", "type c", "type d", "dissipative"]),
        value("spout", ["Discharge spout", "Goulotte de vidange", "فوهة تفريغ", "下料口"], ["discharge spout", "bottom spout", "spout bottom", "goulotte"]),
        value("skirt", ["Skirt or duffle top", "Jupe de remplissage", "فتحة علوية بتنورة", "裙式进料口"], ["skirt top", "duffle top", "duffel top", "jupe"]),
      ],
    },
    { id: "load", under: ["transport/fibc"], values: figures(["# kg load", "Charge # kg", "حمولة # كغ", "承重 # 公斤"], ["kg"], "500", "1000", "1200", "1500", "2000") },
    {
      id: "pallet",
      under: ["transport/pallets", "transport/crates"],
      values: [
        value("euro", ["Euro pallet (EPAL)", "Palette Europe (EPAL)", "منصة أوروبية (EPAL)", "欧标托盘（EPAL）"], ["epal", "euro pallet", "euro pallets", "palette europe", "europalette"]),
        value("four-way", ["4-way entry", "4 entrées", "دخول من 4 جهات", "四面进叉"], ["4 way", "four way", "4 entrees"]),
        value("double-faced", ["Double-faced", "Double face", "بوجهين", "双面托盘"], ["double faced", "double sided", "double side", "reversible", "double face"]),
        value("rackable", ["Rackable", "Pour rayonnage", "صالح للرفوف", "上货架型"], ["rackable", "racking", "rack"]),
        value("spill", ["Spill containment", "Bac de rétention", "لاحتواء الانسكاب", "防泄漏"], ["spill", "retention"]),
        value("one-way", ["Export (one-way)", "Export (perdue)", "للتصدير (استعمال واحد)", "出口一次性"], ["export", "one way", "palette perdue", "presswood"]),
        value("slip-sheet", ["Slip sheet", "Feuille antiglisse", "ورقة انزلاق", "滑托板"], ["slip sheet"]),
      ],
    },
    { id: "size", under: ["transport/pallets", "transport/crates"], values: [dimensions("1200", "800"), dimensions("1200", "1000"), dimensions("1100", "1100"), dimensions("1400", "1100"), dimensions("600", "400")] },
    {
      id: "use",
      values: [
        ...uses("food"),
        value("beverages", ["Beverages", "Boissons", "المشروبات", "饮料"], ["beverage", "drink", "juice", "water bottle", "beer", "milk", "boisson", "jus"]),
        value("wine", ["Wine & spirits", "Vins et spiritueux", "النبيذ والمشروبات الروحية", "酒类"], ["wine", "spirits", "liquor", "whisky", "vodka", "champagne", "vin", "spiritueux"]),
        value("coffee", ["Coffee & tea", "Café et thé", "القهوة والشاي", "咖啡与茶"], ["coffee", "tea", "cafe", "the vert"]),
        value("produce", ["Fruit & vegetables", "Fruits et légumes", "الفواكه والخضروات", "果蔬"], ["fruit", "vegetable", "mango", "produce", "banana", "tomato", "legume"]),
        value("bakery", ["Bakery & cakes", "Boulangerie et pâtisserie", "المخابز والحلويات", "烘焙与蛋糕"], ["bakery", "bread", "cake", "pastry", "cookie", "boulangerie", "patisserie", "gateau"]),
        value("cosmetics", ["Cosmetics & personal care", "Cosmétique et hygiène", "مستحضرات التجميل والعناية", "化妆品与个护"], [
          "cosmetic", "beauty", "personal care", "skincare", "skin care", "shampoo", "lotion", "cream", "serum", "lip gloss", "lipstick", "cosmetique", "beaute",
        ], ["ice cream"]),
        value("perfume", ["Perfume", "Parfum", "العطور", "香水"], ["perfume", "fragrance", "essential oil", "parfum"]),
        value("candles", ["Candles", "Bougies", "الشموع", "蜡烛"], ["candle", "bougie"]),
        ...uses("medical", "chemical", "agriculture", "electronics", "industrial"),
        value("e-commerce", ["E-commerce & shipping", "E-commerce et expédition", "التجارة الإلكترونية والشحن", "电商与物流"], ["e commerce", "ecommerce", "shipping", "mailer", "courier", "mailing", "expedition"]),
        value("clothing", ["Clothing & shoes", "Vêtements et chaussures", "الملابس والأحذية", "服装与鞋类"], ["clothing", "clothes", "garment", "apparel", "shoe", "t-shirt box", "vetement", "chaussure"]),
        value("jewelry", ["Jewelry", "Bijoux", "المجوهرات", "首饰"], ["jewelry", "jewellery", "necklace", "ring box", "bijou", "bijoux"]),
        value("gifts", ["Gifts & luxury", "Cadeaux et luxe", "الهدايا والمنتجات الفاخرة", "礼品与奢侈品"], ["gift", "luxury", "premium", "cadeau", "luxe"]),
        value("retail", ["Retail", "Commerce de détail", "التجزئة", "零售"], ["retail", "consumer", "point of sale"], ["consumer electronics"]),
        value("pallets", ["Pallet wrapping", "Palettisation", "تغليف المنصات", "托盘缠绕"], ["pallet wrap", "pallet wrapping", "palettisation", "film palette"]),
      ],
    },
  ],
};
