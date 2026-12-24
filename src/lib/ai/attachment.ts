// Reads the file a buyer attaches to Mate. Everything happens in memory: the
// file is never stored. The type is taken from the bytes, not from the name.

import { load } from "cheerio";
import { strFromU8, unzipSync } from "fflate";

/** Vercel rejects request bodies above 4.5 MB, so stay below that. */
export const ATTACHMENT_MAX_BYTES = 4 * 1024 * 1024;
export const ATTACHMENT_MAX_CHARS = 20_000;
const MAX_UNZIPPED_BYTES = 20 * 1024 * 1024;
const MAX_ROWS = 400;
const MAX_PDF_PAGES = 20;

export type Attachment = { name: string } & (
  | { kind: "text"; text: string; truncated: boolean }
  | { kind: "image"; dataUrl: string }
);

/** A problem the buyer can act on. The message is shown as is. */
export class AttachmentError extends Error {}

const UNSUPPORTED = "Mate can read Excel (.xlsx), CSV, PDF, Word (.docx), text files and photos (JPG, PNG, WebP).";

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);

function imageType(b: Uint8Array): string | null {
  if (startsWith(b, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

function unzip(bytes: Uint8Array): Record<string, Uint8Array> {
  let total = 0;
  return unzipSync(bytes, {
    filter: (f) => {
      if (!/^(xl|word)\/.*\.(xml|rels)$/.test(f.name)) return false;
      total += f.originalSize;
      if (total > MAX_UNZIPPED_BYTES) throw new AttachmentError("This file is too large to read. Please send a shorter list.");
      return true;
    },
  });
}

const xml = (bytes: Uint8Array) => load(strFromU8(bytes), { xml: true });

/** "BC12" -> 54 */
function columnOf(ref: string): number {
  let n = 0;
  for (const c of ref.replace(/[^A-Z]/g, "")) n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}

function readXlsx(files: Record<string, Uint8Array>): string {
  const shared: string[] = [];
  if (files["xl/sharedStrings.xml"]) {
    const $ = xml(files["xl/sharedStrings.xml"]);
    $("si").each((_, si) => {
      // Skip phonetic hints (rPh), which repeat the text in kana.
      shared.push($(si).find("t").filter((_, t) => !$(t).closest("rPh").length).map((_, t) => $(t).text()).get().join(""));
    });
  }
  const sheets = Object.keys(files)
    .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]));
  const lines: string[] = [];
  for (const name of sheets) {
    const $ = xml(files[name]);
    $("sheetData > row").each((_, row) => {
      if (lines.length >= MAX_ROWS) return false;
      const cells: string[] = [];
      $(row).children("c").each((i, c) => {
        const type = $(c).attr("t");
        const v = $(c).children("v").text();
        const value = type === "s" ? shared[Number(v)] ?? "" : type === "inlineStr" ? $(c).find("t").text() : type === "e" ? "" : v;
        const col = $(c).attr("r") ? columnOf($(c).attr("r")!) : i;
        if (col < 40) cells[col] = value.replace(/\s+/g, " ").trim();
      });
      const line = Array.from(cells, (v) => v ?? "").join("\t").trimEnd();
      if (line.trim()) lines.push(line);
    });
  }
  return lines.join("\n");
}

function readDocx(files: Record<string, Uint8Array>): string {
  const $ = xml(files["word/document.xml"]);
  const textOf = (el: Parameters<typeof $>[0]) => $(el).find("w\\:t").map((_, t) => $(t).text()).get().join("");
  const lines: string[] = [];
  $("w\\:p, w\\:tr").each((_, el) => {
    if ("name" in el && el.name === "w:tr") {
      lines.push($(el).children("w\\:tc").map((_, c) => textOf(c).trim()).get().join("\t"));
    } else if (!$(el).closest("w\\:tr").length) {
      lines.push(textOf(el));
    }
  });
  return lines.filter((l) => l.trim()).join("\n");
}

type Cell = { x: number; end: number; text: string };

/**
 * PDF text has positions but no table. Rebuild the rows, then line their cells
 * up with the widest row above, so an empty cell does not shift the others.
 */
function linesFromLayout(words: (Cell & { y: number })[]): string[] {
  const rows: { y: number; words: Cell[] }[] = [];
  for (const w of words) {
    const row = rows.find((r) => Math.abs(r.y - w.y) < 3);
    if (row) row.words.push(w);
    else rows.push({ y: w.y, words: [w] });
  }
  let columns: Cell[] = [];
  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) => {
      const cells: Cell[] = [];
      for (const w of row.words.sort((a, b) => a.x - b.x)) {
        const last = cells[cells.length - 1];
        if (last && w.x - last.end <= 8) {
          last.text += (w.x - last.end > 1 ? " " : "") + w.text;
          last.end = w.x + (w.end - w.x);
        } else cells.push({ ...w });
      }
      if (cells.length >= 3 && cells.length > columns.length) columns = cells;
      if (cells.length < 2 || cells.length >= columns.length) return cells.map((c) => c.text.trim()).join("\t");
      const line = columns.map(() => "");
      for (const c of cells) {
        // Columns may be left, right or centre aligned: take the closest edge.
        const distance = (k: Cell) => Math.min(Math.abs(c.x - k.x), Math.abs(c.end - k.end), Math.abs(c.x + c.end - k.x - k.end) / 2);
        const at = columns.reduce((best, k, i) => (distance(k) < distance(columns[best]) ? i : best), 0);
        line[at] = [line[at], c.text.trim()].filter(Boolean).join(" ");
      }
      return line.join("\t");
    });
}

async function readPdf(bytes: Uint8Array): Promise<string> {
  const { getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  try {
    const lines: string[] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, MAX_PDF_PAGES); n++) {
      const { items } = await (await pdf.getPage(n)).getTextContent();
      lines.push(...linesFromLayout(items.flatMap((it) => ("str" in it && it.str.trim() ? [{ x: it.transform[4], y: it.transform[5], end: it.transform[4] + it.width, text: it.str }] : []))));
    }
    return lines.join("\n");
  } finally {
    await pdf.loadingTask.destroy();
  }
}

function readPlain(bytes: Uint8Array): string {
  if (startsWith(bytes, [0xff, 0xfe])) return new TextDecoder("utf-16le").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Excel on Windows still saves CSV in the local code page.
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** Split one CSV record; quoted cells may contain the separator. */
function csvToTabs(text: string): string {
  const head = text.slice(0, 2000);
  const sep = (head.match(/;/g)?.length ?? 0) > (head.match(/,/g)?.length ?? 0) ? ";" : ",";
  let out = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') out += text[i++];
      else quoted = !quoted;
    } else if (quoted && /[\r\n]/.test(c)) out += " ";
    else if (!quoted && c === sep) out += "\t";
    else out += c;
  }
  return out;
}

export async function readAttachment(file: File): Promise<Attachment> {
  const name = file.name.replace(/[\u0000-\u001f]/g, "").slice(0, 120) || "file";
  if (!file.size) throw new AttachmentError("This file is empty.");
  if (file.size > ATTACHMENT_MAX_BYTES) throw new AttachmentError("This file is too large. The limit is 4 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());

  const image = imageType(bytes);
  if (image) return { name, kind: "image", dataUrl: `data:${image};base64,${Buffer.from(bytes).toString("base64")}` };

  let text: string;
  try {
    if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) {
      text = await readPdf(bytes);
      if (text.replace(/\s/g, "").length < 10) {
        throw new AttachmentError("This PDF is a scan without readable text. Please send it as a photo (JPG or PNG) or as Excel.");
      }
    } else if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      const files = unzip(bytes);
      if (files["word/document.xml"]) text = readDocx(files);
      else if (Object.keys(files).some((n) => n.startsWith("xl/worksheets/"))) text = readXlsx(files);
      else throw new AttachmentError(UNSUPPORTED);
    } else if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0])) {
      throw new AttachmentError("This is an old Office file. Please save it as .xlsx or .docx and try again.");
    } else {
      // UTF-16 text carries zero bytes too; anything else with them is binary.
      if (!startsWith(bytes, [0xff, 0xfe]) && bytes.subarray(0, 4096).includes(0)) throw new AttachmentError(UNSUPPORTED);
      text = readPlain(bytes);
      if (/\.csv$/i.test(name)) text = csvToTabs(text);
    }
  } catch (err) {
    if (err instanceof AttachmentError) throw err;
    throw new AttachmentError("Mate couldn't open this file. It may be damaged or password protected.");
  }

  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!text) throw new AttachmentError("Mate couldn't find any text in this file.");
  return { name, kind: "text", text: text.slice(0, ATTACHMENT_MAX_CHARS), truncated: text.length > ATTACHMENT_MAX_CHARS };
}
