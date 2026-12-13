// Проверка экзамена по управленческому учёту: ответы 25 заданий (2 варианта) пересчитаны отдельными формулами,
// генераторы 1–25 прогоняются на 400 сидах, ответы генераторов пересчитываются по исходным данным (data), образцы выводов 24–25 проходят GRADE.
// Запуск: node src/extest.mjs
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ["grade.js", "exm.js", "exgen.js"]) vm.runInContext(fs.readFileSync(path.join(here, f), "utf8"), ctx);
const { EXM, EXGEN, GRADE } = ctx.window; let bad = 0;
const fail = (...a) => { bad++; if (bad < 60) console.log("НЕ СОШЛОСЬ", ...a); };
const eq = (name, got, want, tol = 0.006) => { if (!(Math.abs(got - want) <= tol)) fail(name, got, "≠", want); };
const nums = (s) => (String(s).match(/[−+-]?\d+(?: \d{3})*(?:,\d+)?/g) || []).map((x) => Number(x.replace(/ /g, "").replace(",", ".").replace("−", "-")));
const eqList = (name, s, want, tol = 0.006) => { const g = nums(s); if (g.length !== want.length || g.some((x, i) => !(Math.abs(x - want[i]) <= tol))) fail(name, s, "≠", want.join("; ")); };
const right = (q) => q.options[q.answer];
const Q = (n, vi) => EXM.tasks[n - 1].v[vi].quiz;
const F = (n, vi, k = 0) => Q(n, vi).fields[k].answer;
const sum = (a) => a.reduce((x, y) => x + y, 0);

/* ---------- 1. Форма EXM ---------- */
const PTS = (n) => (n <= 10 ? 2 : n <= 18 ? 4 : n <= 23 ? 6 : n === 24 ? 8 : 10);
const KIND = (n) => (n <= 10 ? "тест" : n <= 18 ? "расчёт с выбором" : n <= 23 ? "расчёт" : n === 24 ? "ситуационная задача" : "повышенной сложности");
const lessonIds = new Set();
for (const m of fs.readdirSync(path.join(here, "content")).filter((d) => /^m\d+$/.test(d))) for (const f of fs.readdirSync(path.join(here, "content", m)).filter((x) => /^l\d+\.json$/.test(x))) lessonIds.add(JSON.parse(fs.readFileSync(path.join(here, "content", m, f), "utf8")).id);
if (EXM.tasks.length !== 25 || EXM.meta.total !== 25 || EXM.meta.minutes !== 120) fail("meta/число заданий");
if (sum(EXM.tasks.map((t) => t.pts)) !== 100) fail("сумма баллов", sum(EXM.tasks.map((t) => t.pts)));
if (!Array.isArray(EXM.meta.facts) || EXM.meta.facts.length < 3 || typeof EXM.meta.notLeak !== "string" || !EXM.meta.notLeak) fail("facts/notLeak");
const inBlocks = EXM.blocks.flatMap((b) => b.ns).sort((a, b) => a - b);
if (inBlocks.join() !== Array.from({ length: 25 }, (_, i) => i + 1).join()) fail("blocks", inBlocks.join());
let multis = 0, matches = 0;
const shape = (where, q, open) => {
  if (q.type === "choice") { if (q.options.length !== 4 || new Set(q.options).size !== 4 || !q.ow || q.ow.length !== 4 || !(q.answer >= 0 && q.answer < 4)) fail("choice", where, q.options); }
  else if (q.type === "multi") { if (!Array.isArray(q.answer) || q.answer.length < 2 || !q.ow || q.ow.length !== q.options.length || new Set(q.options).size !== q.options.length || q.answer.some((i, k) => !(i >= 0 && i < q.options.length) || (k && i <= q.answer[k - 1]))) fail("multi", where); }
  else if (q.type === "fields") { if (!q.fields.length || q.fields.some((f) => !isFinite(f.answer) || typeof f.label !== "string" || Math.abs(Math.round(f.answer * 100) / 100 - f.answer) > 1e-9)) fail("fields", where); }
  else fail("тип вопроса", where, q.type);
  if (open) {
    if (open.type !== "open" || typeof open.need !== "number" || !Array.isArray(open.kw) || open.kw.some((k) => typeof k.l !== "string" || !Array.isArray(k.s) || !k.s.length)) fail("open формат", where);
    else { const gm = GRADE.grade(open.model, open.kw, open.need, open.bad); if (!gm.ok) fail("образец вывода не проходит GRADE", where, gm.hits.filter((h) => !h.ok).map((h) => h.l), gm.bad);
      (open.bad || []).forEach((b) => b.s.forEach((st) => { if (GRADE.grade(open.model + " Итак, " + st.replace(/=/g, "") + ".", open.kw, open.need, open.bad).ok) fail("противоположный вывод проходит GRADE", where, st); })); if (GRADE.grade("Решение принято, всё хорошо.", open.kw, open.need).ok) fail("пустой вывод проходит GRADE", where); }
  }
};
EXM.tasks.forEach((t, i) => {
  if (t.n !== i + 1 || t.pts !== PTS(t.n) || t.kind !== KIND(t.n) || EXM.meta.points[t.n] !== t.pts) fail("задание", t.n, t.kind, t.pts);
  if (!t.lessons.length || t.lessons.some((id) => !lessonIds.has(id))) fail("lessons", t.n, t.lessons.join());
  if (t.v.length !== 2) fail("вариантов не 2", t.n);
  t.v.forEach((v, vi) => {
    const where = `${t.n}.${vi + 1}`;
    if (!v.cond.length || !v.sol.length) fail("пустое условие/решение", where);
    if (/NaN|undefined|Infinity/.test(JSON.stringify(v))) fail("NaN", where);
    shape(where, v.quiz, v.open);
    if (t.n <= 10 && !["choice", "multi"].includes(v.quiz.type)) fail("тест не choice/multi", where);
    if (t.n >= 11 && t.n <= 18 && v.quiz.type !== "choice") fail("не choice", where);
    if (t.n >= 19 && v.quiz.type !== "fields") fail("не fields", where);
    if (t.n >= 24 && !v.open) fail("нет open", where);
    if (t.n === 24 && !(v.quiz.fields.length >= 2 && v.quiz.fields.length <= 3)) fail("24: полей", where);
    if (t.n === 25 && !(v.quiz.fields.length >= 3 && v.quiz.fields.length <= 5)) fail("25: полей", where);
    if (v.quiz.type === "multi") multis++;
    if (v.quiz.type === "choice" && v.quiz.options.every((o) => /^1–[А-Г], 2–/.test(o))) matches++;
  });
});
if (multis < 3 || matches < 3) fail("мало multi/соответствий", multis, matches);

/* ---------- 2. Ответы EXM, пересчёт ---------- */
const KEY = { 1: [2, [0, 2, 4]], 2: [0, 1], 3: [[0, 2, 4], 2], 4: [1, 0], 5: [0, 3], 6: [[1, 3, 4], 1], 7: [[1, 2, 3], 2], 8: [1, [0, 2, 4]], 9: [2, [1, 3, 4]], 10: [0, 0] };
for (let n = 1; n <= 10; n++) [0, 1].forEach((vi) => { if (JSON.stringify(Q(n, vi).answer) !== JSON.stringify(KEY[n][vi])) fail("ключ теста", n, vi + 1, JSON.stringify(Q(n, vi).answer)); });
const hilo = (V, C) => { const iM = V.indexOf(Math.max(...V)), im = V.indexOf(Math.min(...V)), b = (C[iM] - C[im]) / (V[iM] - V[im]); return [b, C[im] - b * V[im]]; };
const tab = (n, vi) => EXM.tasks[n - 1].v[vi].cond.find((b) => b.t === "table").rows.map((r) => nums(r.slice(1).join(" | ")));
{ const t = tab(11, 0); eqList("11 В1", right(Q(11, 0)), hilo(t.map((x) => x[0]), t.map((x) => x[1]))); }
{ const t = tab(11, 1), [b, a] = hilo(t.map((x) => x[0]), t.map((x) => x[1])); eqList("11 В2", right(Q(11, 1)), [a + b * 1600]); }
eqList("12 В1", right(Q(12, 0)), [2400 + 1300 + 900 + 350 - 500 + 600 - 380]);
eqList("12 В2", right(Q(12, 1)), [1850 + 960 + 640 + 420 - 270]);
eqList("13 В1", right(Q(13, 0)), [186000 + 420 * 450 + 420 * (4800000 / 60000)]);
eqList("13 В2", right(Q(13, 1)), [350 + 45 + 350 * (9600 / 12000)]);
{ const d1 = 15 * 37000 - 585000, d2 = (1260000 / 18000) * 19500 - 1330000; eqList("14 В1", right(Q(14, 0)), [Math.abs(d1)]); if (!/^Недостаточное/.test(right(Q(14, 0))) || d1 >= 0) fail("14 В1 вид"); eqList("14 В2", right(Q(14, 1)), [Math.abs(d2)]); if (!/^Избыточное.*увеличить/.test(right(Q(14, 1))) || d2 <= 0) fail("14 В2 вид"); }
eqList("15 В1", right(Q(15, 0)), [((4200 + 3160) * 1000) / (800 - ((7500 + 3000 + 1500) * 1000) / 25000)]);
eqList("15 В2", right(Q(15, 1)), [1050 / ((4000 - 2600) / 4000)]);
{ const qb = 1800000 / (1500 - 900); eqList("16 В1", right(Q(16, 0)), [((4000 - qb) * 1500) / 1000, ((4000 - qb) / 4000) * 100]); }
{ const cm = 5000 * (1200 - 720), dol = cm / (cm - 1920000); eqList("16 В2", right(Q(16, 1)), [dol, dol * 8]); }
eqList("17 В1", right(Q(17, 0)), [12000 + 0.2 * 16000 - 2600]);
eqList("17 В2", right(Q(17, 1)), [(4000 * 2.5 + 0.3 * 5000 * 2.5 - 3300) * 120]);
eqList("18 В1", right(Q(18, 0)), [(240 - 250) * 4200, (4200 - 0.8 * 5000) * 250]);
eqList("18 В2", right(Q(18, 1)), [(6900 - 3 * 2200) * 80, (84 - 80) * 6900]);
eq("19 В1 AC", F(19, 0, 0), 8000 * 900 - 8000 * (300 + 150 + 50 + 1200000 / 10000) - 8000 * 20 - 600000);
eq("19 В1 DC", F(19, 0, 1), 8000 * (900 - 500 - 20) - 1200000 - 600000);
eq("19 В2 AC", F(19, 1, 0), 10000 * 600 - (1500 * 380 + 9000 * (300 + 720000 / 9000) - 500 * (300 + 720000 / 9000)) - 500000);
eq("19 В2 DC", F(19, 1, 1), 10000 * (600 - 300) - 720000 - 500000);
{ const rM = 900000 / (4000 * 0.5 + 1000 * 1), rS = 480000 / 40, rI = 420000 / 80; eq("20 В1", F(20, 0), 900 + (1000 * 1 * rM + 30 * rS + 60 * rI) / 1000); }
eq("20 В2", F(20, 1), 1200000 - 840000 - (40 * 1500 + 90 * 1000 + 240 * 250 + 36000 * 1));
eq("21 В1", F(21, 0), (540000 + 450000) / (3000 - 1200 - 150));
eq("21 В2", F(21, 1), (1200000 + (3000 * (1600 - 1000) - 1200000)) / (1500 - 1000));
eq("22 В1", F(22, 0), (1020000 / (3 * (400 - 250) + (900 - 500))) * 3);
eq("22 В2", F(22, 1), 1620000 / ((2 * 200 + 320 + 360) / (2 * 500 + 800 + 1200)));
eq("23 В1 поступления", F(23, 0, 0), 0.3 * 1800 + 0.5 * 1500 + 0.2 * 1200);
eq("23 В1 остаток", F(23, 0, 1), 260 + (0.3 * 1800 + 0.5 * 1500 + 0.2 * 1200) - 700 - 380 - 150 - 20 - 400);
eq("23 В2 поступления", F(23, 1, 0), 0.2 * 800 * 0.95 + 0.5 * 600 + 0.3 * 400);
eq("23 В2 остаток", F(23, 1, 1), 90 + (0.2 * 800 * 0.95 + 0.5 * 600 + 0.3 * 400) - (0.7 * 350 + 0.3 * 300 + 140 + (65 - 15)));
{ const D = 1500 - (10000 - 9000), vc = 1300 + 700 + 200; eq("24 В1 прибыль", F(24, 0, 0), 1500 * (3000 - vc - 100) - 90000 - D * (4000 - vc)); eq("24 В1 цена", F(24, 0, 1), vc + 100 + (90000 + D * (4000 - vc)) / 1500); }
{ const mk = 6000 * (420 + 260 + 120) + 540000 + 360000; eq("24 В2 затраты", F(24, 1, 0), mk); eq("24 В2 экономия", F(24, 1, 1), 6000 * 1000 - mk); eq("24 В2 порог", F(24, 1, 2), mk / 6000); }
const variances = (d) => {
  const cm = d.p - d.u * d.c - d.t * d.w, OPp = d.Qp * cm - d.FC, OPf = d.Qf * d.pf - d.K * d.cf - d.H * d.wf - d.FCf;
  const v = { vol: (d.Qf - d.Qp) * cm, price: (d.pf - d.p) * d.Qf, mq: (d.u * d.Qf - d.K) * d.c, mp: (d.c - d.cf) * d.K, le: (d.t * d.Qf - d.H) * d.w, lr: (d.w - d.wf) * d.H, fc: d.FC - d.FCf };
  return { ...v, flex: d.Qf * cm - d.FC, total: OPf - OPp, seven: sum(Object.values(v)) };
};
[[0, { Qp: 5000, p: 1500, u: 2, c: 150, t: 1.5, w: 400, FC: 2300000, Qf: 4600, pf: 1550, K: 9430, cf: 160, H: 6670, wf: 390, FCf: 2360000 }], [1, { Qp: 8000, p: 900, u: 1.5, c: 120, t: 0.8, w: 350, FC: 2900000, Qf: 8600, pf: 880, K: 12470, cf: 116, H: 7224, wf: 365, FCf: 2850000 }]].forEach(([vi, d]) => {
  const x = variances(d); ["flex", "vol", "mp", "le", "total"].forEach((k, i) => eq(`25 В${vi + 1} ${k}`, F(25, vi, i), x[k])); eq(`25 В${vi + 1} баланс отклонений`, x.seven, x.total);
});

/* ---------- 3. Генераторы ---------- */
const r2 = (v) => Math.round(v * 100) / 100;
const chk = {
  11: (g, d, q) => { const [b, a] = hilo(d.vols, d.costs); eqList("г11", right(q), d.mode === "rate" ? [b, a] : [a + b * d.vq], 0.006); const t = g.cond.find((x) => x.t === "table").rows.map((r) => nums(r.slice(1).join(" | "))); if (t.some((x, i) => x[0] !== d.vols[i] || x[1] !== d.costs[i])) fail("г11 таблица"); if (!Number.isInteger(b) || !Number.isInteger(a)) fail("г11 некруглые", b, a); },
  12: (g, d, q) => { const tov = d.M + d.Lb + d.O + d.N0 - d.N1, otg = tov + d.G0 - d.G1; eqList("г12", right(q), [{ tov, otg, real: otg + d.KR + d.UR }[d.mode]]); },
  13: (g, d, q) => eqList("г13", right(q), [d.mode === "wage" ? d.wage + d.trav + d.wage * (d.OPR / d.W) : d.mat + d.h * d.w + (d.mode === "hours" ? d.h : d.other) * (d.OPR / d.BP)]),
  14: (g, d, q) => { const diff = (d.Ob / d.B) * d.Bf - d.Of; eqList("г14", right(q), [Math.abs(diff)]); if ((diff > 0) !== /^Избыточное.*увеличить/.test(right(q)) || (diff < 0) !== /^Недостаточное.*уменьшить/.test(right(q))) fail("г14 вид", right(q), diff); },
  15: (g, d, q) => { if (d.mode === "q") { const qb = ((d.FCp + d.FCn) * 1000) / (d.p - ((d.mT + d.lT + d.iT) * 1000) / d.Q); if (!Number.isInteger(qb)) fail("г15 дробная ТБУ", qb); eqList("г15", right(q), [qb]); } else eqList("г15 руб", right(q), [d.FC / ((d.SR - d.VC) / d.SR)]); },
  16: (g, d, q) => { if (d.mode === "mos") { const qb = d.FC / (d.p - d.vcu); if (!Number.isInteger(qb)) fail("г16 ТБУ", qb); eqList("г16 ЗФП", right(q), [(d.Q - qb) * d.p, ((d.Q - qb) / d.Q) * 100], 0.051); } else { const cm = d.Q * (d.p - d.vcu), dol = cm / (cm - d.FC); eqList("г16 DOL", right(q), [dol, dol * d.g], 0.006); } },
  17: (g, d, q) => eqList("г17", right(q), [d.mode === "prod" ? d.S1 + (d.pct / 100) * d.S2 - d.G0 : (d.u * d.P1 + (d.pct / 100) * d.u * d.P2 - d.I0) * d.c]),
  18: (g, d, q) => {
    if (d.mode === "norm") { const pr = (d.cf - d.cn) * d.K, qt = (d.K - d.u * d.Q) * d.cn, s = right(q).split(";"); eqList("г18", right(q), [pr, qt]); if (/неблагоприятное/.test(s[0]) !== pr > 0 || /неблагоприятное/.test(s[1]) !== qt > 0) fail("г18 оценка", right(q)); }
    else eqList("г18 план", right(q), [(d.K - d.u * d.Qf) * d.cp, (d.cf - d.cp) * d.K]);
  },
  19: (g, d, q) => {
    const v = d.vm + d.vl + d.vo, f = d.FOH / d.Pq, E = d.I0 + d.Pq - d.S;
    const ac = d.S * d.p - (d.I0 * (v + f) + d.Pq * (v + f) - E * (v + f)) - d.vs * d.S - d.FSA, dc = d.S * d.p - (d.I0 * v + d.Pq * v - E * v) - d.vs * d.S - d.FOH - d.FSA;
    eq("г19 AC", q.fields[0].answer, ac); eq("г19 DC", q.fields[1].answer, dc); eq("г19 разница", ac - dc, (d.Pq - d.S) * f); if (E < 0) fail("г19 отрицательный запас");
  },
  20: (g, d, q) => {
    if (d.mode === "prod") {
      const rM = d.pools[0] / (d.h[0] * d.Q[0] + d.h[1] * d.Q[1]), rS = d.pools[1] / (d.s[0] + d.s[1]), rI = d.pools[2] / (d.i[0] + d.i[1]), X = d.X, oh = rM * d.h[X] * d.Q[X] + rS * d.s[X] + rI * d.i[X];
      eq("г20 ABC", q.fields[0].answer, { unit: d.d[X] + oh / d.Q[X], oh, profit: (d.price - d.d[X]) * d.Q[X] - oh }[d.ask], 0.01);
    } else { const x = d.g[d.X], [o, dl, hh, u] = d.rates; eq("г20 розница", q.fields[0].answer, x.rev - x.cogs - (x.ord * o + x.del * dl + x.hrs * hh + x.un * u)); }
  },
  21: (g, d, q) => {
    const a = d.mode === "vc" ? (d.FC + d.TP) / (d.p - d.vc0 - d.dv) : d.mode === "price" ? (d.FC + ((d.p0 - d.vc) * d.Q0 - d.FC)) / (d.p1 - d.vc) : (d.FC0 + d.dF + d.TP) / (d.p - d.vc);
    if (!Number.isInteger(a)) fail("г21 дробный объём", a); eq("г21", q.fields[0].answer, a);
  },
  22: (g, d, q) => {
    const cm = d.pr.map(([p, v]) => p - v), kit = sum(d.ratio.map((k, j) => k * cm[j]));
    if (d.mode === "units") eq("г22 шт", q.fields[0].answer, (d.FC / kit) * d.ratio[d.X]); else eq("г22 руб", q.fields[0].answer, d.FC / (kit / sum(d.ratio.map((k, j) => k * d.pr[j][0]))), 0.01);
  },
  23: (g, d, q) => {
    let inf, end;
    if (d.mode === "basic") { inf = (d.sh[0] * d.S[2] + d.sh[1] * d.S[1] + d.sh[2] * d.S[0]) / 100; end = d.O + inf + d.loan - (d.sup + d.wag + d.oth + d.int + d.eq); }
    else { inf = (d.sh[0] / 100) * d.S[2] * (1 - d.d / 100) + (d.sh[1] / 100) * d.S[1] + (d.sh[2] / 100) * d.S[0]; end = d.O + inf - ((d.pc / 100) * d.Pu[1] + (1 - d.pc / 100) * d.Pu[0] + d.W + d.OH - d.A); }
    eq("г23 поступления", q.fields[0].answer, inf); eq("г23 остаток", q.fields[1].answer, end); if (end <= 0 || d.O <= 0) fail("г23 остатки", d.O, end);
  },
  24: (g, d, q) => {
    const f = q.fields.map((x) => x.answer);
    if (d.mode === "order") { const D = Math.max(0, d.N - (d.Cap - d.S)), lost = D * (d.p - d.vc); eq("г24 заказ", f[0], d.N * (d.q - d.vc - d.e) - d.T0 - lost); eq("г24 мин. цена", f[1], d.vc + d.e + (d.T0 + lost) / d.N); if (f[0] === 0) fail("г24 нулевой эффект"); }
    else if (d.mode === "make") { const mk = d.U * d.vc + d.Av + d.Rent; eq("г24 произв.", f[0], mk); eq("г24 экономия", f[1], d.U * d.s - mk); eq("г24 порог", f[2], mk / d.U); }
    else if (d.mode === "drop") { const X = d.X, MD = d.Rv[X] - d.VC[X], OP = sum(d.Rv.map((r, j) => r - d.VC[j] - d.D[j])) - d.alpha * sum(d.Rv); eq("г24 МД", f[0], MD); eq("г24 изм.", f[1], -(MD - d.D[X])); eq("г24 после", f[2], OP - (MD - d.D[X]), 0.01); if (d.Rv[X] - d.VC[X] - d.D[X] - d.alpha * d.Rv[X] >= 0) fail("г24 продукт не убыточен"); }
    else {
      const k = d.cm.map((c, j) => c / d.h[j]), ord = [0, 1, 2].sort((a, b) => k[b] - k[a]); let left = d.H; const qty = [0, 0, 0];
      for (const j of ord) { qty[j] = Math.min(d.d[j], Math.floor(left / d.h[j])); left -= qty[j] * d.h[j]; }
      const part = qty.find((x, j) => x > 0 && x < d.d[j]);
      eq("г24 K", f[0], k[ord[0]]); eq("г24 частичный", f[1], part); eq("г24 ОП", f[2], sum(qty.map((x, j) => x * d.cm[j])) - d.FC);
      if (sum(d.d.map((x, j) => x * d.h[j])) <= d.H) fail("г24 ресурс не ограничен");
    }
  },
  25: (g, d, q) => { const x = variances(d); d.keys.forEach((k, i) => eq(`г25 ${k}`, q.fields[i].answer, x[k])); eq("г25 баланс", x.seven, x.total); ["vol", "price", "mq", "mp", "le", "lr", "fc"].forEach((k) => { if (x[k] === 0) fail("г25 нулевое отклонение", k); }); },
};
for (let n = 1; n <= 25; n++) {
  const sigs = new Set();
  const one = (g, where) => {
    if (/NaN|undefined|Infinity/.test(JSON.stringify([g.cond, g.quiz, g.sol, g.open]))) fail("NaN", where);
    shape(where, g.quiz, g.open);
    if (n >= 24 && !g.open) fail("нет open", where);
    sigs.add(JSON.stringify(g.cond));
  };
  for (let s = 1; s <= 400; s++) {
    let g; try { g = EXGEN.make(n, s); } catch (e) { fail("ошибка генератора", n, s, e.message); continue; }
    one(g, `г${n} сид ${s}`);
    if (n >= 11) { if (!g.data) fail("нет data", n); else try { chk[n](g, g.data, g.quiz); } catch (e) { fail("проверка", n, s, e.message); } }
  }
  if (n <= 10) { const size = EXGEN.poolSize(n); if (!(size >= 6 && size <= 10)) fail("размер банка", n, size); for (let i = 0; i < size; i++) one(EXGEN.make(n, 7, i), `банк ${n}.${i}`); if (sigs.size !== size) fail("в банке повторы", n, sigs.size, size); }
  else { if (EXGEN.poolSize(n) !== Infinity) fail("poolSize", n); if (sigs.size < 200) fail("мало разных условий", n, sigs.size); }
}
console.log(bad ? `Ошибок: ${bad}` : "Экзамен и генераторы: всё сошлось");
process.exit(bad ? 1 : 0);
