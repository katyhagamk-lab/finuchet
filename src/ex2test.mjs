// Проверка заданий по темам преподавателя (банк 26–40, папка src/exm2) и новых уроков.
// Форма заданий, ответы готовых вариантов (vcheck), генераторы на 300 сидах (check по data), образцы выводов через GRADE,
// сканеры: сокращения только в скобках, без отсылок к слайдам и лекциям. Запуск: node src/ex2test.mjs [номер задания]
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), ctx = { window: {}, console }; vm.createContext(ctx);
const only = +process.argv[2] || 0;
let bad = 0; const fail = (...a) => { bad++; if (bad < 80) console.log("НЕ СОШЛОСЬ", ...a); };
for (const f of ["grade.js", "exm2/_lib.js"]) vm.runInContext(fs.readFileSync(path.join(here, f), "utf8"), ctx);
for (const f of fs.readdirSync(path.join(here, "exm2")).filter((x) => x.endsWith(".js") && x !== "_lib.js").sort()) {
  try { vm.runInContext(fs.readFileSync(path.join(here, "exm2", f), "utf8"), ctx, { filename: f }); } catch (e) { fail("файл не загрузился", f, e.message); }
}
const { EXM2: X, GRADE } = ctx.window;
const nums = (s) => (String(s).match(/[−+-]?\d+(?: \d{3})*(?:,\d+)?/g) || []).map((x) => Number(x.replace(/ /g, "").replace(",", ".").replace("−", "-")));
const H = {
  fail, nums,
  eq: (name, got, want, tol = 0.006) => { if (!(Math.abs(got - want) <= tol)) fail(name, got, "≠", want); },
  eqList: (name, s, want, tol = 0.006) => { const g = nums(s); if (g.length !== want.length || g.some((x, i) => !(Math.abs(x - want[i]) <= tol))) fail(name, s, "≠", want.join("; ")); },
  right: (q) => q.options[q.answer],
  field: (q, k = 0) => q.fields[k].answer,
};
/* ---------- Сканеры текста ---------- */
const ALLOW = new Set(["ООО", "АО", "ПАО", "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII"]);
const textOf = (x) => (x == null ? "" : typeof x === "string" ? x : Array.isArray(x) ? x.map(textOf).join(" \n ") : typeof x === "object" ? Object.entries(x).filter(([k]) => !["t", "type", "kind", "align", "answer", "tol", "s", "data", "kw", "bad", "need", "id", "base", "src", "minutes"].includes(k)).map(([, v]) => textOf(v)).join(" \n ") : "");
const stripParens = (s) => { let out = "", d = 0; for (const ch of s) { if (ch === "(") d++; else if (ch === ")") d = Math.max(0, d - 1); else if (!d) out += ch; } return out; };
function scan(where, obj) {
  const s = textOf(obj);
  const abbr = (stripParens(s).match(/(?<![A-Za-zА-Яа-яЁё])[A-ZА-ЯЁ]{2,7}(?![A-Za-zА-Яа-яЁё])/g) || []).filter((w) => !ALLOW.has(w));
  if (abbr.length) fail("сокращение вне скобок", where, [...new Set(abbr)].join(", "));
  const ref = s.match(/слайд|лекци|практикум|как в курсе|в курсе принято|опечатк|презентаци/i);
  if (ref) fail("отсылка к материалам", where, ref[0]);
  if (/NaN|undefined|Infinity|\[object/.test(s)) fail("NaN/undefined в тексте", where);
}
/* ---------- Уроки ---------- */
const lessonIds = new Set();
for (const m of fs.readdirSync(path.join(here, "content")).filter((d) => /^m\d+$/.test(d))) for (const f of fs.readdirSync(path.join(here, "content", m)).filter((x) => /^l\d+\.json$/.test(x))) {
  let l; try { l = JSON.parse(fs.readFileSync(path.join(here, "content", m, f), "utf8")); } catch (e) { fail("урок не читается", m, f, e.message); continue; }
  lessonIds.add(l.id);
  const NEW = ["m11/l17.json", "m12/l16.json", "m12/l17.json", "m12/l18.json", "m12/l19.json", "m12/l20.json", "m12/l21.json"];
  if (!NEW.includes(`${m}/${f}`) || only) continue;
  if (l.id !== `${m}-${f.replace(".json", "")}`) fail("id урока", m, f, l.id);
  if (!l.title || !l.summary || !Array.isArray(l.sections) || !l.sections.length) fail("урок: нет title/summary/sections", l.id);
  (l.sections || []).forEach((s, si) => {
    if (!s.title || !Array.isArray(s.blocks) || !s.blocks.length) fail("раздел без блоков", l.id, si);
    (s.blocks || []).forEach((b) => { if (!["p", "note", "formula", "example", "list", "table", "def"].includes(b.t)) fail("тип блока", l.id, b.t); if (b.t === "note" && !["tip", "trap", "law"].includes(b.kind)) fail("kind заметки", l.id, b.kind); if (b.t === "table" && b.rows.some((r) => r.length !== b.head.length)) fail("таблица: ширина строк", l.id, s.title); });
    (s.quiz || []).forEach((q, qi) => {
      const w = `${l.id} s${si} q${qi}`;
      if (q.type === "number") { if (!isFinite(q.answer) || typeof q.q !== "string" || !q.why) fail("number", w); }
      else if (q.type === "choice") { if (!Array.isArray(q.options) || q.options.length < 3 || !(q.answer >= 0 && q.answer < q.options.length) || !q.why) fail("choice", w); }
      else if (q.type === "multi") { if (!Array.isArray(q.answer) || q.answer.length < 2) fail("multi", w); }
      else if (q.type === "sort") { if (!Array.isArray(q.buckets) || !Array.isArray(q.items) || q.items.some((it) => !(it.b >= 0 && it.b < q.buckets.length))) fail("sort", w); }
      else fail("тип вопроса в уроке", w, q.type);
    });
    if (!(s.quiz || []).length) fail("раздел без мини-проверки", l.id, si);
  });
  scan(l.id, { title: l.title, summary: l.summary, sections: l.sections });
}
/* ---------- Задания ---------- */
const PTS = { 26: 2, 27: 2, 28: 2, 29: 2, 30: 2, 31: 4, 32: 4, 33: 4, 34: 6, 35: 6, 36: 6, 37: 6, 38: 8, 39: 8, 40: 10, 41: 4, 42: 4, 43: 4, 44: 4, 45: 6, 46: 6, 47: 8, 48: 8 };
/* 41–48 — слитые задания экзамена 21.12.2026: у задания leak: true и sheetNo (номер на листе), вариант 1 — текст слива */
const shape = (where, q, open, pts) => {
  if (pts <= 4) { if (q.type !== "choice" || q.options.length !== 4 || new Set(q.options).size !== 4 || !q.ow || q.ow.length !== 4 || !(q.answer >= 0 && q.answer < 4) || !q.why) fail("choice", where, q.options); }
  else if (q.type !== "fields" || !q.fields.length || q.fields.some((f) => !isFinite(f.answer) || typeof f.label !== "string" || Math.abs(Math.round(f.answer * 100) / 100 - f.answer) > 1e-9) || !q.why) fail("fields", where);
  if (pts >= 8) {
    if (!open || open.type !== "open" || typeof open.need !== "number" || !Array.isArray(open.kw) || open.kw.length < 4 || open.kw.some((k) => typeof k.l !== "string" || !Array.isArray(k.s) || !k.s.length) || !open.model || !open.q) { fail("open формат", where); return; }
    const gm = GRADE.grade(open.model, open.kw, open.need, open.bad); if (!gm.ok) fail("образец вывода не проходит GRADE", where, gm.hits.filter((h) => !h.ok).map((h) => h.l), gm.bad);
    (open.bad || []).forEach((b) => b.s.forEach((st) => { if (GRADE.grade(open.model + " Итак, " + st.replace(/=/g, "") + ".", open.kw, open.need, open.bad).ok) fail("противоположный вывод проходит GRADE", where, st); }));
    if (GRADE.grade("Решение принято, всё хорошо.", open.kw, open.need).ok) fail("пустой вывод проходит GRADE", where);
  } else if (open) fail("open у задания меньше 8 баллов", where);
};
const ns = X.tasks.map((t) => t.n).sort((a, b) => a - b);
Object.keys(PTS).map(Number).forEach((n) => { if (!ns.includes(n)) console.log("ещё нет задания", n); });
if (new Set(ns).size !== ns.length) fail("повтор номеров", ns.join());
X.tasks.filter((t) => !only || t.n === only).forEach((t) => {
  const n = t.n;
  if (!(n in PTS) || t.pts !== PTS[n]) fail("номер/баллы", n, t.pts);
  if (!t.topic || !t.kind) fail("topic/kind", n);
  if (n >= 41 && (!t.leak || !(t.sheetNo >= 1 && t.sheetNo <= 20))) fail("слив: нет leak/sheetNo", n);
  if (!Array.isArray(t.lessons) || !t.lessons.length || t.lessons.some((id) => !lessonIds.has(id))) fail("lessons", n, (t.lessons || []).join());
  if (!Array.isArray(t.v) || t.v.length !== 2) fail("вариантов не 2", n);
  (t.v || []).forEach((v, vi) => { const w = `${n}.В${vi + 1}`; if (!v.cond.length || !v.sol.length) fail("пустое условие/решение", w); shape(w, v.quiz, v.open, t.pts); scan(w, t.leak && vi === 0 ? { sol: v.sol, why: v.quiz.why, ow: v.quiz.ow, open: v.open } : v); });
  /* вариант 1 слива — дословно с листа: сокращения и формулировки как на экзамене, сканер их не проверяет */
  scan(`${n} тема`, { topic: t.topic });
  if (typeof X.vcheck[n] !== "function") fail("нет vcheck (пересчёта готовых вариантов)", n); else { try { X.vcheck[n](t, H); } catch (e) { fail("vcheck упал", n, e.message); } }
  if (typeof X.gen[n] !== "function") { fail("нет генератора", n); return; }
  if (typeof X.check[n] !== "function") fail("нет check для генератора", n);
  const sig = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    let g; try { g = ctx.window.EXGEN2.make(n, seed); } catch (e) { fail("генератор упал", n, seed, e.message); break; }
    const w = `г${n} сид ${seed}`;
    if (!g || !g.cond || !g.quiz || !g.sol || !g.data) { fail("генератор: нет cond/quiz/sol/data", w); break; }
    shape(w, g.quiz, g.open, t.pts);
    if (seed <= 40) scan(w, { cond: g.cond, quiz: g.quiz, sol: g.sol, open: g.open });
    else if (/NaN|undefined|Infinity/.test(JSON.stringify(g))) fail("NaN", w);
    sig.add(JSON.stringify(g.cond));
    try { X.check[n] && X.check[n](g, g.data, g.quiz, H); } catch (e) { fail("check упал", w, e.message); }
    if (bad > 80) break;
  }
  if (sig.size < 40) fail("мало разных условий у генератора", n, sig.size);
});
console.log(bad ? `Ошибок: ${bad}` : `Всё сошлось: заданий ${X.tasks.length}`);
process.exit(bad ? 1 : 0);
