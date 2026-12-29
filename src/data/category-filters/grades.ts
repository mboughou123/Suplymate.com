// Grades of the non-ferrous metals, offered for metals and for tubes. Stainless grades are in `build.ts`.

import { grade, value } from "./build";

const ALUMINUM = [
  "1050", "1060", "1070", "1100", "2024", "2A12", "3003", "3004", "3105", "5005", "5052", "5083", "5086", "5182", "5754",
  "6005", "6060", "6061", "6063", "6082", "7050", "7075", "8011",
];
export const ALUMINUM_GRADES = ALUMINUM.map((n) => value(n.toLowerCase(), `Al ${n}`, [n]));
export const ALUMINUM_SERIES = ["1", "2", "3", "4", "5", "6", "7", "8"].map((n) =>
  value(`${n}000`, [`${n}000 series`, `Série ${n}000`, `سلسلة ${n}000`, `${n}000 系`], [
    `${n}000 series`, `${n}xxx`, `serie ${n}000`, ...ALUMINUM.filter((g) => g.startsWith(n)),
  ]),
);
export const TEMPERS = ["O", "H111", "H112", "H116", "H14", "H16", "H18", "H22", "H24", "H26", "H32", "H321", "H34", "T3", "T351", "T4", "T5", "T6", "T651", "T8", "T851"].map((t) =>
  value(t.toLowerCase(), [`${t} temper`, `État ${t}`, `حالة ${t}`, `${t} 状态`], t === "O" ? ["o temper", "temper o", "etat o", "annealed"] : [t]),
);

export const COPPER = [
  grade("C10100 (TU1)"), grade("C10200 (TU2)"), grade("C11000 (T2, Cu-ETP)"), grade("C12000 (TP1)"), grade("C12200 (TP2, Cu-DHP)"), grade("C17200 (CuBe2)"),
];
export const BRASS = [
  grade("C26000 (CuZn30, H70)"), grade("C27000 (H65)"), grade("CuZn37", "h63"), grade("C28000 (CuZn40, H62)"), grade("C36000"), grade("CuZn39Pb3 (C38500)"),
  grade("H59"), grade("H80"), grade("H90"),
];
export const BRONZE = [
  grade("CuSn8 (C52100)", "c5210"), grade("CuSn12"), grade("C51000"), grade("C51900", "c5191"), grade("C54400"), grade("C83600"), grade("C90500"), grade("C90700"),
  grade("C93200 (SAE 660)"), grade("C95400"), grade("C95500"), grade("C95800"), grade("CuAl10Ni"),
];

/** Bare numbers count here only where no size is likely: "625" yes, "600" no. */
export const NICKEL = [
  grade("Nickel 200", "n02200"), grade("Nickel 201", "n02201"),
  grade("Inconel 600", "alloy 600", "n06600"), grade("Inconel 601", "alloy 601", "n06601"),
  grade("Inconel 625", "625", "n06625"), grade("Inconel 718", "718", "n07718"),
  grade("Incoloy 800", "alloy 800", "800h", "800ht", "n08800", "n08810"), grade("Incoloy 825", "alloy 825", "825", "n08825"),
  grade("Hastelloy C22", "c22", "c-22", "n06022"), grade("Hastelloy C276", "c276", "c-276", "n10276"),
  grade("Monel 400", "alloy 400", "n04400"), grade("Monel K500", "k500", "k-500", "n05500"), grade("Invar 36", "alloy 36"),
  grade("L605 (Haynes 25)"), grade("Stellite 6"), grade("Stellite 21"),
];
const titanium = (n: string, also: string, ...more: string[]) =>
  value(n, `Ti Gr. ${n}${also && ` (${also})`}`, [`grade ${n}`, `gr${n}`, `gr ${n}`, `gr.${n}`, `gr. ${n}`, ...(also ? [also] : []), ...more]);
export const TITANIUM = [
  titanium("1", "", "ta1", "t35"), titanium("2", "", "ta2", "t40", "3.7035"), titanium("3", "", "ta3", "t50"), titanium("4", "", "ta4", "t60"),
  titanium("5", "Ti-6Al-4V", "ti6al4v", "6al-4v", "tc4", "ta6v", "ti64", "3.7165"), titanium("7", ""),
  titanium("9", "Ti-3Al-2.5V", "ti3al2.5v"), titanium("12", ""), titanium("23", "Ti-6Al-4V ELI", "eli", "tc4 eli"),
];
