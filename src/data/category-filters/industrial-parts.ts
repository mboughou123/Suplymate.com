import { apart, coded, grade, norms, type, value, wordsOf, STAINLESS_GRADES, type CategoryFilterTree, type FilterNode } from "./build";
import { DRAWINGS, FABRICATION, features, finishes, ipRatings, materials, PHASES, POWER_CLASSES, TOLERANCES, uses, volts } from "./shared";
import { BALL_MOUNTINGS, BORES, CASTING_GRADES, CONNECTIONS, FLANGE_TYPES, OPERATIONS, PRESSURE_CLASSES, SEATS, VALVE_STANDARDS, VALVES, WAYS } from "./valves";

/* -------------------------------- Part numbers -------------------------------- */

/** A bearing number, also with its seal glued on: "6204ZZ". */
const bearing = (n: string) => value(n.toLowerCase(), n, [n, ...["zz", "2z", "2rs", "rs", "ddu", "llu", "c3"].map((end) => n + end)]);
const BALL_BEARINGS = [
  "608", "696", "6000", "6001", "6002", "6003", "6004", "6005", "6006", "6007", "6200", "6201", "6202", "6203", "6204", "6205", "6206", "6207", "6208", "6210", "6214",
  "6300", "6301", "6302", "6303", "6304", "6305", "6306", "6308", "6310",
].map(bearing);
const TAPER_BEARINGS = [
  "30203", "30204", "30205", "30206", "30207", "30208", "30316", "30317", "30318", "30319", "30320", "32005", "32006", "32007", "32008",
  "LM11949", "LM12749", "LM48548", "LM67048", "L44643", "L68149",
].map(bearing);
/** Housed units by their housing: UCP is a foot, UCF a square flange. */
const BEARING_UNITS = [
  ["UCP", "202", "203", "204", "205", "206", "207", "208", "209", "210", "211", "212"], ["UCF", "204", "205", "206", "207", "208"], ["UCFL", "204", "205"], ["UCT", "204", "205"],
  ["UC", "204", "205", "206", "207", "210"], ["KFL"],
].map(([name, ...sizes]) => value(name!.toLowerCase(), name!, [name!, ...sizes.map((size) => name! + size)]));

const HYDRAULIC_PUMP_SERIES = [
  grade("A10V", ...["a10vo", "a10vso"].flatMap((name) => [name, ...["18", "28", "45", "71", "100", "140"].map((size) => name + size)])), grade("A11VO"), grade("A4VG"), grade("25VQ"),
];
const HYDRAULIC_VALVE_SERIES = ["4WE6", "4WE10", "D1VW", "DG4V"].map((name) => grade(name));

/* ------------------------------------ Types ------------------------------------ */

const BEARINGS: FilterNode[] = [
  type("deep-groove", ["Deep groove ball", "À billes à gorge profonde", "كروية ذات أخدود عميق", "深沟球轴承"], { terms: ["deep groove", "gorge profonde", ...wordsOf(BALL_BEARINGS)] }),
  type("angular-contact", ["Angular contact", "À contact oblique", "تلامس زاوي", "角接触轴承"], { terms: ["angular contact", "contact oblique", "7200"] }),
  type("spherical-roller", ["Spherical roller", "À rotule sur rouleaux", "بدحاريج كروية", "调心滚子轴承"], {
    terms: ["spherical", "rotule sur rouleaux", "22200"],
    sure: ["spherical roller"],
    except: ["spherical plain", "spherical ball", "spherical joint"],
  }),
  type("cylindrical-roller", ["Cylindrical roller", "À rouleaux cylindriques", "بدحاريج أسطوانية", "圆柱滚子轴承"], { terms: ["cylindrical", "cylindrique", "nu", "nj", "nup"], sure: ["cylindrical roller"] }),
  type("taper-roller", ["Tapered roller", "À rouleaux coniques", "بدحاريج مخروطية", "圆锥滚子轴承"], {
    terms: ["taper", "tapered", "conique", ...wordsOf(TAPER_BEARINGS)],
    sure: ["taper roller", "tapered roller"],
    except: ["taper bore", "tapered bore"],
  }),
  type("needle", ["Needle", "À aiguilles", "إبرية", "滚针轴承"], { terms: ["needle", "aiguille", "hk"], sure: ["needle roller"] }),
  type("thrust", ["Thrust", "Butées", "دفعية", "推力轴承"], { terms: ["thrust", "butee", "51100"] }),
  type("crossed-roller", ["Crossed roller", "À rouleaux croisés", "بدحاريج متقاطعة", "交叉滚子轴承"], { terms: ["crossed roller", "cross roller", "rouleaux croises"] }),
  type("self-aligning", ["Self-aligning ball", "À rotule sur billes", "كروية ذاتية المحاذاة", "调心球轴承"], { terms: ["self aligning ball", "rotule sur billes"] }),
  type("thin-section", ["Thin section", "À section mince", "رفيعة المقطع", "薄壁轴承"], { terms: ["thin section", "thin wall", "section mince"] }),
  type("slewing", ["Slewing rings", "Couronnes d’orientation", "حلقات الدوران", "回转支承"], {
    terms: ["slewing", "turntable"],
    sure: ["slewing ring", "couronne d'orientation", "couronnes d'orientation"],
  }),
  type("mounted", ["Pillow block & housed", "Paliers à semelle et à bride", "بقواعد تثبيت", "带座轴承"], {
    terms: ["mounted", "housed", "housing", "flange", "flanged", "semelle", "applique"],
    sure: ["pillow block", "plummer block", "bearing unit", ...wordsOf(BEARING_UNITS)],
  }),
  type("plain", ["Plain bearings & bushings", "Paliers lisses et bagues", "محامل انزلاقية وجلب", "滑动轴承与衬套"], {
    terms: ["plain", "sliding", "sleeve", "journal", "lisse"],
    sure: ["bushing", "bush", "coussinet", "palier lisse", "paliers lisses", "bague autolubrifiante", "bagues autolubrifiantes"],
    except: ["linear bushing", "ball bushing", "taper bushing", "taper lock bush", "spherical plain"],
  }),
  type("rod-end", ["Rod ends & joint bearings", "Embouts à rotule", "أطراف كروية ومحامل مفصلية", "杆端与关节轴承"], {
    sure: ["rod end", "joint bearing", "spherical plain", "heim joint", "embout a rotule", "embouts a rotule"],
  }),
  type("rolling-mill", ["For rolling mills", "Pour laminoirs", "لمصانع الدرفلة", "轧机轴承"], { terms: ["rolling mill", "laminoir"] }),
];

const AUTOMATION: FilterNode[] = [
  type("plc", ["PLCs & industrial PCs", "Automates et PC industriels", "وحدات PLC وحواسيب صناعية", "PLC 与工控机"], {
    sure: ["plc", "programmable logic controller", "programmable controller", "industrial pc", "pc based automation", "hmi", "automate programmable", "automates programmables"],
    // British companies, not controllers.
    except: ["renishaw plc", "group plc", "engineering plc", "holdings plc", "industries plc", "international plc"],
  }),
  type("io", ["I/O & fieldbus", "E/S et bus de terrain", "وحدات الإدخال والإخراج", "I/O 与现场总线"], { sure: ["i/o", "fieldbus", "io-link", "io module", "remote io", "bus de terrain"] }),
  type("cnc-motion", ["CNC & motion control", "Commande CNC et d’axes", "تحكم CNC والحركة", "数控与运动控制"], {
    sure: ["motion control", "motion controller", "motion automation", "motion and control", "safe motion", "cnc control", "cnc controller", "osp control", "commande numerique"],
  }),
  type("safety", ["Machine safety", "Sécurité machine", "سلامة الآلات", "机器安全"], {
    sure: ["safety relay", "safety controller", "safety switch", "safety sensor", "light curtain", "safe motion", "emergency stop", "barriere immaterielle", "barrieres immaterielles"],
  }),
  type("robots", ["Robots & automation cells", "Robots et cellules automatisées", "الروبوتات وخلايا الأتمتة", "机器人与自动化单元"], {
    sure: ["robot", "cobot", "robotic", "automation cell"],
    except: ["robotic component", "robot vacuum"],
  }),
  type("grippers", ["Grippers & clamping", "Préhension et bridage", "القوابض والتثبيت", "夹爪与夹紧"], {
    terms: ["clamping"],
    sure: ["gripper", "gripping", "clamping technology", "handling component", "robotic component", "suction cup", "vacuum cup", "prehenseur", "ventouse"],
  }),
  type("connectors", ["Connectors & terminal blocks", "Connecteurs et borniers", "الموصلات وكتل التوصيل", "连接器与端子"], {
    sure: ["connector", "connectivity", "terminal block", "connecteur", "bornier"],
    except: ["quick connector", "hose connector", "pipe connector", "tube connector", "hydraulic connector", "pneumatic connector", "air connector"],
  }),
  type("relays", ["Relays & contactors", "Relais et contacteurs", "المرحلات والكونتاكتورات", "继电器与接触器"], { sure: ["relay", "relais", "contactor", "contacteur"] }),
  type("power", ["Power supplies & inverters", "Alimentations et onduleurs", "مزودات الطاقة والعاكسات", "电源与逆变器"], {
    sure: ["power supply", "power supplies", "solar inverter", "battery charging", "battery charger", "alimentation electrique", "onduleur solaire", "onduleurs solaires"],
  }),
  type("cable-carriers", ["Cable carriers", "Chaînes porte-câbles", "سلاسل حمل الكابلات", "拖链"], {
    sure: ["cable carrier", "energy chain", "drag chain", "cable chain", "chaine porte cable", "chaine porte cables", "chaines porte cables"],
  }),
];

const SENSORS: FilterNode[] = [
  type("vision", ["Machine vision & cameras", "Vision industrielle et caméras", "الرؤية الآلية والكاميرات", "机器视觉与相机"], {
    sure: ["machine vision", "embedded vision", "vision system", "industrial camera", "vision industrielle", "camera industrielle", "cameras industrielles"],
  }),
  type("barcode-rfid", ["Barcode & RFID", "Codes-barres et RFID", "الباركود وRFID", "条码与 RFID"], { sure: ["barcode", "bar code", "rfid", "code reader", "code barres"] }),
  type("encoders", ["Encoders", "Codeurs", "أجهزة التشفير الدورانية", "编码器"], { sure: ["encoder", "codeur"] }),
  type("level-pressure", ["Level, pressure & flow", "Niveau, pression et débit", "المستوى والضغط والتدفق", "液位、压力与流量"], {
    terms: ["level", "pressure", "flow", "niveau", "pression", "debit"],
    sure: ["pressure transmitter", "level measurement", "level transmitter", "flow meter", "flowmeter", "pressure gauge", "debitmetre", "manometre"],
  }),
  type("condition", ["Condition monitoring", "Surveillance d’état", "مراقبة حالة الآلات", "状态监测"], { sure: ["condition monitoring", "vibration monitoring"] }),
  type("metrology", ["Metrology", "Métrologie", "القياس الدقيق", "计量仪器"], {
    sure: ["metrology", "coordinate measuring machine", "measuring instrument", "digital readout", "linear measuring", "micrometer", "caliper", "metrologie", "pied a coulisse", "pieds a coulisse"],
    except: ["brake caliper"],
  }),
];

const PUMPS: FilterNode[] = [
  type("centrifugal", ["Centrifugal", "Centrifuges", "طاردة مركزية", "离心泵"], {
    terms: ["centrifugal", "centrifuge", "end suction", "etanorm", "inline", "in line", "split case", "multistage", "multi stage", "multicellulaire", "monobloc", "monoblock"],
  }, [
    type("end-suction", ["End-suction", "À aspiration axiale", "سحب محوري", "端吸泵"], { terms: ["end suction", "etanorm", "aspiration axiale"] }),
    type("inline", ["Inline", "En ligne", "خطية", "管道泵"], { terms: ["inline", "in line", "en ligne"] }),
    type("split-case", ["Split-case", "À plan de joint", "غلاف منقسم", "中开泵"], { terms: ["split case", "double suction", "plan de joint"] }),
    type("multistage", ["Multistage", "Multicellulaires", "متعددة المراحل", "多级泵"], { terms: ["multistage", "multi stage", "multicellulaire"] }),
    type("monobloc", ["Monobloc", "Monoblocs", "أحادية الكتلة", "直联泵"], { terms: ["monobloc", "monoblock", "close coupled"] }),
  ]),
  type("submersible", ["Submersible & borehole", "Immergées et de forage", "غاطسة وللآبار", "潜水泵与深井泵"], { terms: ["submersible", "deep well", "borehole", "well pump", "immergee", "forage"] }),
  type("process", ["Process & chemical", "Process et chimie", "للعمليات والكيماويات", "流程泵与化工泵"], { terms: ["process", "chemical", "ansi", "magnetic drive", "chimique"] }),
  type("slurry-sewage", ["Sewage & slurry", "Eaux usées et boues", "الصرف الصحي والحمأة", "污水泵与渣浆泵"], {
    terms: ["sewage", "slurry", "wastewater", "waste water", "dredge", "trash", "mining", "eaux usees", "boue", "relevage"],
  }),
  type("circulator", ["Circulators", "Circulateurs", "مضخات التدوير", "循环泵"], { terms: ["circulator", "circulation", "circulating"], sure: ["circulateur"] }),
  type("solar", ["Solar", "Solaires", "شمسية", "太阳能水泵"], { terms: ["solar", "solaire"] }),
  type("jet", ["Jet & self-priming", "Jet et auto-amorçantes", "نفاثة وذاتية التحضير", "喷射泵与自吸泵"], { terms: ["jet", "self priming", "auto amorcante"] }),
  type("turbine", ["Vertical turbine", "À turbine verticale", "توربينية عمودية", "立式涡轮泵"], { terms: ["turbine"] }),
  type("dosing", ["Dosing & fluid handling", "Dosage et transfert de fluides", "الجرعات ونقل السوائل", "计量泵与流体输送"], {
    terms: ["dosing", "metering", "diaphragm", "peristaltic", "doseuse", "membrane"],
    sure: ["fluid handling", "transfert de fluides"],
  }),
  type("vacuum", ["Vacuum", "À vide", "تفريغ الهواء", "真空泵"], { terms: ["vacuum", "a vide"], sure: ["vacuum pump", "vacuum solution"] }),
];

const MOTORS_DRIVES: FilterNode[] = [
  type("ac", ["AC & induction", "AC et asynchrones", "تيار متردد وحثية", "交流与异步电机"], {
    terms: ["ac", "induction", "asynchronous", "three phase", "single phase", "squirrel cage", "asynchrone", "triphase", "monophase"],
    except: ["ac drive"],
  }),
  type("dc", ["DC & brushless", "DC et brushless", "تيار مستمر وبدون فرش", "直流与无刷电机"], { terms: ["dc", "bldc", "brushless", "courant continu"], sure: ["bldc", "brushless motor"] }),
  type("servo", ["Servo", "Servo", "سيرفو", "伺服"], { terms: ["servo"], sure: ["servo motor", "servo drive", "servo system", "servomotor", "servomoteur"], except: ["servo valve", "servo turret", "servo press", "servo punch", "for servo motor"] }),
  type("stepper", ["Stepper", "Pas à pas", "خطوية", "步进电机"], { terms: ["stepper", "stepping", "step motor", "pas a pas"], sure: ["stepper motor", "stepper"], except: ["for stepper motor"] }),
  type("gear-motors", ["Gear motors", "Motoréducteurs", "محركات بتروس", "减速电机"], { sure: ["gear motor", "geared motor", "gearmotor", "motoreducteur"] }),
  type("torque", ["Torque", "Couple", "عزم", "力矩电机"], { terms: ["torque"], sure: ["torque motor", "moteur couple", "moteurs couple"] }),
  type("linear", ["Linear", "Linéaires", "خطية", "直线电机"], { sure: ["linear motor", "moteur lineaire", "moteurs lineaires"] }),
  type("vfd", ["Variable frequency drives", "Variateurs de fréquence", "مغيرات التردد", "变频器"], {
    sure: ["frequency inverter", "frequency converter", "variable frequency", "variable speed drive", "vfd", "vsd", "ac drive", "variateur"],
  }),
];

const POWER_TRANSMISSION: FilterNode[] = [
  type("gearboxes", ["Gearboxes & reducers", "Réducteurs et boîtes d’engrenages", "علب التروس ومخفضات السرعة", "减速机与齿轮箱"], {
    sure: [
      "gearbox", "gear box", "gear unit", "gearing", "speed reducer", "gear reducer", "geared reducer", "worm reducer", "planetary reducer", "cycloidal reducer",
      "reducteur", "boite d'engrenages", "boites d'engrenages", "nmrv",
    ],
    except: ["reducteur de pression", "reducteurs de pression"],
  }),
  type("belts", ["Transmission belts", "Courroies de transmission", "سيور نقل الحركة", "传动带"], {
    terms: ["belt", "courroie"],
    sure: ["v-belt", "timing belt", "synchronous belt", "ribbed belt", "drive belt", "transmission belt", "industrial belt", "automotive belt", "courroie"],
    except: ["conveyor belt", "belt conveyor", "timing belt conveyor", "courroie transporteuse", "courroies transporteuses"],
  }),
  type("chains", ["Chains", "Chaînes", "سلاسل", "链条"], {
    terms: ["chain", "chaine"],
    sure: ["roller chain", "transmission chain", "drive chain", "leaf chain", "silent chain", "conveyor chain", "chaine a rouleaux", "chaines a rouleaux"],
    except: ["energy chain", "cable chain", "drag chain", "supply chain"],
  }),
  type("gears-sprockets", ["Gears & sprockets", "Engrenages et pignons", "التروس والمسننات", "齿轮与链轮"], {
    terms: ["gear"],
    sure: ["sprocket", "spur gear", "helical gear", "bevel gear", "worm gear", "pinion", "gear rack", "pignon", "engrenage", "cremaillere"],
    except: [
      "gear pump", "gear unit", "gear reducer", "gear box", "gear motor", "worm gear reducer", "worm gear speed reducer", "worm gear box", "worm gear motor",
      "helical gear motor", "helical gear reducer", "bevel gear reducer", "boite d'engrenages", "boites d'engrenages",
    ],
  }),
  type("couplings", ["Couplings & clutches", "Accouplements et embrayages", "الوصلات والقوابض", "联轴器与离合器"], {
    sure: ["coupling", "clutch", "accouplement", "embrayage"],
    except: ["pipe coupling", "hose coupling", "quick coupling", "tube coupling", "grooved coupling", "camlock coupling", "threaded coupling"],
  }),
  type("brakes", ["Industrial brakes", "Freins industriels", "مكابح صناعية", "工业制动器"], { sure: ["brakes and gearing", "industrial brake", "electromagnetic brake", "motor brake", "frein industriel", "freins industriels"] }),
  type("pulleys", ["Pulleys & tensioners", "Poulies et tendeurs", "البكرات والمشدات", "皮带轮与张紧轮"], { sure: ["pulley", "tensioner", "sheave", "poulie", "tendeur"] }),
];

const LINEAR_MOTION: FilterNode[] = [
  type("guides", ["Guides & rails", "Rails et patins", "أدلة وقضبان", "导轨与滑块"], {
    terms: ["guide", "guideway", "guidance", "rail", "slide", "carriage", "patin"],
    sure: ["slide guide", "rolling guide", "profile rail", "v guide", "guide wheel", "dualvee", "ring and track", "ring track", "hgh", "hgw", "mgn", "rail lineaire", "rails lineaires"],
    except: ["telescopic slide"],
  }),
  type("ball-screws", ["Ball & lead screws", "Vis à billes et trapézoïdales", "لوالب كروية ولوالب قيادة", "滚珠丝杠与梯形丝杠"], {
    sure: ["ball screw", "ballscrew", "lead screw", "leadscrew", "ball spline", "vis a billes", "vis trapezoidale", "vis trapezoidales"],
  }),
  type("bearings", ["Linear bearings & bushings", "Douilles à billes", "محامل وجلب خطية", "直线轴承"], {
    sure: [
      "linear bearing", ...["ball", "motion", "slide", "flange", "roller", "shaft", "rail"].map((kind) => `linear ${kind} bearing`), "linear bushing", "ball bushing", "lm8uu", "douille a billes", "douilles a billes",
    ],
  }),
  type("actuators", ["Linear actuators", "Actionneurs linéaires", "مشغلات خطية", "直线执行器"], {
    terms: ["actuator", "actionneur"],
    // The plural names a product range; "electric actuator" is also a part of a valve.
    sure: ["linear actuator", "actuators", "verin electrique", "verins electriques"],
    except: ["valve actuators", "limitorque electric actuators", "pneumatic actuators", "hydraulic actuators", "rotary actuators"],
  }),
  type("telescopic", ["Telescopic slides", "Glissières télescopiques", "منزلقات تلسكوبية", "伸缩滑轨"], { sure: ["telescopic slide", "telescopic rail", "drawer slide", "glissiere telescopique", "glissieres telescopiques"] }),
];

const FASTENERS: FilterNode[] = [
  type("bolts", ["Bolts", "Boulons", "البراغي", "螺栓"], { sure: ["bolt", "boulon", "vis th"], except: ["bolt cutter"] }),
  type("screws", ["Screws", "Vis", "المسامير اللولبية", "螺钉"], {
    sure: ["screw", "vis"],
    except: [
      "ball screw", "lead screw", "rotary screw", "screw compressor", "screw air compressor", "screw pump", "screw conveyor", "screw jack", "screw press", "screw barrel",
      "screw terminal", "twin screw", "single screw", "vises", "vis a billes", "vis trapezoidale", "vis trapezoidales", "vis sans fin", "vis d'archimede", "a vis",
    ],
  }),
  type("nuts", ["Nuts", "Écrous", "الصواميل", "螺母"], { sure: ["nut", "locknut", "ecrou"], except: ["with nut", "ball nut", "ball screw nut", "lead screw nut", "cashew nut", "nut processing", "nut roasting", "nut forming", "nut former"] }),
  type("washers", ["Washers", "Rondelles", "الحلقات المعدنية (الوردات)", "垫圈"], { sure: ["washer", "rondelle"], except: ["pressure washer", "bottle washer", "parts washer", "car washer", "washer extractor"] }),
  type("threaded-rods", ["Threaded rods & studs", "Tiges filetées et goujons", "القضبان الملولبة", "螺杆与螺柱"], {
    sure: ["threaded rod", "threaded bar", "stud bolt", "threaded stud", "din 975", "din975", "din 976", "din976", "tige filetee", "tiges filetees", "goujon"],
  }),
  type("anchors", ["Anchors", "Chevilles et ancrages", "مثبتات الخرسانة", "锚栓与膨胀螺栓"], { sure: ["anchor", "expansion bolt", "cheville", "ancrage"], except: ["anchor chain", "ship anchor", "boat anchor"] }),
  type("rivets", ["Rivets", "Rivets", "البرشام", "铆钉"], { sure: ["rivet"] }),
  type("pins", ["Pins", "Goupilles", "الدبابيس والخوابير", "销钉"], {
    terms: ["pin"],
    sure: ["dowel pin", "cotter pin", "split pin", "clevis pin", "locking pin", "spring pin", "taper pin", "goupille"],
  }),
  type("retaining-rings", ["Retaining rings", "Circlips", "حلقات التثبيت", "挡圈"], {
    sure: ["retaining ring", "circlip", "snap ring", "din 471", "din471", "din 472", "din472", "anneau elastique", "anneaux elastiques"],
  }),
  type("clinching", ["Self-clinching", "À sertir", "تثبيت ذاتي بالكبس", "压铆件"], { sure: ["self clinching", "clinching fastener", "clinch nut", "ecrou a sertir", "ecrous a sertir"] }),
];

const HYDRAULICS: FilterNode[] = [
  type("cylinders", ["Cylinders", "Vérins", "أسطوانات", "液压缸"], { terms: ["cylinder", "verin", "ram", "jack"] }),
  type("pumps", ["Pumps", "Pompes", "مضخات", "液压泵"], { terms: ["pump", "pompe"], sure: wordsOf(HYDRAULIC_PUMP_SERIES) }),
  type("valves", ["Valves", "Distributeurs et valves", "صمامات", "液压阀"], {
    terms: ["valve", "distributeur"],
    sure: ["cartridge valve", "servo valve", "directional control valve", "directional valve", "cetop", ...wordsOf(HYDRAULIC_VALVE_SERIES)],
    except: ["pneumatic directional control valve", "pneumatic directional valve", "air directional valve"],
  }),
  type("motors", ["Motors", "Moteurs", "محركات", "液压马达"], { terms: ["motor", "moteur"] }),
  type("filters-accumulators", ["Filters & accumulators", "Filtres et accumulateurs", "مرشحات ومراكم", "过滤器与蓄能器"], {
    terms: ["filter", "filtration", "accumulator", "filtre", "accumulateur"],
    sure: ["accumulators"],
  }),
  type("power-packs", ["Power packs", "Centrales hydrauliques", "وحدات طاقة هيدروليكية", "液压动力单元"], {
    terms: ["power unit"],
    sure: ["power pack", "centrale hydraulique", "centrales hydrauliques"],
    except: ["battery power pack", "lithium power pack"],
  }),
  type("manifolds", ["Manifolds", "Blocs forés", "كتل التوزيع", "油路块"], { terms: ["manifold"], sure: ["manifold block", "custom manifold", "bloc fore", "blocs fores"] }),
  type("hoses", ["Hoses & fittings", "Flexibles et raccords", "خراطيم ووصلات", "软管与接头"], { terms: ["hose", "fitting", "flexible", "raccord", "coupling", "connector"] }),
];

const PNEUMATICS: FilterNode[] = [
  type("cylinders", ["Cylinders", "Vérins", "أسطوانات", "气缸"], { terms: ["cylinder", "verin"], sure: ["air cylinder"] }),
  type("valves", ["Valves", "Distributeurs", "صمامات", "气动阀"], { terms: ["valve", "distributeur"], sure: ["4v210", "4v310", "5/2 valve", "5/2 way", "3/2 way"] }),
  type("air-preparation", ["Air preparation (FRL)", "Traitement de l’air (FRL)", "معالجة الهواء (FRL)", "气源处理"], { sure: ["air preparation", "frl", "filter regulator", "air regulator"] }),
  type("fittings", ["Fittings & tubing", "Raccords et tubes", "وصلات وأنابيب", "气动接头与气管"], {
    terms: ["fitting", "connector", "tube", "tubing", "hose", "raccord"],
    sure: ["push in fitting", "automation fitting"],
  }),
];

const COMPRESSORS: FilterNode[] = [
  type("screw", ["Screw", "À vis", "لولبية", "螺杆压缩机"], { terms: ["screw", "a vis"] }),
  type("piston", ["Piston", "À piston", "مكبسية", "活塞压缩机"], { terms: ["piston", "reciprocating"] }),
  type("gas", ["Gas & process", "Gaz et procédés", "للغازات والعمليات", "气体与工艺压缩机"], { terms: ["gas", "gaz", "compression package"], sure: ["nitrogen generator", "oxygen generator"] }),
  type("dryers", ["Air dryers", "Sécheurs d’air", "مجففات الهواء", "压缩空气干燥机"], { sure: ["air dryer", "refrigerated dryer", "desiccant dryer", "secheur d'air", "secheurs d'air"] }),
];

const MACHINE_TOOLS: FilterNode[] = [
  type("machining-centers", ["Machining centers", "Centres d’usinage", "مراكز التشغيل", "加工中心"], {
    sure: ["machining center", "machining centre", "vmc", "centre d'usinage", "centres d'usinage"],
    // Parts made on one, not the machine.
    except: ["vmc cnc component", "vmc component", "vmc part"],
  }),
  type("lathes", ["Lathes", "Tours", "المخارط", "车床"], { sure: ["lathe", "turning machine", "turning center", "turning centre", "multi tasking machine", "tour cnc", "tours cnc", "tour a metaux"] }),
  type("milling", ["Milling machines", "Fraiseuses", "آلات التفريز", "铣床"], { sure: ["milling machine", "fraiseuse"] }),
  type("grinding", ["Grinding machines", "Rectifieuses", "آلات الجلخ", "磨床"], {
    sure: ["grinding machine", "belt grinder", "bench grinder", "surface grinder", "cylindrical grinder", "tool grinder", "rectifieuse", "affuteuse"],
  }),
  type("laser-plasma", ["Laser & plasma cutting", "Découpe laser et plasma", "القص بالليزر والبلازما", "激光与等离子切割机"], {
    sure: [
      "laser cutting machine", "laser cutting system", "laser processing system", "laser cutter", "industrial laser", "fiber laser", "plasma cutting machine", "plasma cutter",
      "cnc plasma", "machine de decoupe laser", "machines de decoupe laser",
    ],
  }),
  type("sheet-metal", ["Sheet metal machines", "Machines de tôlerie", "آلات الصفائح المعدنية", "钣金加工机"], {
    sure: ["sheet metal fabrication machine", "sheet metal fabrication system", "sheet metal machine", "shearing machine", "machine de tolerie", "machines de tolerie"],
  }),
  type("bending", ["Press brakes & bending", "Presses plieuses et cintreuses", "آلات الثني", "折弯机"], { sure: ["press brake", "bending machine", "presse plieuse", "presses plieuses", "cintreuse"] }),
  type("presses", ["Presses & punching", "Presses et poinçonneuses", "المكابس وآلات التثقيب", "压力机与冲床"], {
    sure: ["punching machine", "punch press", "power press", "hydraulic press", "stamping press", "stamping machine", "presse hydraulique", "presses hydrauliques", "poinconneuse"],
    except: ["hydraulic press brake"],
  }),
  type("edm", ["EDM machines", "Électroérosion", "التفريغ الكهربائي (EDM)", "电火花机"], { sure: ["edm machine", "wire cut machine", "wire cutting machine", "machine d'electroerosion"] }),
  type("tube", ["Tube processing", "Travail des tubes", "معالجة الأنابيب", "管材加工机"], { sure: ["tube processing", "tube bending machine", "pipe bending machine", "pipe cutting machine"] }),
  type("3d-printers", ["3D printers", "Imprimantes 3D", "طابعات ثلاثية الأبعاد", "3D 打印机"], {
    sure: ["3d printer", "3d printing machine", "additive manufacturing system", "additive manufacturing machine", "imprimante 3d", "imprimantes 3d"],
  }),
  type("accessories", ["Rotary tables & accessories", "Plateaux tournants et accessoires", "طاولات دوارة وملحقات", "转台与附件"], {
    sure: ["rotary table", "mineral casting", "machine vise", "bench vise", "machine tool accessory", "machine tool accessories", "plateau tournant", "plateaux tournants", "etau", "etaux"],
  }),
];

const MACHINERY: FilterNode[] = [
  type("packaging", ["Packaging machines", "Machines d’emballage", "آلات التعبئة والتغليف", "包装机械"], {
    sure: [
      "packaging machine", "packaging machinery", "packaging equipment", "packing machine", "filling machine", "filling line", "sealing machine", "labeling machine", "labelling machine",
      "wrapping machine", "machine d'emballage", "machines d'emballage", "ensacheuse", "remplisseuse",
    ],
  }),
  type("food", ["Food & beverage", "Agroalimentaire", "الأغذية والمشروبات", "食品饮料机械"], {
    terms: ["food", "beverage", "bottling", "dairy", "bakery", "meat", "agroalimentaire", "boisson"],
    sure: ["beverage filling", "food processing", "food machine"],
  }),
  type("printing", ["Printing & converting", "Impression et transformation", "الطباعة والتحويل", "印刷与后加工"], {
    sure: ["printing press", "printing machine", "print system", "folder gluer", "die cutter", "machine d'impression", "machines d'impression"],
  }),
  type("welding", ["Welding equipment & consumables", "Soudage et consommables", "معدات اللحام ومستهلكاته", "焊接设备与焊材"], {
    sure: [
      "welding system", "welding machine", "welding equipment", "welder", "welding electrode", "welding wire", "welding rod", "poste a souder", "postes a souder", "machine a souder",
      "electrode de soudage", "electrodes de soudage", "fil de soudage", "fils de soudage",
    ],
  }),
  type("fans", ["Fans & blowers", "Ventilateurs et soufflantes", "المراوح والمنافيخ", "风机"], {
    sure: ["centrifugal fan", "axial fan", "industrial fan", "exhaust fan", "ventilation fan", "fan blower", "air blower", "roots blower", "ventilateur", "soufflante"],
  }),
  type("coating", ["Coating & dispensing", "Revêtement et dosage", "الطلاء والتوزيع", "涂装与点胶设备"], {
    sure: ["coating system", "coating equipment", "coating machine", "dispensing system", "spray finishing", "spray equipment", "adhesive application", "adhesive dispenser"],
  }),
  type("assembly", ["Assembly & industrial tools", "Assemblage et outils industriels", "التجميع والأدوات الصناعية", "装配与工业工具"], {
    sure: ["assembly technology", "assembly line", "assembly machine", "insertion equipment", "industrial tool", "torque wrench", "impact wrench", "power tool", "cle dynamometrique"],
  }),
  type("refrigeration", ["Refrigeration & cooling", "Froid et climatisation", "التبريد والتكييف", "制冷与换热设备"], {
    sure: ["chiller", "refrigeration", "climate solution", "heat exchanger", "cooling tower", "air conditioning", "groupe froid", "groupes froids", "echangeur thermique", "echangeurs thermiques"],
  }),
  type("mixers", ["Mixers & homogenizers", "Mélangeurs et homogénéisateurs", "الخلاطات والمجانسات", "搅拌与均质设备"], {
    sure: ["mixer", "agitator", "homogenizer", "homogeniser", "melangeur", "agitateur", "homogeneisateur"],
    except: ["mixer tap", "mixer faucet"],
  }),
  type("water-treatment", ["Water treatment & filtration", "Traitement de l’eau et filtration", "معالجة المياه والترشيح", "水处理与过滤"], {
    sure: ["water treatment", "treatment system", "filtration", "separation technology", "reverse osmosis", "traitement de l'eau", "traitement des eaux", "osmose inverse"],
    except: ["heat treatment system", "surface treatment system"],
  }),
  type("mining", ["Mining & rock drilling", "Mines et forage", "التعدين وحفر الصخور", "矿山与凿岩设备"], {
    sure: ["rock drilling", "drilling rig", "rock excavation", "mining loader", "underground loader", "mining machine", "mining equipment", "slurry equipment", "crusher", "foreuse", "concasseur"],
  }),
  type("generators", ["Turbines & generators", "Turbines et générateurs", "التوربينات والمولدات", "涡轮机与发电机"], {
    sure: ["generator", "power turbine", "hydro turbine", "gas turbine", "wind turbine", "steam turbine", "alternator", "generateur", "groupe electrogene", "groupes electrogenes"],
    except: ["nitrogen generator", "oxygen generator", "ozone generator", "steam generator", "signal generator"],
  }),
  type("textile", ["Textile", "Textile", "النسيج", "纺织机械"], { terms: ["textile", "knitting", "weaving"], sure: ["textile machine", "sewing machine", "knitting machine", "loom", "machine a coudre", "machines a coudre"] }),
  type("paper", ["Paper machines", "Machines à papier", "آلات صناعة الورق", "造纸机械"], { sure: ["paper machine", "paper making machine", "machine a papier", "machines a papier"] }),
  type("plastic-rubber", ["Plastics & rubber", "Plasturgie et caoutchouc", "البلاستيك والمطاط", "塑料与橡胶机械"], {
    sure: [
      "injection molding machine", "injection moulding machine", "blow molding machine", "blow moulding machine", "extruder", "extrusion line", "plastic machine", "rubber machine",
      "presse a injecter", "presses a injecter", "extrudeuse",
    ],
  }),
  type("woodworking", ["Woodworking", "Travail du bois", "النجارة", "木工机械"], { sure: ["woodworking", "wood working machine", "cnc router", "edge banding machine", "machine a bois", "machines a bois"] }),
  type("semiconductor", ["Semiconductor equipment", "Équipement pour semi-conducteurs", "معدات أشباه الموصلات", "半导体设备"], { sure: ["semiconductor equipment", "semiconductor machine"] }),
  type("fastener-forming", ["Fastener forming", "Fabrication de fixations", "تشكيل المثبتات", "紧固件成型机"], {
    sure: ["fastener forming", "cold heading machine", "thread rolling machine", "nut forming machine", "cold forging machine"],
  }),
];

const CONVEYORS: FilterNode[] = [
  type("belts", ["Conveyor belts", "Bandes transporteuses", "سيور النقل", "输送带"], {
    terms: ["belt", "belting"],
    sure: ["belting", "process belt", "processing belt", "modular belt", "material handling belt", "roller belt", "bande transporteuse", "bandes transporteuses", "courroie transporteuse", "courroies transporteuses"],
    except: ["belt conveyor"],
  }),
  type("belt", ["Belt conveyors", "Convoyeurs à bande", "ناقلات بسير", "带式输送机"], { sure: ["belt conveyor", "convoyeur a bande", "convoyeurs a bande"] }),
  type("roller", ["Roller conveyors", "Convoyeurs à rouleaux", "ناقلات بأسطوانات", "辊筒输送机"], { sure: ["roller conveyor", "gravity conveyor", "convoyeur a rouleaux", "convoyeurs a rouleaux"] }),
  type("screw", ["Screw conveyors", "Convoyeurs à vis", "ناقلات لولبية", "螺旋输送机"], { sure: ["screw conveyor", "auger conveyor", "convoyeur a vis", "convoyeurs a vis", "vis d'archimede"] }),
  type("rollers", ["Rollers & idlers", "Rouleaux", "أسطوانات الناقلات", "托辊"], { sure: ["conveyor roller", "idler", "rouleau de convoyeur", "rouleaux de convoyeur"], except: ["idler pulley"] }),
  type("lifting", ["Lifting & cranes", "Levage et grues", "الرفع والرافعات", "起重设备"], {
    sure: ["hoist", "crane", "winch", "forklift", "pallet truck", "scissor lift", "lifting equipment", "palan", "treuil", "pont roulant", "ponts roulants", "levage", "chariot elevateur", "chariots elevateurs"],
    except: ["john crane", "forklift part", "forklift spare part", "crane part", "crane spare part"],
  }),
];

const CUTTING_TOOLS: FilterNode[] = [
  type("inserts", ["Inserts", "Plaquettes", "لقم القطع", "刀片"], {
    terms: ["insert"],
    sure: ["metalworking insert", "carbide insert", "cutting insert", "turning insert", "milling insert", "indexable insert", "plaquette carbure", "plaquettes carbure"],
  }),
  type("drill-bits", ["Drill bits", "Forets", "لقم الثقب", "钻头"], { sure: ["drill bit", "twist drill", "step drill", "hole saw", "core bit", "foret"] }),
  type("end-mills", ["End mills & taps", "Fraises et tarauds", "أدوات التفريز واللولبة", "铣刀与丝锥"], { sure: ["end mill", "milling cutter", "reamer", "tap and die", "fraise carbure", "fraises carbure", "taraud"] }),
  type("saw-blades", ["Saw blades", "Lames de scie", "شفرات المنشار", "锯片"], { sure: ["saw blade", "bandsaw blade", "lame de scie", "lames de scie"] }),
  type("grinding-wheels", ["Grinding & cutting discs", "Meules et disques", "أقراص الجلخ والقطع", "磨轮与切割片"], {
    sure: [
      "grinding wheel", "grinding disc", "cutting disc", "cutting wheel", "flap disc", "abrasive disc", "diamond blade", "sanding disc", "sandpaper",
      "meule", "disque a tronconner", "disques a tronconner", "disque abrasif", "disques abrasifs",
    ],
  }),
  type("tool-holders", ["Tool holders & collets", "Porte-outils et pinces", "حوامل الأدوات", "刀柄与夹头"], { sure: ["tool holder", "toolholder", "collet", "drill chuck", "boring head", "tooling system", "porte outil", "porte outils"] }),
];

const SEALS: FilterNode[] = [
  type("mechanical", ["Mechanical seals", "Garnitures mécaniques", "موانع تسرب ميكانيكية", "机械密封"], { sure: ["mechanical seal", "pump seal", "garniture mecanique", "garnitures mecaniques"] }),
  type("oil-seals", ["Oil seals", "Joints à lèvre (spi)", "موانع تسرب الزيت", "油封"], { sure: ["oil seal", "shaft seal", "rotary seal", "joint spi", "joints spi", "joint a levre", "joints a levre"] }),
  type("o-rings", ["O-rings", "Joints toriques", "حلقات O", "O 形圈"], { sure: ["o ring", "oring", "joint torique", "joints toriques"] }),
  type("hydraulic", ["Hydraulic & piston seals", "Joints hydrauliques et de piston", "موانع تسرب هيدروليكية", "液压密封"], { sure: ["hydraulic seal", "piston seal", "rod seal", "wiper seal", "seal kit", "kit de joints"] }),
  type("gaskets", ["Gaskets", "Joints plats", "حشيات", "垫片"], { sure: ["gasket", "joint plat", "joints plats", "joint de bride", "joint de culasse"] }),
  type("strips", ["Seal strips", "Profilés d’étanchéité", "شرائط منع التسرب", "密封条"], { sure: ["seal strip", "sealing strip", "weatherstrip", "weather strip", "rubber strip"] }),
  // The plural only: "packing" alone is packaging.
  type("packings", ["Packings", "Tresses et garnitures", "حشوات الإحكام", "盘根"], { sure: ["gland packing", "braided packing", "packings", "presse etoupe"] }),
];

const FITTINGS: FilterNode[] = [
  type("elbows", ["Elbows", "Coudes", "أكواع", "弯头"], { sure: ["elbow", "coude"] }),
  type("tees", ["Tees", "Tés", "وصلات T", "三通"], { sure: ["tee"] }),
  type("reducers", ["Reducers", "Réductions", "مخفضات الأقطار", "异径管"], {
    // The plural names the fitting; most single "reducers" are gearboxes.
    sure: ["reducers", "pipe reducer", "concentric reducer", "eccentric reducer", "reduction concentrique", "reductions concentriques"],
    except: ["speed", "gear", "geared", "worm", "planetary", "cycloidal", "helical", "gearbox", "pressure", "noise"].map((kind) => `${kind} reducers`),
  }),
  type("caps", ["Caps", "Bouchons", "أغطية الأنابيب", "管帽"], { sure: ["pipe cap", "end cap"] }),
  type("flanges", ["Flanges", "Brides", "فلنجات", "法兰"], {
    sure: ["flanges", "pipe flange", "steel flange", "slip on flange", "weld neck flange", "welding neck flange", "blind flange", "threaded flange", "socket weld flange", "bride"],
  }),
  type("couplings", ["Couplings & unions", "Manchons et raccords union", "وصلات ربط الأنابيب", "管箍与活接"], {
    sure: ["pipe coupling", "tube coupling", "threaded coupling", "grooved coupling", "hose coupling", "quick coupling", "camlock", "pipe union", "pipe nipple", "manchon"],
  }),
  type("clamps", ["Hose & pipe clamps", "Colliers de serrage", "مشابك الخراطيم والأنابيب", "软管卡箍与管夹"], {
    sure: ["hose clamp", "pipe clamp", "tube clamp", "collier de serrage", "colliers de serrage"],
  }),
  type("stub-ends", ["Stub ends", "Collets à souder", "نهايات ملحومة", "翻边短节"], { sure: ["stub end", "collet a souder", "collets a souder"] }),
  type("sanitary", ["Sanitary", "Sanitaires", "صحية", "卫生级管件"], { terms: ["sanitary", "hygienic", "sanitaire"], sure: ["tri clamp", "triclamp"] }),
  type("hoses", ["Hoses", "Flexibles", "خراطيم", "软管"], { sure: ["hose", "flexible hydraulique", "flexibles hydrauliques"], except: ["hose clamp", "hose fitting"] }),
];

const SPRINGS: FilterNode[] = [
  type("compression", ["Compression", "De compression", "ضغط", "压缩弹簧"], { terms: ["compression"] }),
  type("tension", ["Extension", "De traction", "شد", "拉伸弹簧"], { terms: ["tension", "extension", "traction"] }),
  type("torsion", ["Torsion", "De torsion", "التواء", "扭转弹簧"], { terms: ["torsion"] }),
  type("gas", ["Gas springs", "À gaz", "غازية", "气弹簧"], { terms: ["a gaz"], sure: ["gas spring", "gas strut", "verin a gaz", "verins a gaz"] }),
  type("air", ["Air springs", "Pneumatiques", "هوائية", "空气弹簧"], { terms: ["pneumatique"], sure: ["air spring", "air suspension"] }),
  type("disc-wave", ["Disc & wave", "Rondelles ressorts", "قرصية وموجية", "碟形与波形弹簧"], { terms: ["disc", "wave"], sure: ["disc spring", "wave spring", "belleville"] }),
  type("leaf", ["Leaf", "À lames", "ورقية", "板弹簧"], { terms: ["leaf", "a lames"], sure: ["leaf spring"] }),
  type("conical", ["Conical", "Coniques", "مخروطية", "锥形弹簧"], { terms: ["conical", "conique"] }),
  type("spiral", ["Spiral & constant force", "Spiraux et à force constante", "حلزونية وثابتة القوة", "涡卷与恒力弹簧"], { terms: ["spiral", "constant force", "force constante"] }),
];

const SPARE_PARTS: FilterNode[] = [
  type("heavy-equipment", ["Heavy equipment", "Engins de chantier", "المعدات الثقيلة", "工程机械配件"], {
    terms: ["heavy equipment", "excavator", "bulldozer", "loader", "engins de chantier", "caterpillar", "komatsu"],
    sure: ["excavator part", "undercarriage", "track roller"],
  }),
  type("automotive", ["Automotive", "Automobile", "السيارات", "汽车配件"], {
    terms: ["auto", "car", "truck", "automobile"],
    sure: ["automotive", "auto part", "autopart", "autoparte", "car part", "truck part", "piece auto", "pieces auto"],
    except: ["for automotive", "automotive industry", "automotive grade"],
  }),
  type("driveline", ["Driveline & steering", "Transmission et direction", "نقل الحركة والتوجيه", "传动与转向系统"], {
    sure: ["driveline", "constant velocity joint", "cv joint", "steering", "drive shaft", "wheel hub", "axle", "essieu", "cardan"],
  }),
  type("engine", ["Engine & powertrain", "Moteur et groupe motopropulseur", "المحرك ومجموعة الدفع", "发动机与动力总成"], {
    sure: [
      "engine part", "engine component", "powertrain", "radiator cap", "radiator", "piston ring", "cylinder head", "turbocharger", "crankshaft", "camshaft", "fuel injector",
      "piece moteur", "pieces moteur",
    ],
  }),
  type("brakes", ["Brakes", "Freins", "المكابح", "制动系统"], {
    sure: ["brake", "frein"],
    except: ["press brake", "brakes and gearing", "industrial brake", "electromagnetic brake", "motor brake", "frein industriel", "freins industriels", "ecrou frein", "ecrous freins"],
  }),
  type("agricultural", ["Agricultural machinery", "Machines agricoles", "الآلات الزراعية", "农机配件"], {
    terms: ["agricultural", "agri", "tractor", "harvester", "agricole", "tracteur"],
    sure: ["agri part", "tractor part", "pto shaft"],
  }),
];

/* ------------------------------------ Chips ------------------------------------ */

export const PARTS: CategoryFilterTree = {
  id: "parts",
  category: "Industrial Parts",
  types: [
    // Most suppliers first: a long row shows only its first chips.
    type("automation", ["Automation & controls", "Automatismes et commande", "الأتمتة والتحكم", "自动化与控制"], {
      terms: ["automation", "automated", "automatisme", "automatisation"],
      // Makes machine tools.
      except: ["haas automation"],
    }, AUTOMATION),
    type("spare-parts", ["Vehicle & machinery parts", "Pièces pour véhicules et engins", "قطع غيار المركبات والآلات", "车辆与机械配件"], {
      terms: ["spare part", "aftermarket", "piece de rechange", "pieces de rechange", "piece detachee", "pieces detachees"],
    }, SPARE_PARTS),
    type("machinery", ["Industrial machinery", "Machines industrielles", "الآلات الصناعية", "工业机械"], {
      terms: ["machinery", "machine industrielle", "machines industrielles"],
      except: ["precision machinery", "machinery spare part", "machinery part", "fastener forming machinery"],
    }, MACHINERY),
    type("pumps", ["Pumps", "Pompes", "المضخات", "泵"], {
      terms: ["pump", "pumping", "pompe"],
      except: [
        "heat pump", "pompe a chaleur", "pompes a chaleur",
        // Something made for a pump.
        "for water pump", "for pump", "pour pompe", "pump seal", "pump part", "pump spare part", "pump impeller",
      ],
    }, PUMPS),
    type("valves", ["Valves", "Vannes et robinetterie", "الصمامات", "阀门"], { terms: ["valve", "vanne", "robinetterie", "robinet", "clapet", "soupape"] }, VALVES),
    type("power-transmission", ["Power transmission", "Transmission de puissance", "نقل القدرة", "动力传动"], {
      terms: ["power transmission", "industrial drive system", "transmission de puissance", "transmission mecanique"],
    }, POWER_TRANSMISSION),
    type("linear-motion", ["Linear motion", "Guidage linéaire", "الحركة الخطية", "直线运动"], {
      terms: ["linear", "lineaire"],
      except: ["linear motor", "linear measuring", "linear encoder", "linear scale", "moteur lineaire", "moteurs lineaires"],
    }, LINEAR_MOTION),
    type("sensors", ["Sensors & measurement", "Capteurs et mesure", "المستشعرات وأجهزة القياس", "传感器与测量"], {
      terms: ["sensor", "capteur", "detecteur", "transmitter", "measurement", "measuring"],
    }, SENSORS),
    type("motors-drives", ["Electric motors & drives", "Moteurs électriques et variateurs", "المحركات الكهربائية ومغيرات السرعة", "电机与驱动"], {
      terms: ["motor", "drive", "servo", "moteur electrique", "moteurs electriques"],
      except: [
        "hydraulic motor", "pumps motor", "air motor", "pneumatic motor", "motor brake", "drive belt", "drive chain", "drive shaft", "drive system", "drive component", "magnetic drive",
        "belt drive", "chain drive", "worm drive", "servo valve", "servo turret", "servo press", "servo punch", "for servo motor", "for stepper motor", "for electric motor", "for motor",
      ],
    }, MOTORS_DRIVES),
    type("bearings", ["Bearings", "Roulements et paliers", "المحامل", "轴承"], {
      terms: ["bearing", "roulement", "palier"],
      except: ["linear bearing", "linear ball bearing", "linear motion bearing", "roulement lineaire", "roulements lineaires", "bearing steel"],
    }, BEARINGS),
    type("machine-tools", ["Machine tools", "Machines-outils", "آلات التشغيل", "机床"], {
      terms: ["machine tool", "cnc machine", "drill press", "drilling machine", "machine outil", "machines outils", "perceuse a colonne"],
      except: ["rock drilling machine"],
    }, MACHINE_TOOLS),
    type("hydraulics", ["Hydraulics", "Hydraulique", "الهيدروليك", "液压"], {
      terms: ["hydraulic", "electrohydraulic", "fluid power", "hydraulique", "hydraulik"],
      except: ["hydraulic press", "presse hydraulique", "presses hydrauliques", "presse plieuse hydraulique", "presses plieuses hydrauliques"],
    }, HYDRAULICS),
    type("fasteners", ["Fasteners", "Visserie et fixations", "المثبتات والبراغي", "紧固件"], {
      terms: ["fastener", "fastening", "bolted joint", "visserie", "boulonnerie"],
      except: ["fastener forming"],
    }, FASTENERS),
    type("conveyors", ["Conveyors & handling", "Convoyeurs et manutention", "السيور الناقلة والمناولة", "输送与搬运"], {
      terms: ["conveyor", "material handling", "convoyeur", "manutention"],
      except: ["conveyor chain"],
    }, CONVEYORS),
    type("pneumatics", ["Pneumatics", "Pneumatique", "الأنظمة الهوائية", "气动"], {
      terms: ["pneumatic", "pneumatique", "druckluft"],
      except: [
        "ressort pneumatique", "ressorts pneumatiques", "pneumatic conveyor",
        // A pipe valve moved by air.
        "pneumatic actuator", "pneumatic actuated", "pneumatically actuated", ...["ball", "butterfly", "gate", "globe", "control"].map((kind) => `pneumatic ${kind} valve`),
      ],
    }, PNEUMATICS),
    type("compressors", ["Compressors & compressed air", "Compresseurs et air comprimé", "الضواغط والهواء المضغوط", "压缩机与压缩空气"], {
      terms: ["compressor", "compressed air", "compression package", "compresseur", "air comprime"],
    }, COMPRESSORS),
    type("custom-parts", ["Castings, forgings & machined parts", "Pièces moulées, forgées et usinées", "قطع مصبوبة ومطروقة ومشغولة", "铸造、锻造与机加工件"], {
      terms: ["custom part", "custom metal part", "fabrication", "piece sur plan", "pieces sur plan", "piece sur mesure", "pieces sur mesure"],
      except: ["sheet metal fabrication machine", "sheet metal fabrication system"],
    }, [
      ...FABRICATION,
      type("plastic-molding", ["Plastic molding", "Injection plastique", "حقن البلاستيك", "塑料注塑"], {
        sure: ["injection molding", "injection moulding", "injection molded", "injection moulded", "plastic molding", "vacuum casting", "injection plastique"],
        except: ["injection molding machine", "injection moulding machine", "metal injection molding"],
      }),
      type("powder-metal", ["Powder metal", "Métallurgie des poudres", "ميتالورجيا المساحيق", "粉末冶金"], { sure: ["powder metal", "powder metallurgy", "sintered part", "metal injection molding", "metallurgie des poudres"] }),
    ]),
    type("fittings", ["Fittings, flanges & hoses", "Raccords, brides et flexibles", "الوصلات والفلنجات والخراطيم", "管件、法兰与软管"], {
      terms: ["fitting", "raccord"],
      except: ["automation fitting", "pneumatic fitting", "push in fitting", "raccord pneumatique", "raccords pneumatiques"],
    }, FITTINGS),
    type("cutting-tools", ["Cutting tools & tool holders", "Outils coupants et porte-outils", "أدوات القطع وحواملها", "刀具与刀柄"], {
      terms: ["cutting tool", "outil coupant", "outils coupants", "outil de coupe", "outils de coupe"],
    }, CUTTING_TOOLS),
    type("seals", ["Seals & gaskets", "Joints et étanchéité", "موانع التسرب والحشيات", "密封件"], {
      terms: ["seal", "etancheite"],
      // A part of a valve or of a bearing.
      except: ["soft seal", "hard seal", "metal seal", "resilient seal", "rubber seal bearing", "seal bearing", "seal ball bearing"],
    }, SEALS),
    type("springs", ["Springs", "Ressorts", "النوابض", "弹簧"], {
      terms: ["spring", "ressort"],
      except: ["spring clamp", "spring washer", "spring steel", "spring pin", "spring loaded", "spring coupling", "spring return", "spring check", "acier a ressort"],
    }, SPRINGS),
  ],
  attributes: [
    { id: "bearing-number", under: ["bearings"], values: [...BALL_BEARINGS, ...TAPER_BEARINGS] },
    { id: "bearing-unit", under: ["bearings/mounted"], values: BEARING_UNITS },
    {
      id: "bearing-seal",
      under: ["bearings"],
      values: [
        value("2rs", ["2RS (rubber seal)", "2RS (joint caoutchouc)", "2RS (سدادة مطاطية)", "2RS（橡胶密封）"], ["2rs", "2rs1", "ddu", "llu", "rubber seal", "rubber sealed", ...BALL_BEARINGS.flatMap((b) => [`${b.id}2rs`, `${b.id}ddu`, `${b.id}llu`])]),
        value("zz", ["ZZ (metal shield)", "ZZ (flasque métallique)", "ZZ (غطاء معدني)", "ZZ（金属防尘盖）"], ["zz", "2z", "shielded", ...BALL_BEARINGS.flatMap((b) => [`${b.id}zz`, `${b.id}2z`])]),
        value("open", ["Open (no seal)", "Ouvert (sans joint)", "مفتوح (بدون سدادة)", "开放式（无密封）"], ["open"]),
      ],
    },
    {
      id: "bearing-precision",
      under: ["bearings"],
      values: [
        value("c3", ["C3 clearance", "Jeu C3", "خلوص C3", "C3 游隙"], ["c3"]),
        ...coded(["# precision", "Précision #", "دقة #", "# 精度"], "P0", "P6", "P5", "P4"),
      ],
    },
    {
      id: "bearing-rows",
      under: ["bearings"],
      values: [
        value("single", ["Single row", "Une rangée", "صف واحد", "单列"], ["single row", "une rangee"]),
        value("double", ["Double row", "Deux rangées", "صفان", "双列"], ["double row", "deux rangees"]),
      ],
    },
    {
      id: "bearing-sizes",
      under: ["bearings"],
      values: [
        value("inch", ["Inch sizes", "Cotes en pouces", "مقاسات بالبوصة", "英制尺寸"], ["inch", "imperial", "pouce"]),
        value("metric", ["Metric sizes", "Cotes métriques", "مقاسات مترية", "公制尺寸"], ["metric", "metrique"]),
      ],
    },
    {
      id: "fastener-standard",
      under: ["fasteners"],
      values: [
        ...norms("DIN", "125", "127", "471", "472", "603", "912", "931", "933", "934", "975", "976", "985", "6921", "7504", "7985", "7991"),
        ...norms("ISO", "4014", "4017", "4032", "4762", "7380"),
        ...norms("GB", "812", "845", "846", "5782", "5783", "6170"),
        ...norms("ASTM", "A193", "A194", "A307", "A325", "A490"),
      ],
    },
    {
      id: "fastener-class",
      under: ["fasteners"],
      values: [
        ...["4.8", "8.8", "10.9", "12.9", "A2-70", "A4-70", "A4-80"].map((n) => value(n.toLowerCase(), [`Class ${n}`, `Classe ${n}`, `فئة ${n}`, `${n} 级`], [n])),
        ...["5", "8"].map((n) => value(`grade-${n}`, [`Grade ${n} (SAE)`, `Grade ${n} (SAE)`, `درجة ${n} (SAE)`, `${n} 级（SAE）`], [`grade ${n}`, `gr ${n}`])),
        value("high-strength", ["High strength", "Haute résistance", "مقاومة عالية", "高强度"], ["high strength", "high tensile", "haute resistance"]),
      ],
    },
    {
      id: "bolt",
      under: ["fasteners/bolts"],
      values: [
        value("hex", ["Hex bolts", "À tête hexagonale", "براغي سداسية", "六角螺栓"], ["hex", "hexagon", "hexagonal", "din 933", "din933", "din 931", "din931", "vis th"]),
        value("flange", ["Flange bolts", "À embase", "براغي بشفة", "法兰面螺栓"], ["flange bolt", "din 6921", "din6921"]),
        value("carriage", ["Carriage bolts", "À collet carré", "براغي عربات", "马车螺栓"], ["carriage bolt", "din 603", "din603"]),
        value("eye", ["Eye bolts", "Anneaux de levage", "براغي بحلقة", "吊环螺栓"], ["eye bolt", "eyebolt", "anneau de levage", "anneaux de levage"]),
        value("u", ["U-bolts", "Étriers", "براغي على شكل U", "U 型螺栓"], ["u bolt", "etrier"]),
      ],
    },
    {
      id: "screw",
      under: ["fasteners/screws"],
      values: [
        value("self-tapping", ["Self-tapping", "Autotaraudeuses", "ذاتية التسنين", "自攻螺钉"], ["self tapping", "tapping screw", "autotaraudeuse"]),
        value("self-drilling", ["Self-drilling", "Autoperceuses", "ذاتية الثقب", "自钻螺钉"], ["self drilling", "tek screw", "autoperceuse"]),
        value("machine", ["Machine screws", "À métaux", "براغي آلات", "机螺钉"], ["machine screw", "vis a metaux"]),
        value("wood", ["Wood & chipboard", "À bois et aggloméré", "للخشب", "木螺钉"], ["wood screw", "chipboard", "vis a bois"]),
        value("drywall", ["Drywall", "Pour plaque de plâtre", "لألواح الجبس", "石膏板螺钉"], ["drywall", "plaque de platre"]),
        value("socket", ["Socket cap", "À six pans creux", "رأس بسداسي داخلي", "内六角螺钉"], ["socket cap", "socket head", "allen", "din 912", "din912", "six pans creux", "chc"]),
        value("set", ["Set screws", "Sans tête", "بدون رأس", "紧定螺钉"], ["set screw", "grub screw"]),
      ],
    },
    {
      id: "anchor",
      under: ["fasteners/anchors"],
      values: [
        value("wedge", ["Wedge anchors", "Goujons d’ancrage", "مثبتات إسفينية", "楔形锚栓"], ["wedge", "through bolt", "goujon"]),
        value("sleeve", ["Sleeve anchors", "Chevilles à douille", "مثبتات بغلاف", "套管锚栓"], ["sleeve"]),
        value("drop-in", ["Drop-in anchors", "Chevilles à frapper", "مثبتات تُدق للداخل", "内迫式锚栓"], ["drop in"]),
        value("chemical", ["Chemical anchors", "Scellement chimique", "مثبتات كيميائية", "化学锚栓"], ["chemical", "resin", "scellement chimique"]),
        value("drywall", ["Drywall anchors", "Chevilles pour plaque de plâtre", "مثبتات لألواح الجبس", "石膏板锚栓"], ["drywall", "hollow wall", "molly"]),
      ],
    },
    {
      id: "head",
      under: ["fasteners/screws", "fasteners/bolts"],
      values: [
        value("countersunk", ["Countersunk head", "Tête fraisée", "رأس غاطس", "沉头"], ["countersunk", "csk", "flat head", "tete fraisee"]),
        value("pan", ["Pan head", "Tête cylindrique large", "رأس مقبب", "盘头"], ["pan head"]),
        value("button", ["Button head", "Tête bombée", "رأس زر", "圆头"], ["button head", "tete bombee"]),
        value("truss", ["Truss head", "Tête large plate", "رأس عريض", "大扁头"], ["truss head"]),
      ],
    },
    {
      id: "driver",
      under: ["fasteners/screws", "fasteners/bolts"],
      values: [
        value("phillips", ["Phillips drive", "Empreinte cruciforme", "تجويف متصالب", "十字槽"], ["phillips", "cruciforme"]),
        value("torx", ["Torx drive", "Empreinte Torx", "تجويف توركس", "梅花槽"], ["torx", "six lobe"]),
        value("slotted", ["Slotted", "Fendue", "مشقوق", "一字槽"], ["slotted", "fendue"]),
      ],
    },
    {
      id: "thread",
      under: ["fasteners"],
      values: [
        value("full", ["Fully threaded", "Filetage total", "ملولب بالكامل", "全螺纹"], ["fully threaded", "full thread", "filetage total"]),
        value("fine", ["Fine thread", "Pas fin", "سن ناعم", "细牙"], ["fine thread", "pas fin"]),
        value("coarse", ["Coarse thread", "Pas gros", "سن خشن", "粗牙"], ["coarse thread", "pas gros"]),
        value("unc", "UNC", ["unc"]),
        value("unf", "UNF", ["unf"]),
      ],
    },
    {
      id: "thread-size",
      under: ["fasteners", "sensors"],
      values: apart([
        ...["M2", "M2.5", "M3", "M4", "M5", "M6", "M8", "M10", "M12", "M14", "M16", "M18", "M20", "M24", "M30"].map((name) => grade(name)),
        ...["1/4", "5/16", "3/8", "1/2", "5/8", "3/4"].map((n) => value(n.replace("/", "-"), `${n} in`, [`${n} in`, `${n} inch`, `${n}inch`, `${n}"`])),
      ]),
    },
    {
      id: "phase",
      under: ["motors-drives", "pumps", "compressors", "machine-tools", "machinery", "conveyors"],
      values: PHASES,
    },
    {
      id: "voltage",
      under: ["motors-drives", "pumps", "compressors", "automation", "sensors", "hydraulics", "pneumatics", "valves", "machine-tools", "machinery", "conveyors"],
      values: [volts("5", "5"), volts("12", "12"), volts("24", "24"), volts("36", "36"), volts("48", "48"), volts("110–120", "110", "115", "120"), volts("220–240", "220", "230", "240"), volts("380–415", "380", "400", "415"), volts("440–480", "440", "460", "480")],
    },
    {
      id: "power",
      under: ["motors-drives", "pumps", "compressors", "power-transmission/gearboxes"],
      values: POWER_CLASSES,
    },
    {
      id: "motor-speed",
      under: ["motors-drives"],
      values: [
        value("2-pole", ["2 poles (3000 rpm)", "2 pôles (3000 tr/min)", "قطبان (3000 دورة/دقيقة)", "2 极（3000 转/分）"], ["2 pole", "2pole", "2800rpm", "2800 rpm", "3000rpm", "3000 rpm"]),
        value("4-pole", ["4 poles (1500 rpm)", "4 pôles (1500 tr/min)", "4 أقطاب (1500 دورة/دقيقة)", "4 极（1500 转/分）"], ["4 pole", "4pole", "1400rpm", "1400 rpm", "1500rpm", "1500 rpm"]),
        value("6-pole", ["6 poles (1000 rpm)", "6 pôles (1000 tr/min)", "6 أقطاب (1000 دورة/دقيقة)", "6 极（1000 转/分）"], ["6 pole", "6pole", "1000rpm", "1000 rpm"]),
      ],
    },
    {
      id: "efficiency",
      under: ["motors-drives", "pumps", "compressors"],
      values: [["IE1", "ye1"], ["IE2", "ye2"], ["IE3", "ye3"], ["IE4", "ye4"], ["IE5", "ye5"]].map(([name, ...more]) =>
        value(name!.toLowerCase(), [`${name} efficiency`, `Rendement ${name}`, `كفاءة ${name}`, `${name} 能效`], [name!, ...more]),
      ),
    },
    {
      id: "protection",
      under: ["motors-drives", "sensors", "automation", "pumps"],
      values: ipRatings("IP20", "IP54", "IP55", "IP65", "IP67", "IP68"),
    },
    { id: "motor-frame", under: ["motors-drives"], values: ["8", "11", "14", "17", "23", "24", "34"].map((n) => value(`nema-${n}`, `NEMA ${n}`, [`nema ${n}`, `nema${n}`])) },
    {
      id: "stepper-build",
      under: ["motors-drives/stepper"],
      values: [
        value("closed-loop", ["Closed loop", "Boucle fermée", "حلقة مغلقة", "闭环"], ["closed loop", "boucle fermee"]),
        value("hybrid", ["Hybrid", "Hybride", "هجين", "混合式"], ["hybrid", "hybride"]),
        value("geared", ["With gearbox", "Avec réducteur", "مع علبة تروس", "带减速箱"], ["gearbox", "geared", "planetary"]),
      ],
    },
    {
      id: "gear",
      under: ["power-transmission/gearboxes", "power-transmission/gears-sprockets", "motors-drives/gear-motors"],
      values: [
        value("worm", ["Worm gear", "À vis sans fin", "ترس دودي", "蜗轮蜗杆"], ["worm", "nmrv", "vis sans fin", ...["030", "040", "050", "063", "075", "090", "110"].map((n) => `nmrv${n}`)]),
        value("helical", ["Helical gear", "Hélicoïdal", "ترس حلزوني", "斜齿轮"], ["helical", "helicoidal"]),
        value("planetary", ["Planetary gear", "Planétaire", "ترس كوكبي", "行星齿轮"], ["planetary", "planetaire", "epicycloidal", "plf", "ple"]),
        value("bevel", ["Bevel gear", "Conique", "ترس مخروطي", "锥齿轮"], ["bevel", "couple conique"]),
        value("spur", ["Spur gear", "À denture droite", "ترس عدل", "直齿轮"], ["spur", "denture droite"]),
        value("cycloidal", ["Cycloidal", "Cycloïdal", "سيكلويدي", "摆线"], ["cycloidal"]),
        value("harmonic", ["Harmonic drive", "Harmonique", "توافقي", "谐波"], ["harmonic", "strain wave"]),
      ],
    },
    { id: "ratio", under: ["power-transmission/gearboxes", "motors-drives/gear-motors"], values: ["3", "5", "10", "20", "30", "40", "50", "60", "100"].map((n) => value(n, [`Ratio ${n}:1`, `Rapport ${n}:1`, `نسبة ${n}:1`, `速比 ${n}:1`], [`${n}:1`, `1:${n}`])) },
    {
      id: "belt",
      under: ["power-transmission/belts"],
      values: [
        value("v", ["V-belts", "Trapézoïdales", "سيور V", "V 带"], ["v-belt", "trapezoidale"]),
        value("timing", ["Timing belts", "Crantées", "سيور توقيت", "同步带"], ["timing", "synchronous", "crantee"]),
        value("ribbed", ["Ribbed (poly-V)", "Striées (poly-V)", "مضلعة (poly-V)", "多楔带"], ["ribbed", "poly v", "striee", ...["3", "4", "5", "6", "7", "8", "10", "12"].map((n) => `${n}pk`)]),
        value("flat", ["Flat belts", "Plates", "سيور مسطحة", "平带"], ["flat belt", "courroie plate", "courroies plates"]),
      ],
    },
    { id: "belt-profile", under: ["power-transmission/belts"], values: ["3PK", "4PK", "5PK", "6PK", "7PK", "8PK", "10PK", "12PK", "SPA", "SPB", "SPZ", "3V", "5V", "8V", "3M", "5M", "8M", "14M", "T5", "T10", "XL"].map((name) => grade(name)) },
    {
      id: "chain",
      under: ["power-transmission/chains"],
      values: [
        value("roller", ["Roller chain", "À rouleaux", "سلسلة دحاريج", "滚子链"], ["roller chain", "a rouleaux"]),
        value("leaf", ["Leaf chain", "À mailles jointives", "سلسلة صفائحية", "板式链"], ["leaf chain"]),
        value("conveyor", ["Conveyor chain", "De convoyeur", "سلسلة ناقلات", "输送链"], ["conveyor chain", "chaine de convoyeur"]),
        value("duplex", ["Double strand", "Double rang", "صف مزدوج", "双排链"], ["double strand", "duplex"]),
      ],
    },
    { id: "chain-size", under: ["power-transmission/chains"], values: ["08B", "10A", "10B", "12A", "12B", "16A", "16B", "20B", "24B", "420", "428", "520", "525", "530"].map((name) => value(name.toLowerCase(), name, [name])) },
    {
      id: "coupling",
      under: ["power-transmission/couplings"],
      values: [
        value("jaw", ["Jaw / spider", "À étoile", "فكية مع نجمة مطاطية", "梅花联轴器"], ["jaw", "spider", "a etoile"]),
        value("gear", ["Gear coupling", "À denture", "وصلة مسننة", "齿式联轴器"], ["gear coupling"]),
        value("disc", ["Disc / diaphragm", "À lamelles", "قرصية / غشائية", "膜片联轴器"], ["disc", "diaphragm", "a lamelles"]),
        value("bellows", ["Bellows", "À soufflet", "منفاخية", "波纹管联轴器"], ["bellows", "soufflet"]),
        value("oldham", ["Oldham", "Oldham", "أولدهام", "十字滑块联轴器"], ["oldham"]),
        value("universal", ["Universal joint", "Joint de cardan", "وصلة كاردان", "万向联轴器"], ["universal joint", "cardan"]),
        value("flexible", ["Flexible", "Élastique", "مرنة", "弹性联轴器"], ["flexible", "elastique"]),
        value("rigid", ["Rigid", "Rigide", "صلبة", "刚性联轴器"], ["rigid", "rigide"]),
      ],
    },
    {
      id: "pump-drive",
      under: ["pumps"],
      values: [
        value("diesel", ["Diesel engine", "Moteur diesel", "محرك ديزل", "柴油机驱动"], ["diesel"]),
        value("petrol", ["Gasoline engine", "Moteur essence", "محرك بنزين", "汽油机驱动"], ["gasoline", "petrol", "essence"]),
        value("electric", ["Electric motor", "Moteur électrique", "محرك كهربائي", "电动"], ["electric", "electrique", "electropompe"]),
        value("manual", ["Hand-operated", "Manuelle", "يدوية", "手动"], ["hand pump", "manual", "manuelle"]),
      ],
    },
    {
      id: "pump-build",
      under: ["pumps", "machine-tools", "power-transmission/gearboxes"],
      values: [
        value("horizontal", ["Horizontal", "Horizontal", "أفقي", "卧式"], ["horizontal", "horizontale"]),
        value("vertical", ["Vertical", "Vertical", "عمودي", "立式"], ["vertical", "verticale"]),
      ],
    },
    {
      id: "pump-stage",
      under: ["pumps"],
      values: [
        value("single", ["Single-stage", "Monocellulaire", "مرحلة واحدة", "单级"], ["single stage", "monocellulaire"]),
        value("booster", ["Booster", "Surpresseur", "تعزيز الضغط", "增压"], ["booster", "surpresseur"]),
        value("high-flow", ["High flow", "Grand débit", "تدفق عالٍ", "大流量"], ["high flow", "large flow", "grand debit"]),
      ],
    },
    {
      id: "ball-mounting",
      under: ["valves/ball"],
      values: BALL_MOUNTINGS,
    },
    { id: "flange-type", under: ["fittings/flanges"], values: FLANGE_TYPES },
    {
      id: "seat",
      under: ["valves"],
      values: SEATS,
    },
    {
      id: "connection",
      under: ["valves", "fittings", "pumps"],
      values: CONNECTIONS,
    },
    {
      id: "operation",
      under: ["valves"],
      values: OPERATIONS,
    },
    {
      id: "pressure-class",
      under: ["valves", "fittings"],
      values: PRESSURE_CLASSES,
    },
    {
      id: "bore",
      under: ["valves", "fittings"],
      values: BORES,
    },
    {
      id: "valve-standard",
      under: ["valves", "fittings"],
      values: VALVE_STANDARDS,
    },
    { id: "casting-grade", under: ["valves", "pumps"], values: CASTING_GRADES },
    {
      id: "ways",
      under: ["valves", "hydraulics/valves", "pneumatics/valves"],
      values: WAYS,
    },
    {
      id: "valve-function",
      under: ["hydraulics/valves", "pneumatics/valves"],
      values: [
        value("directional", ["Directional", "De direction", "توجيهي", "换向"], ["directional", "de direction"]),
        value("cartridge", ["Cartridge", "À cartouche", "خرطوشي", "插装式"], ["cartridge", "a cartouche"]),
        value("servo", ["Servo", "Servovalve", "سيرفو", "伺服"], ["servo", "servovalve"]),
        value("proportional", ["Proportional", "Proportionnel", "تناسبي", "比例式"], ["proportional", "proportionnel"]),
        value("relief", ["Pressure relief", "Limiteur de pression", "تنفيس الضغط", "溢流"], ["relief", "limiteur de pression"]),
        value("solenoid", ["Solenoid-operated", "À commande électrique", "تشغيل كهرومغناطيسي", "电磁式"], ["solenoid", "electrodistributeur"]),
      ],
    },
    {
      id: "cylinder",
      under: ["hydraulics/cylinders", "pneumatics/cylinders"],
      values: [
        value("double-acting", ["Double-acting", "Double effet", "مزدوج التأثير", "双作用"], ["double acting", "double effet"]),
        value("single-acting", ["Single-acting", "Simple effet", "أحادي التأثير", "单作用"], ["single acting", "simple effet"]),
        value("telescopic", ["Telescopic", "Télescopique", "تلسكوبي", "多级伸缩"], ["telescopic", "multi stage", "telescopique"]),
        value("tie-rod", ["Tie-rod", "À tirants", "بقضبان ربط", "拉杆式"], ["tie rod", "a tirants"]),
      ],
    },
    {
      id: "pump-type",
      under: ["hydraulics/pumps", "pumps"],
      values: [
        value("piston", ["Piston pump", "À pistons", "مضخة مكبسية", "柱塞泵"], ["piston", "a pistons", "plunger"]),
        value("gear", ["Gear pump", "À engrenages", "مضخة تروس", "齿轮泵"], ["gear pump", "a engrenages"]),
        value("vane", ["Vane pump", "À palettes", "مضخة ريشية", "叶片泵"], ["vane", "a palettes"]),
        value("screw", ["Screw pump", "À vis", "مضخة لولبية", "螺杆泵"], ["screw pump", "progressive cavity", "pompe a vis"]),
      ],
    },
    { id: "hydraulic-series", under: ["hydraulics"], values: [...HYDRAULIC_PUMP_SERIES, ...HYDRAULIC_VALVE_SERIES] },
    {
      id: "machine",
      under: ["hydraulics", "spare-parts"],
      values: [
        value("excavator", ["For excavators", "Pour pelles", "للحفارات", "挖掘机用"], ["excavator", "pelleteuse", "pelle hydraulique"]),
        value("loader", ["For loaders", "Pour chargeuses", "للودرات", "装载机用"], ["loader", "chargeuse"]),
        value("forklift", ["For forklifts", "Pour chariots élévateurs", "للرافعات الشوكية", "叉车用"], ["forklift", "chariot elevateur"]),
        value("dump-truck", ["For dump trucks", "Pour bennes", "للشاحنات القلابة", "自卸车用"], ["dump truck", "tipper", "benne"]),
        value("tractor", ["For tractors", "Pour tracteurs", "للجرارات", "拖拉机用"], ["tractor", "tracteur"]),
      ],
    },
    {
      id: "compressor-build",
      under: ["compressors"],
      values: [
        value("oil-free", ["Oil-free", "Sans huile", "بدون زيت", "无油"], ["oil free", "oilless", "sans huile"]),
        value("variable-speed", ["Variable speed", "Vitesse variable", "سرعة متغيرة", "变频"], ["variable speed", "vsd", "inverter", "permanent magnet", "vitesse variable"]),
        value("portable", ["Portable", "Mobile", "متنقل", "移动式"], ["portable", "mobile"]),
        value("diesel", ["Diesel engine", "Moteur diesel", "محرك ديزل", "柴油机驱动"], ["diesel"]),
      ],
    },
    { id: "working-pressure", under: ["compressors"], values: ["7", "8", "10", "12", "13", "16", "30"].map((n) => value(n, `${n} bar`, [`${n}bar`, `${n} bar`])) },
    {
      id: "conveyor-build",
      under: ["conveyors"],
      values: [
        value("modular", ["Modular", "Modulaire", "نمطي", "模块式"], ["modular", "modulaire"]),
        value("inclined", ["Inclined", "Incliné", "مائل", "倾斜式"], ["inclined", "incline"]),
        value("portable", ["Portable", "Mobile", "متنقل", "移动式"], ["portable", "mobile"]),
        value("lightweight", ["Lightweight", "Légers", "خفيف", "轻型"], ["lightweight", "light duty", "leger"]),
      ],
    },
    {
      id: "control",
      under: ["machine-tools", "machinery"],
      values: [
        value("cnc", ["CNC", "Commande numérique (CNC)", "تحكم رقمي (CNC)", "数控（CNC）"], ["cnc", "commande numerique"]),
        value("automatic", ["Automatic", "Automatique", "أوتوماتيكي", "全自动"], ["automatic", "fully automatic", "automatique"], ["semi automatic", "semi automatique"]),
        value("semi-automatic", ["Semi-automatic", "Semi-automatique", "نصف أوتوماتيكي", "半自动"], ["semi automatic", "semi automatique"]),
        value("manual", ["Manual", "Manuel", "يدوي", "手动"], ["manual", "manuel", "manuelle"]),
        value("used", ["Second-hand", "Occasion", "مستعمل", "二手"], ["used", "second hand", "refurbished", "occasion"]),
      ],
    },
    { id: "axes", under: ["machine-tools", "custom-parts"], values: ["3", "4", "5"].map((n) => value(n, [`${n}-axis`, `${n} axes`, `${n} محاور`, `${n} 轴`], [`${n} axis`, `${n}axis`, `${n} axes`])) },
    { id: "tool-holder", under: ["cutting-tools", "machine-tools"], values: ["BT30", "BT40", "BT50", "CAT40", "CAT50", "SK40", "ISO30", "HSK50A", "HSK63A", "R8", "ER8", "ER11", "ER16", "ER20", "ER25", "ER32", "ER40", "ER50"].map((name) => grade(name)) },
    {
      id: "cuts",
      under: ["cutting-tools"],
      values: [
        value("metal", ["For metal", "Pour métaux", "للمعادن", "金属用"], ["metal", "metalworking", "steel cutting", "metaux"]),
        value("wood", ["For wood", "Pour bois", "للخشب", "木工用"], ["wood", "woodworking", "bois"]),
        value("concrete", ["For concrete & masonry", "Pour béton et maçonnerie", "للخرسانة والبناء", "混凝土与砖石用"], ["concrete", "masonry", "beton", "maconnerie"]),
      ],
    },
    {
      id: "sensing",
      under: ["sensors"],
      values: [
        value("photoelectric", ["Photoelectric", "Photoélectrique", "كهروضوئي", "光电式"], ["photoelectric", "optical", "photoelectrique"]),
        value("inductive", ["Inductive", "Inductif", "حثي", "电感式"], ["inductive", "inductif"]),
        value("capacitive", ["Capacitive", "Capacitif", "سعوي", "电容式"], ["capacitive", "capacitif"]),
        value("ultrasonic", ["Ultrasonic", "Ultrasons", "فوق صوتي", "超声波"], ["ultrasonic", "ultrason"]),
        value("magnetic", ["Magnetic", "Magnétique", "مغناطيسي", "磁性"], ["magnetic", "magnetique", "hall"]),
        value("infrared", ["Infrared", "Infrarouge", "أشعة تحت حمراء", "红外"], ["infrared", "infrarouge"]),
        value("fiber-optic", ["Fiber optic", "Fibre optique", "ألياف ضوئية", "光纤"], ["fiber optic", "fibre optic", "fibre optique"]),
        value("temperature", ["Temperature", "Température", "درجة الحرارة", "温度"], ["temperature", "thermocouple", "pt100"], ["high temperature", "haute temperature"]),
        value("pressure", ["Pressure", "Pression", "الضغط", "压力"], ["pressure", "pression"], ["high pressure", "haute pression"]),
        value("level", ["Level", "Niveau", "المستوى", "液位"], ["level", "niveau"]),
        value("gas", ["Gas", "Gaz", "الغاز", "气体"], ["gas", "gaz"]),
      ],
    },
    {
      id: "signal",
      under: ["sensors", "automation"],
      values: [
        value("npn", "NPN", ["npn"]), value("pnp", "PNP", ["pnp"]),
        value("no", ["Normally open (NO)", "Normalement ouvert (NO)", "مفتوح عادةً (NO)", "常开（NO）"], ["normally open", "normalement ouvert"]),
        value("nc", ["Normally closed (NC)", "Normalement fermé (NC)", "مغلق عادةً (NC)", "常闭（NC）"], ["normally closed", "normalement ferme"]),
      ],
    },
    {
      id: "communication",
      under: ["automation", "sensors", "motors-drives"],
      values: [
        ["IO-Link"], ["EtherCAT"], ["Ethernet", "ethernet/ip"], ["Profinet"], ["Profibus"], ["Modbus"], ["CAN bus", "canopen", "can bus"], ["CC-Link"], ["RS485"], ["RS232"], ["USB"],
      ].map(([name, ...more]) => value(name!.toLowerCase().replace(" ", "-"), name!, [name!, ...more])),
    },
    {
      id: "linear-series",
      under: ["linear-motion"],
      values: [
        value("hgh", "HGH / HGW", ["hgh", "hgw", ...["15", "20", "25", "30", "35"].flatMap((n) => [`hgh${n}`, `hgw${n}`, `hgr${n}`, `hgh${n}ca`, `hgw${n}cc`])]),
        value("mgn", "MGN", ["mgn", ...["7", "9", "12", "15"].flatMap((n) => [`mgn${n}`, `mgn${n}h`, `mgn${n}c`])]),
        value("lm-uu", "LM..UU", ["6", "8", "10", "12", "16", "20", "25", "30"].map((n) => `lm${n}uu`)),
        value("lmf", "LMF / LMK / LMH", ["lmf", "lmk", "lmh"].flatMap((name) => [name, ...["6", "8", "10", "12", "16", "20", "25", "30"].map((n) => `${name}${n}uu`)])),
        value("sbr", "SBR", ["sbr", ...["10", "12", "16", "20", "25", "30"].flatMap((n) => [`sbr${n}`, `sbr${n}uu`])]),
        value("sfu", "SFU", ["sfu", ...["1204", "1605", "1610", "2005", "2505", "2510", "3205"].map((n) => `sfu${n}`)]),
      ],
    },
    { id: "tolerance", under: ["custom-parts"], values: TOLERANCES },
    { id: "drawing", under: ["custom-parts"], values: DRAWINGS },
    { id: "aluminum-grade", under: ["custom-parts"], values: ["2024", "6061", "6063", "7075", "A356", "A360", "A380", "ADC12"].map((n) => value(n.toLowerCase(), `Al ${n}`, [n])) },
    {
      id: "certification",
      under: ["custom-parts", "bearings", "fasteners", "seals", "springs"],
      values: [["IATF 16949", "iatf16949", "ts16949"], ["ISO 9001", "iso9001"], ["AS9100", "as 9100"], ["ISO 13485", "iso13485"], ["RoHS"]].map(([name, ...more]) =>
        value(name!.toLowerCase().replace(" ", "-"), name!, [name!, ...more]),
      ),
    },
    {
      id: "finish",
      under: ["fasteners", "custom-parts", "springs", "fittings", "power-transmission"],
      values: [
        ...finishes("galvanized", "powder-coated", "anodized", "plated", "polished", "black", "blasted"),
        value("hot-dip", ["Hot-dip galvanized (HDG)", "Galvanisé à chaud", "مجلفن بالغمس الساخن", "热浸镀锌"], ["hot dip galvanized", "hot dipped galvanized", "hdg", "galvanise a chaud"]),
        value("phosphated", ["Phosphated", "Phosphaté", "مفسفت", "磷化"], ["phosphate", "phosphated", "phosphating"]),
        value("passivated", ["Passivated", "Passivé", "مخمّل السطح", "钝化"], ["passivated", "passivation", "passive"]),
      ],
    },
    { id: "stainless-grade", values: STAINLESS_GRADES.filter(({ id }) => ["304", "304l", "316", "316l", "904l", "17-4ph", "2205"].includes(id)) },
    {
      id: "material",
      values: materials(
        "carbon-steel", "alloy-steel", "stainless", "chrome-steel", "cast-steel", "forged-steel", "spring-steel", "cast-iron", "ductile-iron", "aluminum", "brass", "bronze", "copper", "titanium", "zinc",
        "carbide", "hss", "ceramic", "graphite", "plastic", "nylon", "pvc", "cpvc", "ppr", "pu", "rubber", "silicone", "nbr", "hnbr", "epdm", "fkm", "ptfe",
      ),
    },
    {
      id: "feature",
      values: [
        ...features("waterproof", "corrosion-resistant", "heat-resistant", "custom", "explosion-proof", "heavy-duty", "food-grade"),
        value("high-pressure", ["High pressure", "Haute pression", "ضغط عالٍ", "高压"], ["high pressure", "haute pression"]),
        value("energy-saving", ["Energy-saving", "Économe en énergie", "موفر للطاقة", "节能"], ["high efficiency", "energy saving", "energy efficient", "haut rendement", "economie d'energie"]),
        value("precision", ["Precision", "Précision", "دقة عالية", "精密"], ["precision", "high precision"]),
        value("wear-resistant", ["Wear-resistant", "Anti-usure", "مقاوم للاهتراء", "耐磨"], ["wear resistant", "wear resisting", "abrasion resistant", "anti usure"]),
      ],
    },
    {
      id: "use",
      values: uses("automotive", "aerospace", "oil-gas", "energy", "nuclear", "mining", "chemical", "food", "medical", "shipbuilding", "offshore", "construction", "agriculture", "electronics"),
    },
  ],
};
