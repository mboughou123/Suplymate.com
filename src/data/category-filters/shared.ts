// Chips and types that several categories offer, so a buyer reads the same words in each.

import { apart, coded, grade, standard, type, value, GALVANIZED, STAINLESS_PHRASES, type FilterNode, type Names } from "./build";

/** One shared list. Each category takes the chips it needs, in its own order. */
const chips =
  <Id extends string>(rows: Record<Id, [names: Names, terms: string[], except?: string[]]>) =>
  (...ids: Id[]) =>
    ids.map((id) => {
      const [names, terms, except] = rows[id];
      return value(id, names, terms, except);
    });

export const materials = chips({
  "carbon-steel": [["Carbon steel material", "En acier au carbone", "من الصلب الكربوني", "碳钢材质"], ["carbon steel", "mild steel", "acier carbone", "acier doux"]],
  "alloy-steel": [["Alloy steel material", "En acier allié", "من سبائك الصلب", "合金钢材质"], ["alloy steel", "acier allie"]],
  stainless: [["Stainless steel material", "En inox", "من الصلب المقاوم للصدأ", "不锈钢材质"], ["stainless", "inox", ...STAINLESS_PHRASES]],
  galvanized: [["Galvanized steel material", "En acier galvanisé", "من الصلب المجلفن", "镀锌钢材质"], GALVANIZED],
  "chrome-steel": [["Chrome steel material", "En acier au chrome", "من صلب الكروم", "铬钢材质"], ["chrome steel", "gcr15", "100cr6", "52100"]],
  "cast-steel": [["Cast steel material", "En acier moulé", "من الصلب المصبوب", "铸钢材质"], ["cast steel", "casting steel", "wcb", "a216", "acier moule"]],
  "forged-steel": [["Forged steel material", "En acier forgé", "من الصلب المطروق", "锻钢材质"], [
    "forged steel", "a105", "acier forge", ...["valve", "ball", "gate", "globe", "check", "floating", "trunnion", "flange", "fitting", "elbow"].map((part) => `forged ${part}`),
  ]],
  "spring-steel": [["Spring steel material", "En acier à ressort", "من صلب النوابض", "弹簧钢材质"], ["spring steel", "acier a ressort"]],
  aluminum: [["Aluminum material", "En aluminium", "من الألومنيوم", "铝材质"], ["aluminum", "aluminium", "alu"]],
  brass: [["Brass material", "En laiton", "من النحاس الأصفر", "黄铜材质"], ["brass", "laiton"]],
  bronze: [["Bronze material", "En bronze", "من البرونز", "青铜材质"], ["bronze"]],
  copper: [["Copper material", "En cuivre", "من النحاس", "铜材质"], ["copper", "cuivre"]],
  "cast-iron": [["Cast iron material", "En fonte", "من حديد الزهر", "铸铁材质"], ["cast iron", "ductile iron", "fonte"]],
  "ductile-iron": [["Ductile iron material", "En fonte ductile", "من حديد الزهر المطيل", "球墨铸铁材质"], ["ductile iron", "nodular iron", "ggg40", "ggg50", "fonte ductile", "fonte gs"]],
  titanium: [["Titanium material", "En titane", "من التيتانيوم", "钛材质"], ["titanium", "titane"]],
  zinc: [["Zinc material", "En zinc", "من الزنك", "锌材质"], ["zinc alloy", "zinc die cast", "zinc die casting", "zamak"]],
  carbide: [["Carbide material", "En carbure", "من الكربيد", "硬质合金材质"], ["carbide", "carbure"]],
  hss: [["High-speed steel (HSS) material", "En acier rapide (HSS)", "من صلب السرعات العالية (HSS)", "高速钢（HSS）材质"], ["hss", "high speed steel", "acier rapide"]],
  ceramic: [["Ceramic material", "En céramique", "من السيراميك", "陶瓷材质"], ["ceramic", "zro2", "si3n4", "ceramique"]],
  graphite: [["Graphite material", "En graphite", "من الجرافيت", "石墨材质"], ["graphite"]],
  "pvc-coated": [["PVC-coated", "Plastifié PVC", "مغلف بـ PVC", "PVC 包覆"], ["pvc coated", "vinyl coated", "plastifie"]],
  plastic: [["Plastic material", "En plastique", "من البلاستيك", "塑料材质"], ["plastic", "polymer", "abs", "pom", "plastique"], ["polymer modified", "polymer powder", "polymer cement", "polymer mortar", "polymer concrete", "wood plastic", "stone plastic"]],
  nylon: [["Nylon material", "En nylon", "من النايلون", "尼龙材质"], ["nylon", "polyamide", "pa66"]],
  pvc: [["PVC material", "En PVC", "من PVC", "PVC 材质"], ["pvc", "upvc", "pvc-u"], ["pvc coated", "pvc-c"]],
  cpvc: [["CPVC material", "En PVC-C (CPVC)", "من CPVC", "CPVC 材质"], ["cpvc", "pvc-c"]],
  ppr: [["PPR material", "En PPR", "من PPR", "PPR 材质"], ["ppr", "pp-r"]],
  pu: [["Polyurethane (PU) material", "En polyuréthane (PU)", "من البولي يوريثان (PU)", "聚氨酯（PU）材质"], ["pu", "tpu", "polyurethane"]],
  rubber: [["Rubber material", "En caoutchouc", "من المطاط", "橡胶材质"], ["rubber", "caoutchouc", "neoprene"]],
  silicone: [["Silicone material", "En silicone", "من السيليكون", "硅胶材质"], ["silicone", "vmq"]],
  nbr: [["Nitrile rubber (NBR) material", "En nitrile (NBR)", "من مطاط النتريل (NBR)", "丁腈橡胶（NBR）材质"], ["nbr", "nitrile"]],
  hnbr: [["HNBR material", "En HNBR", "من HNBR", "氢化丁腈橡胶（HNBR）材质"], ["hnbr"]],
  epdm: [["EPDM material", "En EPDM", "من EPDM", "三元乙丙橡胶（EPDM）材质"], ["epdm"]],
  fkm: [["FKM (Viton) material", "En FKM (Viton)", "من FKM (فيتون)", "氟橡胶（FKM）材质"], ["fkm", "viton"]],
  ptfe: [["PTFE (Teflon) material", "En PTFE (Téflon)", "من PTFE (تفلون)", "聚四氟乙烯（PTFE）材质"], ["ptfe", "teflon"]],
  steel: [["Steel material", "En acier", "من الصلب", "钢材质"], ["steel", "acier"], [...STAINLESS_PHRASES, "steel cage", "steel structure"]],
  pet: [["PET material", "En PET", "من PET", "PET 材质"], ["pet", "apet", "rpet", "bopet"], ["pet food", "pet product", "pet treat", "pet supplies"]],
  hdpe: [["HDPE material", "En PEHD", "من HDPE", "HDPE 材质"], ["hdpe", "pehd"]],
  ldpe: [["LDPE / LLDPE material", "En PEBD / PEBDL", "من LDPE / LLDPE", "LDPE / LLDPE 材质"], ["ldpe", "lldpe", "pebd", "pebdl"]],
  pe: [["Polyethylene (PE) material", "En polyéthylène (PE)", "من البولي إيثيلين (PE)", "聚乙烯（PE）材质"], ["pe", "bope", "hdpe", "ldpe", "lldpe", "polyethylene", "pehd", "pebd"]],
  pp: [["Polypropylene (PP) material", "En polypropylène (PP)", "من البولي بروبيلين (PP)", "聚丙烯（PP）材质"], ["pp", "polypropylene", "bopp", "cpp", "corflute", "coroplast"], ["pp-r", "pp-rct"]],
  ps: [["Polystyrene (PS) material", "En polystyrène (PS)", "من البوليسترين (PS)", "聚苯乙烯（PS）材质"], ["ps", "polystyrene"]],
  eps: [["EPS foam material", "En polystyrène expansé (EPS)", "من البوليسترين الممدد (EPS)", "聚苯乙烯泡沫（EPS）材质"], ["eps", "expanded polystyrene", "styrofoam", "polystyrene expanse"]],
  pc: [["Polycarbonate (PC) material", "En polycarbonate (PC)", "من البولي كربونات (PC)", "聚碳酸酯（PC）材质"], ["polycarbonate"]],
  acrylic: [["Acrylic material", "En acrylique", "من الأكريليك", "亚克力材质"], ["acrylic", "pmma", "plexiglass", "acrylique"], ["acrylic adhesive"]],
  eva: [["EVA material", "En EVA", "من EVA", "EVA 材质"], ["eva"]],
  tinplate: [["Tinplate material", "En fer-blanc", "من الصفيح", "马口铁材质"], ["tinplate", "tin plate", "tin box", "tin can", "metal tin", "fer blanc"]],
  glass: [["Glass material", "En verre", "من الزجاج", "玻璃材质"], ["glass", "verre", "vitre"], ["glass wool", "glass fiber", "glass fibre", "laine de verre", "fibre de verre"]],
  fiberglass: [["Fiberglass material", "En fibre de verre", "من الألياف الزجاجية", "玻璃纤维材质"], ["fiberglass", "fibreglass", "glass fiber", "glass fibre", "fibre de verre"]],
  paper: [["Paper material", "En papier", "من الورق", "纸质"], ["paper", "papier"], ["papier bulle", "papier a bulles", "papier aluminium", "papier alu"]],
  kraft: [["Kraft paper material", "En papier kraft", "من ورق الكرافت", "牛皮纸材质"], ["kraft"]],
  cardboard: [["Cardboard material", "En carton", "من الكرتون", "纸板材质"], ["cardboard", "paperboard", "corrugated", "carton", "karton"], [
    "corrugated plastic", "corrugated pp", "pp corrugated", "mango corrugated", "carton sealing", "carton tape",
  ]],
  wood: [["Wood material", "En bois", "من الخشب", "木质"], ["wood", "wooden", "plywood", "mdf", "pine", "oak", "teak", "walnut", "bois", "chene"], [
    "wood grain", "wood look", "wood effect", "wood plastic", "wood pulp", "wood screw", "imitation bois", "aspect bois",
  ]],
  bamboo: [["Bamboo material", "En bambou", "من الخيزران", "竹材质"], ["bamboo", "bambou"], ["bamboo charcoal"]],
  cotton: [["Cotton material", "En coton", "من القطن", "棉质"], ["cotton", "canvas", "coton"]],
  jute: [["Jute & linen material", "En jute ou lin", "من الجوت أو الكتان", "黄麻与亚麻材质"], ["jute", "burlap", "hessian", "linen", "en lin"]],
  polyester: [["Polyester material", "En polyester", "من البوليستر", "聚酯材质"], ["polyester"]],
  nonwoven: [["Nonwoven material", "En non-tissé", "من قماش غير منسوج", "无纺布材质"], ["nonwoven", "non woven", "non tisse"]],
});

export const shapes = chips({
  round: [["Round shape", "Forme ronde", "شكل دائري", "圆形"], ["round", "circular", "rond"], ["round hole", "trou rond", "trous ronds"]],
  square: [["Square shape", "Forme carrée", "شكل مربع", "方形"], ["square", "carre"], ["square hole", "square mesh", "square solutions", "trou carre", "trous carres"]],
  rectangular: [["Rectangular shape", "Forme rectangulaire", "شكل مستطيل", "矩形"], ["rectangular", "rectangulaire"]],
  hexagonal: [["Hexagonal shape", "Forme hexagonale", "شكل سداسي", "六角形"], ["hex", "hexagonal", "hexagon"]],
  oval: [["Oval shape", "Forme ovale", "شكل بيضاوي", "椭圆形"], ["oval", "ovale"]],
});

export const finishes = chips({
  galvanized: [["Galvanized finish", "Finition galvanisée", "تشطيب مجلفن", "镀锌表面"], [...GALVANIZED, "galvalume", "zincalume"]],
  painted: [["Painted finish", "Finition laquée", "تشطيب مطلي", "涂漆表面"], ["pre painted", "prepainted", "painted", "color coated", "colour coated", "ppgi", "ppgl", "colorbond", "greencoat", "prelaque", "prelaquee"]],
  "powder-coated": [["Powder-coated finish", "Finition thermolaquée", "تشطيب بطلاء البودرة", "粉末喷涂表面"], ["powder coated", "powder coating", "thermolaque", "thermolaquee", "thermolaquage"]],
  anodized: [["Anodized finish", "Finition anodisée", "تشطيب مؤكسد (أنودة)", "阳极氧化表面"], ["anodized", "anodised", "anodizing", "anodising", "anodise", "anodisee", "anodisation"]],
  plated: [["Plated finish (zinc, nickel, chrome)", "Finition zinguée, nickelée ou chromée", "تشطيب مطلي بالزنك أو النيكل أو الكروم", "电镀表面（锌、镍、铬）"], [
    "zinc plated", "zinc plating", "nickel plated", "nickel plating", "chrome plated", "chrome plating", "electroplated", "electroplating", "zingue", "zingage",
  ]],
  polished: [["Polished finish", "Finition polie", "تشطيب مصقول", "抛光表面"], ["polished", "polishing", "poli", "polie", "polissage"]],
  brushed: [["Brushed finish", "Finition brossée", "تشطيب مفرّش", "拉丝表面"], ["brushed", "brushing", "brosse", "brossee"]],
  mirror: [["Mirror finish", "Finition miroir", "تشطيب مرآة", "镜面"], ["mirror", "8k", "miroir"]],
  embossed: [["Embossed finish", "Finition gaufrée", "تشطيب منقوش بارز", "压花表面"], ["embossed", "stucco", "gaufre", "gaufree"]],
  "wood-grain": [["Wood-grain finish", "Finition imitation bois", "تشطيب بنقشة الخشب", "木纹表面"], ["wood grain", "woodgrain", "imitation bois"]],
  mill: [["Mill finish", "Finition brute", "تشطيب خام من المصنع", "轧制表面"], ["mill finish", "mill finished"]],
  bright: [["Bright finish", "Finition brillante", "تشطيب لامع", "光亮表面"], ["bright", "brillant", "brillante"]],
  black: [["Black finish", "Finition noire", "تشطيب أسود", "黑色表面"], ["black annealed", "black oxide", "black finish", "black surface", "black steel", "black pipe"]],
  pickled: [["Pickled finish", "Finition décapée", "تشطيب مخلل", "酸洗表面"], ["pickled", "pickling", "hrpo", "decape", "decapee"]],
  matte: [["Matte finish", "Finition mate", "تشطيب مطفي", "哑光表面"], ["matte", "matt", "finition mate"]],
  frosted: [["Frosted finish", "Finition givrée", "تشطيب مصنفر", "磨砂表面"], ["frosted", "givre"]],
  clear: [["Clear, transparent", "Transparent", "شفاف", "透明"], ["clear", "transparent"]],
  glossy: [["Glossy finish", "Finition brillante", "تشطيب لامع", "亮光表面"], ["glossy", "gloss", "high gloss", "brillant", "brillante"]],
  blasted: [["Shot- or sandblasted", "Grenaillé ou sablé", "مسفوع بالرمل أو الكريات", "喷丸或喷砂"], [
    "shot blasted", "shot blasting", "sand blasted", "sandblasted", "sand blasting", "sandblasting", "grenaille", "grenaillage", "sablage",
  ]],
});

export const features = chips({
  waterproof: [["Waterproof", "Étanche", "مقاوم للماء", "防水"], ["waterproof", "water proof", "ip65", "ip66", "ip67", "etanche"]],
  "corrosion-resistant": [["Corrosion-resistant", "Anticorrosion", "مقاوم للتآكل الكيميائي", "耐腐蚀"], ["corrosion resistant", "corrosion resisting", "anti corrosion", "anticorrosion", "rustproof", "rust proof"]],
  "heat-resistant": [["Heat-resistant", "Résistant à la chaleur", "مقاوم للحرارة", "耐高温"], ["heat resistant", "heat resisting", "high temperature", "haute temperature"]],
  "uv-resistant": [["UV-resistant", "Anti-UV", "مقاوم للأشعة فوق البنفسجية", "抗紫外线"], ["uv resistant", "uv resistance", "uv protection", "uv protected", "uv stabilized", "uv stabilised", "uv proof", "anti uv", "resistant aux uv"]],
  "oil-resistant": [["Oil-resistant", "Résistant aux huiles", "مقاوم للزيوت", "耐油"], ["oil resistant", "oil resistance", "oil proof", "resistant aux huiles", "resistant a l'huile"]],
  insulated: [["Insulated", "Isotherme", "معزول حرارياً", "保温"], ["insulated", "heat insulation", "thermal insulation", "thermal bag", "cooler bag", "isotherme"]],
  custom: [["Custom-made", "Sur mesure", "حسب الطلب", "定制"], ["custom", "customized", "customised", "custom made", "made to order", "sur mesure", "personnalise", "personnalisee", "personnalisable"]],
  "explosion-proof": [["Explosion-proof (ATEX)", "Antidéflagrant (ATEX)", "مقاوم للانفجار (ATEX)", "防爆（ATEX）"], ["explosion proof", "atex", "flameproof", "ex proof", "antideflagrant"]],
  "heavy-duty": [["Heavy-duty", "Usage intensif", "للأعمال الشاقة", "重载"], ["heavy duty", "usage intensif", "heavy load"]],
  "food-grade": [["Food-grade", "Qualité alimentaire", "صالح للأغذية", "食品级"], ["food grade", "food safe", "fda", "sanitary", "hygienic", "qualite alimentaire"]],
  "moisture-resistant": [["Moisture-resistant", "Résistant à l’humidité", "مقاوم للرطوبة", "防潮"], ["moisture proof", "moisture resistant", "moistureproof", "hydrofuge"]],
  "self-adhesive": [["Self-adhesive", "Autocollant", "ذاتي اللصق", "自粘"], ["self adhesive", "peel and stick", "adhesive backed", "autocollant", "autocollante"]],
  antistatic: [["Antistatic (ESD)", "Antistatique (ESD)", "مضاد للكهرباء الساكنة (ESD)", "防静电（ESD）"], ["anti static", "antistatic", "esd", "antistatique"]],
  foldable: [["Foldable", "Pliable", "قابل للطي", "可折叠"], ["foldable", "collapsible", "pliable"], ["collapsible tube"]],
  "eco-friendly": [["Eco-friendly", "Écologique", "صديق للبيئة", "环保"], ["eco friendly", "sustainable", "ecological", "ecologique", "umweltfreundlich", "umweltfreundliche"]],
  recycled: [["Recycled material", "Matière recyclée", "مادة معاد تدويرها", "再生材料"], ["recycled", "rpet", "pcr", "post consumer", "recycle", "recyclee"], ["recycle ready"]],
});

export const uses = chips({
  industrial: [["Industrial", "Industrie", "صناعي", "工业用"], ["industrial steel", "industrial metal", "industrial aluminum", "industrial aluminium", "industrial profile", "industrial extrusion", "industrial use", "industrial machinery", "industrial equipment", "industrial part",
    ...["cable", "wire", "power", "copper", "plug", "socket", "lighting", "connector", "switch", "and domestic", "and infrastructure"].map((word) => `industrial ${word}`),
  ]],
  automotive: [["Automotive", "Automobile", "السيارات", "汽车"], ["automotive", "automobile", "vehicle", "car body"]],
  aerospace: [["Aerospace", "Aéronautique", "الطيران والفضاء", "航空航天"], ["aerospace", "aircraft", "aviation", "aeronautique"]],
  shipbuilding: [["Marine & shipbuilding", "Marine et construction navale", "بناء السفن والبحرية", "造船与船用"], ["ship", "shipbuilding", "marine", "boat", "construction navale"]],
  offshore: [["Offshore", "Offshore", "المنشآت البحرية", "海洋工程"], ["offshore", "subsea"]],
  bridges: [["Bridges", "Ponts", "الجسور", "桥梁"], ["bridge"]],
  energy: [["Power & energy", "Énergie", "الطاقة", "能源电力"], ["power", "energy", "energie", "transformer", "wind tower"], [
    "steel & power", "steel and power", "fluid power", "energy chain",
    ...["transmission", "pack", "supply", "supplies", "tool", "steering", "press", "unit"].map((word) => `power ${word}`),
  ]],
  nuclear: [["Nuclear", "Nucléaire", "الطاقة النووية", "核电"], ["nuclear", "nucleaire"]],
  "oil-gas": [["Oil & gas", "Pétrole et gaz", "النفط والغاز", "石油天然气"], ["oil", "gas", "petroleum", "api 5l", "petrole", "gaz"], [
    ...["tempered", "hardened", "hardening", "seal", "free", "filter", "pump", "bath", "cooler", "level"].map((word) => `oil ${word}`), "gas spring", "gas strut",
    ...["immersed", "filled", "resistant", "resistance", "proof", "type", "cooled", "circuit"].map((word) => `oil ${word}`),
    "transformer oil", "gas insulated", "gas generator", "gas discharge",
  ]],
  construction: [["Construction", "Bâtiment", "البناء", "建筑"], ["construction", "building", "concrete", "architectural", "beton", "batiment"]],
  "pressure-vessels": [["Pressure vessels", "Appareils à pression", "أوعية الضغط", "压力容器"], ["pressure vessel", "pressure cylinder", "boiler"]],
  machinery: [["Machinery & mining", "Machines et mines", "الآلات والتعدين", "机械与矿山"], ["machinery", "mining", "excavator", "bulldozer", "crusher"]],
  mining: [["Mining", "Mines", "التعدين", "矿业"], ["mining", "rock drilling", "quarry", "miniere"]],
  medical: [["Medical & pharma", "Médical et pharmacie", "طبي وصيدلاني", "医疗与医药"], [
    "medical", "surgical", "implant", "f136", "healthcare", "pharma", "pharmaceutical", "medicine", "pharmaceutique",
  ]],
  food: [["Food & kitchen", "Alimentaire et cuisine", "الأغذية والمطابخ", "食品与厨房"], ["food", "food grade", "kitchen", "cookware", "alimentaire"]],
  chemical: [["Chemical industry", "Industrie chimique", "الصناعات الكيميائية", "化工"], ["chemical", "chimique"], ["bando chemical", "chemical anchor"]],
  electronics: [["Electronics", "Électronique", "الإلكترونيات", "电子"], ["electronic", "battery", "heat sink", "heatsink", "electronique"], ["battery scrap", "scrap battery", "battery charger", "battery charging"]],
  decoration: [["Decoration", "Décoration", "الديكور", "装饰"], ["decorative", "decoration", "decoratif"]],
  windows: [["Doors, windows & curtain walls", "Portes, fenêtres et façades", "الأبواب والنوافذ والواجهات", "门窗与幕墙"], ["window", "door", "curtain wall", "facade", "fenetre", "porte"]],
  packaging: [["Packaging & cans", "Emballage et boîtes", "التغليف والعلب", "包装与制罐"], ["packaging", "cans", "can stock", "can body", "can lid", "beverage can", "food can", "tinplate can", "emballage"]],
  agriculture: [["Agriculture", "Agriculture", "الزراعة", "农业"], ["agriculture", "agricultural", "agricole"]],
});

export const colors = chips({
  white: [["White", "Blanc", "أبيض", "白色"], ["white", "blanc", "blanche"], ["white cap", "white oak", "white marble look", "warm white", "cool white", "blanc chaud", "blanc froid"]],
  black: [["Black", "Noir", "أسود", "黑色"], ["black", "noir", "noire"], ["black walnut"]],
  grey: [["Grey", "Gris", "رمادي", "灰色"], ["grey", "gray", "gris", "grise"]],
  beige: [["Beige", "Beige", "بيج", "米色"], ["beige", "cream", "ivory", "creme"]],
  brown: [["Brown", "Marron", "بني", "棕色"], ["brown", "marron"]],
  red: [["Red", "Rouge", "أحمر", "红色"], ["red", "rouge"], ["red copper"]],
  blue: [["Blue", "Bleu", "أزرق", "蓝色"], ["blue", "bleu", "bleue"]],
  green: [["Green", "Vert", "أخضر", "绿色"], ["green", "vert", "verte"], ["superex green", "green building", "green board", "green wire", "green energy", "yellow green", "green yellow", "yellow/green", "green/yellow", "vert/jaune", "jaune/vert"]],
  gold: [["Gold", "Doré", "ذهبي", "金色"], ["gold", "golden", "dore", "doree"], ["gold supplier", "gold plated"]],
  yellow: [["Yellow", "Jaune", "أصفر", "黄色"], ["yellow", "jaune"], ["yellow green", "green yellow", "yellow/green", "green/yellow", "vert/jaune", "jaune/vert"]],
  orange: [["Orange", "Orange", "برتقالي", "橙色"], ["orange"]],
  "yellow-green": [["Yellow/green (earth)", "Vert/jaune (terre)", "أصفر/أخضر (تأريض)", "黄绿双色（接地）"], ["yellow green", "green yellow", "yellow/green", "green/yellow", "vert/jaune", "jaune/vert", "vert jaune"]],
  transparent: [["Transparent", "Transparent", "شفاف", "透明"], ["transparent", "clear"]],
});

/** Power classes, read from the motor sizes sold in kW, W and HP. */
const kilowatts = (id: string, names: Names, kw: string[], hp: string[]) =>
  value(id, names, [
    ...kw.flatMap((n) => [`${n}kw`, `${n} kw`]),
    ...kw.map(Number).filter((n) => n < 10).flatMap((n) => [`${Math.round(n * 1000)}w`, `${Math.round(n * 1000)} w`]),
    ...hp.flatMap((n) => [`${n}hp`, `${n} hp`]),
  ]);
export const POWER_CLASSES = apart([
  kilowatts("under-1", ["Up to 1 kW", "Jusqu’à 1 kW", "حتى 1 كيلوواط", "1 千瓦以下"], ["0.12", "0.18", "0.2", "0.25", "0.37", "0.4", "0.5", "0.55", "0.75", "1"], ["1/4", "1/3", "0.5", "1/2", "0.75", "3/4", "1"]),
  kilowatts("1-5", ["1 to 5 kW", "1 à 5 kW", "من 1 إلى 5 كيلوواط", "1 至 5 千瓦"], ["1.1", "1.5", "2", "2.2", "2.5", "3", "3.5", "3.6", "3.7", "4", "5"], ["1.5", "2", "2.5", "3", "4", "5", "5.5"]),
  kilowatts("5-20", ["5 to 20 kW", "5 à 20 kW", "من 5 إلى 20 كيلوواط", "5 至 20 千瓦"], ["5.5", "6", "7", "7.5", "8", "9", "10", "11", "12", "15", "16", "18.5", "20"], ["7.5", "10", "12.5", "15", "20", "25"]),
  kilowatts("20-100", ["20 to 100 kW", "20 à 100 kW", "من 20 إلى 100 كيلوواط", "20 至 100 千瓦"], ["22", "25", "30", "37", "40", "45", "50", "55", "60", "70", "75", "80", "90", "100"], ["30", "40", "50", "60", "75", "100", "125"]),
  kilowatts("over-100", ["Over 100 kW", "Plus de 100 kW", "أكثر من 100 كيلوواط", "100 千瓦以上"], ["110", "120", "132", "150", "160", "180", "185", "200", "250", "300", "315", "350", "355", "400", "500", "630", "800", "1000", "1500", "2000"], ["150", "175", "200", "250", "300", "350"]),
]);

export const PHASES = [
  value("single", ["Single phase", "Monophasé", "أحادي الطور", "单相"], ["single phase", "1 phase", "monophase"]),
  value("three", ["Three phase", "Triphasé", "ثلاثي الأطوار", "三相"], ["three phase", "3 phase", "triphase"]),
];
export const volts = (label: string, ...numbers: string[]) =>
  value(numbers[0]!, `${label} V`, numbers.flatMap((n) => [`${n}v`, `${n} v`, `${n}vdc`, `${n} vdc`, `${n}vac`, `dc${n}v`]));
/** Protection against dust and water. */
export const ipRatings = (...codes: string[]) => coded(["# protection", "Protection #", "حماية #", "# 防护"], ...codes);

/** Rebar is sold as a metal and as a building material. */
export const REBAR_GRADES = [
  grade("B500B"), grade("HRB335"), grade("HRB400"), grade("HRB500"), grade("Fe 500"), grade("Fe 550D"),
  grade("Grade 60", "gr.60", "gr. 60", "gr60"), standard("ASTM", "A615"), standard("ASTM", "A706"), standard("BS", "4449"),
];

/** What a workshop that makes parts from a drawing is asked for. */
export const TOLERANCES = ["0.01", "0.02", "0.05", "0.1"].map((n) =>
  value(n, [`±${n} mm tolerance`, `Tolérance ±${n} mm`, `تفاوت ±${n} مم`, `公差 ±${n} 毫米`], [`±${n}`, `±${n}mm`, `+/-${n}`, `+/-${n}mm`, `tolerance ${n}mm`, `tolerance ${n} mm`]),
);
export const DRAWINGS = [
  ["STEP", "stp", "step file", "step/iges", "step/igs", "step/dxf"], ["DXF", "dxf"], ["DWG", "dwg"], ["IGES", "iges", "igs"], ["PDF", "pdf"], ["SolidWorks", "solidworks", "sldprt"],
].map(([name, ...terms]) => value(name!.toLowerCase(), [`${name} drawing`, `Plan ${name}`, `رسم ${name}`, `${name} 图纸`], [`${name} drawing`, ...terms]));

/** Work on parts. The phrases to ignore are the machines that do it. */
export const FABRICATION: FilterNode[] = [
  type("laser-cutting", ["Laser cutting", "Découpe laser", "القص بالليزر", "激光切割"], {
    sure: ["laser cutting", "laser cut", "decoupe laser"],
    except: ["laser cutting machine", "laser cutting system", "machine de decoupe laser", "machines de decoupe laser"],
  }),
  type("sheet-metal", ["Sheet metal work", "Tôlerie", "تشغيل الصفائح المعدنية", "钣金加工"], {
    sure: ["sheet metal", "tolerie"],
    except: ["sheet metal machine", "sheet metal fabrication machine", "sheet metal fabrication system"],
  }),
  type("bending", ["Bending", "Pliage et cintrage", "الثني", "折弯"], {
    terms: ["bending", "bent"],
    sure: ["metal bending", "tube bending", "pipe bending", "cnc bending", "press brake bending", "pliage", "cintrage"],
    except: ["bending machine"],
  }),
  type("stamping", ["Stamping & punching", "Emboutissage et poinçonnage", "الكبس والتثقيب", "冲压与冲孔"], {
    sure: ["stamping", "stamped part", "stamped and bent", "metal punching", "cnc punching", "deep drawing", "deep drawn", "emboutissage", "estampage", "poinconnage"],
    except: ["hot stamping foil", "stamping machine", "stamping press"],
  }),
  type("machining", ["CNC machining", "Usinage CNC", "التشغيل بآلات CNC", "CNC 加工"], {
    sure: ["cnc machining", "cnc machined", "cnc part", "cnc component", "machined part", "machined component", "precision machining", "machining service", "usinage"],
    except: ["machining center", "machining centre", "centre d'usinage", "centres d'usinage"],
  }, [
    type("milling", ["Milling", "Fraisage", "التفريز", "铣削"], { sure: ["cnc milling", "milling service", "milled part", "fraisage"], except: ["milling machine"] }),
    type("turning", ["Turning", "Tournage", "الخراطة", "车削"], { sure: ["cnc turning", "turning service", "turned part", "decolletage", "tournage"], except: ["turning machine", "turning center", "turning centre"] }),
    type("edm", ["Wire EDM", "Électroérosion à fil", "القطع بالتفريغ الكهربائي", "线切割"], {
      sure: ["wire edm", "wire cutting", "wire erosion", "spark erosion", "electroerosion"],
      except: ["edm machine", "wire cutting machine", "erosion machine"],
    }),
  ]),
  type("welding", ["Welded assemblies", "Mécano-soudure", "تجميعات ملحومة", "焊接组件"], {
    sure: ["welding service", "welding fabrication", "welding part", "welded assembly", "welded assemblies", "welded part", "welded structure", "weldment", "mecano soudure", "mecano soude", "chaudronnerie"],
  }),
  type("casting", ["Casting", "Fonderie", "السباكة", "铸造"], {
    sure: ["casting", "die cast", "foundry", "fonderie"],
    except: ["continuous casting", "mineral casting", "casting steel", "casting machine"],
  }, [
    type("die", ["Die casting", "Moulage sous pression", "السباكة بالقوالب", "压铸"], { sure: ["die casting", "die cast", "moulage sous pression"], except: ["die casting machine"] }),
    type("sand", ["Sand casting", "Moulage au sable", "السباكة الرملية", "砂型铸造"], { sure: ["sand casting", "sand cast", "moulage au sable"] }),
    type("investment", ["Investment casting", "Cire perdue", "السباكة بالشمع المفقود", "熔模铸造"], { sure: ["investment casting", "lost wax casting", "precision casting", "cire perdue"] }),
  ]),
  type("forging", ["Forging", "Forge", "الحدادة والطرق", "锻造"], {
    sure: ["forging", "forged part", "cold formed part", "cold extruded part", "piece forgee", "pieces forgees", "forgeage"],
    except: ["forging machine", "forging press"],
  }),
  type("3d-printing", ["Metal 3D printing", "Impression 3D métal", "الطباعة ثلاثية الأبعاد للمعادن", "金属 3D 打印"], {
    sure: ["3d printing", "3d printed", "additive manufacturing", "impression 3d", "fabrication additive"],
    except: ["additive manufacturing system", "additive manufacturing machine", "3d printing machine"],
  }),
  type("molds", ["Molds & tooling", "Moules et outillage", "القوالب والعدد", "模具与工装"], {
    sure: ["mold making", "mould making", "injection mold", "injection mould", "mold base", "mould base", "stamping die", "tooling", "outillage"],
    except: ["tooling plate", "tooling system"],
  }),
  type("finishing", ["Surface finishing", "Traitement de surface", "معالجة الأسطح", "表面处理"], {
    sure: [
      "surface treatment", "surface finishing", "powder coating service", "anodizing service", "anodising service", "plating service", "electropolishing",
      "hot dip galvanizing", "galvanizing service", "spin galvanizing", "centrifuge galvanizing",
      "traitement de surface", "thermolaquage", "anodisation", "galvanisation",
    ],
  }),
];
