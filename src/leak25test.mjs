/* Проверка сливов 2025 года: node src/leak25test.mjs [файл.js ...] (без аргументов — все файлы папки leak25) */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const PHOTOS = path.join(process.env.HOME, "Desktop/Мои файлы/3 Проекты/Финучёт-платформа/финучет платформа/сливы финучет/Сливы экзамена с Google Диска (экз упр уч)");
let errs = 0; const fail = (...a) => { errs++; if (errs < 80) console.log("ОШИБКА:", ...a); };
global.window = {};
const load = (f) => vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f });
load(path.join(here, "exm2/_lib.js"));
for (const f of ["exm.js", "kr.js"]) load(path.join(here, f));
for (const f of fs.readdirSync(path.join(here, "exm2")).filter((x) => x !== "_lib.js")) { try { load(path.join(here, "exm2", f)); } catch (e) {} }
const bank = new Set([...(window.EXM ? window.EXM.tasks : []), ...window.EXM2.tasks].map((t) => t.n));
const KR = Object.values(window).find((v) => v && v.tasks && v.tasks[0] && v.tasks[0].topic && v !== window.EXM && v !== window.EXM2);
const krSet = new Set((KR ? KR.tasks : []).map((t) => t.n));
load(path.join(here, "leak25/_lib.js"));
const args = process.argv.slice(2);
const files = args.length ? args.map((a) => path.resolve(process.cwd(), a)) : fs.readdirSync(path.join(here, "leak25")).filter((x) => x !== "_lib.js" && x.endsWith(".js")).sort().map((x) => path.join(here, "leak25", x));
for (const f of files) { const before = window.LEAK25.tasks.length; try { load(f); } catch (e) { fail("файл не грузится", path.basename(f), e.message); } const k = window.LEAK25.tasks.length - before; console.log(path.basename(f) + ": заданий " + k); window.LEAK25.tasks.slice(before).forEach((t) => (t._file = path.basename(f))); }
const lessonIds = new Set();
for (const m of fs.readdirSync(path.join(here, "content")).filter((d) => /^m\d+$/.test(d))) for (const f of fs.readdirSync(path.join(here, "content", m)).filter((x) => /^l\d+\.json$/.test(x))) lessonIds.add(`${m}-${f.replace(".json", "")}`);
const ALLOW = new Set(["ООО", "АО", "ПАО", "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII"]);
const textOf = (x) => (x == null ? "" : typeof x === "string" ? x : Array.isArray(x) ? x.map(textOf).join(" \n ") : typeof x === "object" ? Object.entries(x).filter(([k]) => !["t", "type", "kind", "align", "answer", "tol", "b"].includes(k)).map(([, v]) => textOf(v)).join(" \n ") : "");
const stripParens = (s) => { let out = "", d = 0; for (const ch of s) { if (ch === "(") d++; else if (ch === ")") d = Math.max(0, d - 1); else if (!d) out += ch; } return out; };
const BT = ["p", "note", "formula", "example", "list", "table", "def"];
const blocksOk = (bl, w) => { if (!Array.isArray(bl) || !bl.length) return fail("пустые блоки", w); bl.forEach((b) => { if (!b || !BT.includes(b.t)) fail("тип блока", w, b && b.t); if (b && b.t === "table" && (!Array.isArray(b.head) || b.rows.some((r) => r.length !== b.head.length))) fail("таблица: ширина строк", w); if (b && b.t === "note" && !["tip", "trap", "law"].includes(b.kind)) fail("kind заметки", w, b.kind); }); };
const ids = new Set();
for (const t of window.LEAK25.tasks) {
  const w = `${t._file} ${t.id}`;
  if (!t.id || ids.has(t.id)) fail("id пустой или повтор", w); ids.add(t.id);
  if (!Array.isArray(t.photos) || !t.photos.length) fail("нет photos", w); else for (const p of t.photos) if (!fs.existsSync(path.join(PHOTOS, p))) fail("нет фото", w, p);
  if (!t.no || !t.topic) fail("нет no/topic", w);
  if (!Array.isArray(t.lessons) || !t.lessons.length) fail("нет lessons", w); else for (const l of t.lessons) if (!lessonIds.has(l)) fail("нет урока", w, l);
  for (const s of t.sim || []) { const [a, b] = String(s).split(":"); if (!((a === "ex" && bank.has(+b)) || (a === "kr" && krSet.has(+b)))) fail("нет тренажёра", w, s); }
  blocksOk(t.cond, w + " cond"); blocksOk(t.sol, w + " sol");
  const q = t.quiz;
  if (!q) fail("нет quiz", w);
  else if (q.type === "choice") { if (!Array.isArray(q.options) || q.options.length < 2 || !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length) || !q.why) fail("choice", w); if (q.ow && q.ow.length !== q.options.length) fail("ow не по числу вариантов", w); }
  else if (q.type === "multi") { if (!Array.isArray(q.options) || !Array.isArray(q.answer) || !q.answer.length || q.answer.some((i) => !(Number.isInteger(i) && i >= 0 && i < q.options.length)) || !q.why) fail("multi", w); }
  else if (q.type === "sort") { if (!Array.isArray(q.buckets) || !Array.isArray(q.items) || !q.items.length || q.items.some((it) => !it.text || !(it.b >= 0 && it.b < q.buckets.length)) || !q.why) fail("sort", w); }
  else if (q.type === "fields") { if (!Array.isArray(q.fields) || !q.fields.length || q.fields.some((f) => !f.label || typeof f.answer !== "number" || !isFinite(f.answer)) || !q.why) fail("fields", w); }
  else if (q.type === "number") { if (!isFinite(q.answer) || !q.why) fail("number", w); }
  else if (q.type === "tf") { if (typeof q.answer !== "boolean" || !q.why) fail("tf", w); }
  else fail("тип quiz", w, q.type);
  const s = textOf([t.sol, q && q.why, q && q.ow, t.topic]);
  const abbr = (stripParens(s).match(/(?<![A-Za-zА-Яа-яЁё])[A-ZА-ЯЁ]{2,7}(?![A-Za-zА-Яа-яЁё])/g) || []).filter((x) => !ALLOW.has(x));
  if (abbr.length) fail("сокращение вне скобок в разборе", w, [...new Set(abbr)].join(", "));
  const ref = s.match(/слайд|лекци|практикум|как в курсе|в курсе принято|презентаци/i); if (ref) fail("отсылка к материалам в разборе", w, ref[0]);
  if (/NaN|undefined|Infinity|\[object/.test(textOf([t.cond, t.sol, q]))) fail("NaN/undefined", w);
}
console.log(errs ? `Ошибок: ${errs}` : `Всё сошлось: заданий ${window.LEAK25.tasks.length}`);
process.exit(errs ? 1 : 0);
