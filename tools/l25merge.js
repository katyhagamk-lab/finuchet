/* Склейка повторов сливов: node l25merge.js <папка src> [--write] — пишет src/leak25/zz-merge.js */
global.window = {}; const fs = require("fs"), vm = require("vm"), path = require("path");
const src = process.argv[2], WRITE = process.argv.includes("--write");
vm.runInThisContext(fs.readFileSync(path.join(src, "exm2/_lib.js"), "utf8"));
vm.runInThisContext(fs.readFileSync(path.join(src, "leak25/_lib.js"), "utf8"));
for (const f of fs.readdirSync(path.join(src, "leak25")).filter((x) => x !== "_lib.js" && x !== "zz-merge.js" && x.endsWith(".js")).sort()) vm.runInThisContext(fs.readFileSync(path.join(src, "leak25", f), "utf8"));
const T = window.LEAK25.tasks;
const MERGE = JSON.parse(fs.readFileSync(path.join(__dirname, "l25manual.json"), "utf8"));
const txt = (x) => (x == null ? "" : typeof x === "string" ? x : Array.isArray(x) ? x.map(txt).join(" ") : typeof x === "object" ? Object.entries(x).filter(([k]) => !["t", "kind", "align"].includes(k)).map(([, v]) => txt(v)).join(" ") : String(x));
const norm = (s) => s.toLowerCase().replace(/ё/g, "е").replace(/\[[^\]]*\]/g, " ").replace(/[^a-zа-я0-9]+/g, " ").trim();
const nums = (s) => (s.replace(/(\d)\s(?=\d{3}\b)/g, "$1").match(/\d+(?:[.,]\d+)?/g) || []).filter((n) => !/^[0-9]$/.test(n)).sort().join(",");
const grams = (s) => { const w = s.split(" "), g = new Set(); for (let i = 0; i + 2 < w.length; i++) g.add(w[i] + " " + w[i + 1] + " " + w[i + 2]); return g; };
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const vals = (t) => (t.quiz.type === "fields" ? t.quiz.fields.map((f) => Math.abs(Math.round(f.answer * 100) / 100)) : null);
const compat = (a, b) => { const x = vals(a), y = vals(b); if (!x || !y) return true; const [s, l] = x.length <= y.length ? [x, y] : [y, x]; const L = new Set(l); return s.every((v) => L.has(v)); };
const info = T.map((t) => { const c = txt(t.cond) + " " + txt(t.quiz && (t.quiz.options || (t.quiz.items || []).map((x) => x.text))); return { t, n: nums(c), g: grams(norm(c)), len: c.length }; });
const idx = Object.fromEntries(T.map((t, i) => [t.id, i]));
const parent = T.map((_, i) => i); const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
const noMerge = new Set((MERGE.split || []).map((p) => p.slice().sort().join("|")));
for (let i = 0; i < info.length; i++) for (let j = i + 1; j < info.length; j++) {
  const a = info[i], b = info[j], s = jac(a.g, b.g), rich = a.n.split(",").filter(Boolean).length >= 3;
  if (a.n === b.n && s >= (rich ? 0.55 : 0.8) && compat(a.t, b.t) && !noMerge.has([a.t.id, b.t.id].sort().join("|"))) parent[find(j)] = find(i);
}
for (const grp of MERGE.join || []) for (const id of grp.slice(1)) { if (idx[id] == null || idx[grp[0]] == null) { console.log("нет id", id, grp[0]); continue; } parent[find(idx[id])] = find(idx[grp[0]]); }
const cl = {}; T.forEach((t, i) => (cl[find(i)] = cl[find(i)] || []).push(i));
const drop = [], photos = {}, rep = [];
for (const g of Object.values(cl)) {
  if (g.length < 2) continue;
  const pref = g.find((i) => (MERGE.prefer || []).includes(T[i].id));
  const r = pref != null ? pref : g.slice().sort((x, y) => ((vals(T[y]) || []).length - (vals(T[x]) || []).length) || (info[y].len - info[x].len))[0];
  photos[T[r].id] = [...new Set(g.flatMap((i) => T[i].photos))].sort();
  g.filter((i) => i !== r).forEach((i) => drop.push(T[i].id));
  rep.push(T[r].id + " ← " + g.filter((i) => i !== r).map((i) => T[i].id).join(", "));
}
console.log("заданий", T.length, "после склейки", T.length - drop.length); rep.forEach((x) => console.log(" ", x));
if (WRITE) fs.writeFileSync(path.join(src, "leak25/zz-merge.js"), `/* Склейка повторов: один и тот же лист на разных фото — одно задание, все фото в photos. Создано скриптом склейки, правки — в нём. */
(function () {
  const L = window.LEAK25, drop = new Set(${JSON.stringify(drop)}), photos = ${JSON.stringify(photos)}, fix = ${JSON.stringify(MERGE.fix || {})};
  L.tasks = L.tasks.filter((t) => !drop.has(t.id));
  L.tasks.forEach((t) => { if (photos[t.id]) t.photos = photos[t.id]; if (fix[t.id]) Object.assign(t, fix[t.id]); });
})();
`);
