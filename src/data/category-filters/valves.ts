// Valves and the ways to join a pipe, offered under both Industrial Parts and Tubes & Pipes.

import { apart, grade, norms, spelled, standard, type, value, type FilterNode } from "./build";

export const VALVES: FilterNode[] = [
  type("ball", ["Ball", "À boisseau sphérique", "كروية", "球阀"], { terms: ["ball", "a bille", "boisseau spherique", "tournant spherique"], except: ["ball bearing", "ball screw"] }),
  type("butterfly", ["Butterfly", "Papillon", "فراشة", "蝶阀"], { terms: ["butterfly", "papillon"] }),
  type("gate", ["Gate", "À opercule", "بوابة", "闸阀"], { terms: ["gate", "sluice", "opercule", "passage direct", "guillotine"] }, [
    type("knife", ["Knife gate", "À guillotine", "بوابة سكينية", "刀闸阀"], { terms: ["knife", "guillotine"] }),
  ]),
  type("globe", ["Globe", "À soupape (globe)", "جلوب", "截止阀"], { terms: ["globe", "robinet a soupape", "robinets a soupape"] }),
  type("check", ["Check", "Anti-retour", "عدم الرجوع", "止回阀"], { terms: ["check", "non return", "one way", "anti retour"] }),
  type("plug", ["Plug", "À tournant conique", "سدادة", "旋塞阀"], { terms: ["plug", "tournant conique"] }),
  type("angle", ["Angle", "D’équerre", "زاوية", "角阀"], { terms: ["angle valve", "angle stop", "angle seat valve", "robinet d'equerre", "robinets d'equerre", "robinet equerre"] }),
  type("shutoff", ["Shut-off", "D’arrêt", "إغلاق", "截断阀"], { terms: ["shut off", "shutoff", "robinet d'arret", "robinets d'arret", "vanne d'arret", "vannes d'arret"], sure: ["stopcock", "stop cock"] }),
  type("control", ["Control", "De régulation", "تحكم", "调节阀"], {
    terms: ["control", "regulating", "regulation"],
    except: ["motion control", "directional control", "flow control", "remote control"],
  }),
  type("safety", ["Safety & relief", "De sûreté", "أمان وتنفيس", "安全阀与泄压阀"], { terms: ["safety", "relief", "surete", "securite"], except: ["safety relay", "safety light"] }),
  type("solenoid", ["Solenoid", "Électrovannes", "كهرومغناطيسية", "电磁阀"], { terms: ["solenoid"], sure: ["electrovanne"] }),
  type("pressure-reducing", ["Pressure-reducing", "Réducteurs de pression", "تخفيض الضغط", "减压阀"], {
    terms: ["pressure reducing", "pressure regulating"],
    sure: ["pressure regulator", "pressure reducer", "reducteur de pression", "reducteurs de pression"],
  }),
  type("actuators", ["Valve actuators", "Actionneurs de vannes", "مشغلات الصمامات", "阀门执行器"], {
    sure: ["valve actuator", "multi-turn actuator", "part-turn actuator", "quarter-turn actuator", "actuator control", "pneumatic actuator", "limitorque", "auma", "actionneur de vanne", "actionneurs de vannes"],
  }),
];

export const BALL_MOUNTINGS = [
  value("floating", ["Floating ball", "Boule flottante", "كرة عائمة", "浮动球"], ["floating", "flottante"]),
  value("trunnion", ["Trunnion-mounted", "Boule arbrée", "كرة مثبتة بمحور", "固定球"], ["trunnion", "arbree"]),
];

export const SEATS = [
  value("metal", ["Metal-seated", "Siège métal", "مقعد معدني", "金属密封"], ["metal seat", "metal seated", "hard seal", "siege metal"]),
  value("soft", ["Soft-seated", "Siège souple", "مقعد لين", "软密封"], ["soft seal", "soft seat", "soft seated", "resilient seat", "resilient seated"]),
  value("epdm", ["EPDM seat", "Siège EPDM", "مقعد EPDM", "EPDM 阀座"], ["epdm seat", "epdm seated", "epdm lined", "siege epdm", "manchette epdm"]),
  value("nbr", ["NBR seat", "Siège NBR", "مقعد NBR", "NBR 阀座"], ["nbr seat", "nbr seated", "nbr lined", "siege nbr"]),
  value("ptfe", ["PTFE seat", "Siège PTFE", "مقعد PTFE", "PTFE 阀座"], ["ptfe seat", "ptfe seated", "ptfe lined", "teflon seat", "siege ptfe"]),
  value("fkm", ["FKM (Viton) seat", "Siège FKM (Viton)", "مقعد FKM (فايتون)", "FKM（氟橡胶）阀座"], ["fkm seat", "viton seat", "siege fkm", "siege viton"]),
];

export const CONNECTIONS = [
  value("flanged", ["Flanged ends", "À brides", "أطراف بفلنجات", "法兰连接"], ["flanged", "flange end", "flange type", "flange connection", "a brides", "a bride"]),
  value("threaded", ["Threaded ends", "Filetés", "أطراف ملولبة", "螺纹连接"], ["threaded", "npt", "bsp", "bspt", "screwed", "filete", "taraude"]),
  value("male", ["Male thread", "Filetage mâle", "سن خارجي (ذكر)", "外螺纹"], ["male", "external thread"]),
  value("female", ["Female thread", "Filetage femelle", "سن داخلي (أنثى)", "内螺纹"], ["female", "internal thread", "femelle"]),
  value("butt-weld", ["Butt-weld ends", "À souder bout à bout", "لحام تناكبي", "对焊连接"], ["butt weld", "butt welded", "butt welding", "buttweld", "bout a bout"]),
  value("socket-weld", ["Socket-weld ends", "À emboîter et souder", "لحام مقبسي", "承插焊连接"], ["socket weld", "socket welded"]),
  value("wafer", ["Wafer type", "Entre brides", "بين الفلنجات (وايفر)", "对夹式"], ["wafer", "entre brides"]),
  value("lug", ["Lug type", "À oreilles", "بعروات (لاغ)", "凸耳式"], ["lug", "lugged", "a oreilles"]),
  value("grooved", ["Grooved ends", "Rainurés", "أطراف محززة", "沟槽连接"], ["grooved", "victaulic", "rainure"]),
  value("clamp", ["Tri-clamp", "Clamp (sanitaire)", "كلامب صحي", "卡箍式"], ["tri clamp", "triclamp", "clamp end"]),
  value("press", ["Press fit", "À sertir", "وصل بالكبس", "卡压式"], ["press fit", "press fitting", "a sertir"]),
  value("push-in", ["Push-in", "Raccord instantané", "وصل بالدفع السريع", "快插连接"], ["push in", "push fit", "push to connect", "one touch", "instantane"]),
  value("compression", ["Compression joint", "À compression", "وصل بالضغط", "卡套连接"], ["compression", "double ferrule", "bicone", "a olive"]),
  value("butt-fusion", ["Butt fusion", "Soudage bout à bout (PE)", "لحام انصهاري تناكبي", "热熔对接"], ["butt fusion", "heat fusion"]),
  value("electrofusion", ["Electrofusion", "Électrosoudable", "لحام انصهاري كهربائي", "电熔连接"], ["electrofusion", "electro fusion", "electrosoudable"]),
  value("solvent", ["Glued joint (solvent)", "À coller", "وصل باللصق", "胶粘连接"], ["solvent weld", "solvent cement", "a coller"]),
  value("barb", ["Hose barb", "À queue cannelée", "وصلة خرطوم مسننة", "宝塔接头"], ["barb", "barbed", "cannele", "cannelee"]),
  value("union", ["Union ends", "Raccord union", "وصلة اتحاد", "活接"], ["union"]),
];

export const OPERATIONS = [
  value("manual", ["Hand-operated", "Commande manuelle", "تشغيل يدوي", "手动"], ["manual", "lever", "handwheel", "hand wheel", "manuelle", "volant"]),
  value("electric", ["Electric actuator", "Motorisée", "مشغل كهربائي", "电动"], ["electric", "motorized", "motorised", "motorisee", "limitorque"]),
  value("pneumatic", ["Pneumatic actuator", "Commande pneumatique", "مشغل هوائي", "气动"], ["pneumatic", "pneumatique"]),
  value("hydraulic", ["Hydraulic actuator", "Commande hydraulique", "مشغل هيدروليكي", "液动"], ["hydraulic actuator", "hydraulically operated"]),
];

export const PRESSURE_CLASSES = [
  ...["150", "300", "600", "900", "1500", "2500", "3000", "6000"].map((n) =>
    value(`class-${n}`, [`Class ${n}`, `Classe ${n}`, `فئة ${n}`, `${n} 磅级`], [`class ${n}`, `class${n}`, `cl${n}`, ...spelled(n, "lb", "lbs")]),
  ),
  ...["6", "8", "10", "12.5", "16", "20", "25", "32", "40", "63", "100"].map((n) => value(`pn${n}`, `PN${n}`, [`pn${n}`, `pn ${n}`, ...spelled(n, "bar")])),
  value("1000-wog", "1000 WOG", ["1000 wog", "1000wog"]),
];

const inches = (n: string) => [`${n} inch`, `${n}inch`, `${n}"`];
/** Nominal bore in DN and inches. "5/8 inch" is no 8 inch. */
const bore = (dn: string, inch: string) =>
  value(`dn${dn}`, `DN${dn} (${inch} in)`, [`dn${dn}`, `dn ${dn}`, ...inches(inch)], ["1", "3", "5", "7", "9", "11", "13", "15"].flatMap((top) => inches(`${top}/${inch}`)));

export const BORES = apart([
  bore("8", "1/4"), bore("10", "3/8"), bore("15", "1/2"), bore("20", "3/4"), bore("25", "1"), bore("32", "1 1/4"), bore("40", "1 1/2"), bore("50", "2"), bore("65", "2 1/2"), bore("80", "3"),
  bore("100", "4"), bore("125", "5"), bore("150", "6"), bore("200", "8"), bore("250", "10"), bore("300", "12"), bore("350", "14"), bore("400", "16"), bore("450", "18"), bore("500", "20"),
  bore("600", "24"), bore("800", "32"), bore("1000", "40"), bore("1200", "48"),
]);

export const VALVE_STANDARDS = [
  ...norms("API", "6A", "6D", "594", "598", "600", "602", "608", "609"), ...["B16.5", "B16.9", "B16.11", "B16.34"].map((n) => standard("ASME", n)),
  ...norms("EN", "593", "1092"), ...norms("DIN", "3352", "2605"), ...["A105", "A182", "A234", "A403"].map((n) => standard("ASTM", n)),
];

export const FLANGE_TYPES = [
  value("weld-neck", ["Weld-neck flange", "Bride à collerette", "فلنجة برقبة لحام", "带颈对焊法兰"], ["weld neck", "welding neck", "wnrf", "a collerette"]),
  value("slip-on", ["Slip-on flange", "Bride emmanchée", "فلنجة انزلاقية", "平焊法兰"], ["slip on", "sorf", "emmanchee", "emmanchees"]),
  value("blind", ["Blind flange", "Bride pleine", "فلنجة مصمتة", "法兰盲板"], ["blind", "pleine", "pleines"]),
  value("lap-joint", ["Lap-joint flange", "Bride tournante", "فلنجة تراكبية", "松套法兰"], ["lap joint", "loose flange", "tournante", "tournantes"]),
  value("plate", ["Plate flange", "Bride plate", "فلنجة مسطحة", "板式法兰"], ["plate flange", "flat flange", "bride plate", "brides plates"]),
  value("raised-face", ["Raised face (RF)", "Face surélevée (RF)", "وجه بارز (RF)", "突面（RF）"], ["raised face", "rf", "wnrf", "sorf", "face surelevee"]),
  value("ring-joint", ["Ring-type joint (RTJ)", "Joint annulaire (RTJ)", "وصلة حلقية (RTJ)", "环连接面（RTJ）"], ["ring type joint", "ring joint", "rtj"]),
];

export const CASTING_GRADES = ["CF8", "CF8M", "CF3M", "WCB", "LCB"].map((name) => grade(name));

export const WAYS = apart([
  ...["2", "3", "4", "3/2", "5/2"].map((n) => value(`${n.replace("/", "-")}-way`, [`${n}-way`, `${n} voies`, `${n} اتجاهات`, `${n} 通`], [`${n} way`, `${n}way`, `${n} voies`])),
  ...["1", "2", "3"].map((n) => value(`${n}-piece`, [`${n}-piece body`, `Corps ${n} ${n === "1" ? "pièce" : "pièces"}`, n === "1" ? "جسم من قطعة واحدة" : `جسم من ${n} قطع`, `${n} 片式阀体`], [`${n} piece`, `${n}pc`, `${n} pc`])),
]);
