import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { locales } from "@/i18n/routing";

type Json = { [key: string]: Json } | Json[] | string;

function flatten(node: Json, prefix = ""): [string, string][] {
  if (typeof node === "string") return [[prefix, node]];
  return Object.entries(node).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}

// The first translations were word swaps on French text ("Trouvez des 供应商").
const FRENCH = /(^|[^\p{L}])(dans|votre|avec|aux|sont|vous|fournisseurs?|commencer|les|réseau|matières|voir|toutes|recherchez|parcourir)(?=$|[^\p{L}])/iu;
// Admin is internal; the dashboard and main menu text is maintained separately.
const SKIP = /^(admin|dashboard|megaMenu)\./;

it.each(locales.filter((l) => l !== "en" && l !== "fr"))("messages/%s.json has no French left in it", (locale) => {
  const messages = JSON.parse(
    readFileSync(path.resolve(__dirname, `../../../messages/${locale}.json`), "utf8"),
  ) as Json;
  expect(flatten(messages).filter(([key, text]) => !SKIP.test(key) && FRENCH.test(text))).toEqual([]);
});
