/* Задания экзамена по темам преподавателя (номера банка 26–40). Общие помощники и реестр.
   Каждый файл src/exm2/NN-*.js добавляет в window.EXM2 задания (tasks), генераторы похожих заданий (gen) и проверки ответов генераторов (check).
   Сборка (build.mjs) склеивает файлы папки по алфавиту, _lib.js идёт первым. Проверка: node src/ex2test.mjs */
window.EXM2 = window.EXM2 || { tasks: [], gen: {}, check: {}, vcheck: {}, meta: {} };
window.EX2LIB = (function () {
  const P = (text) => ({ t: "p", text });
  const T = (head, rows, opt = {}) => ({ t: "table", head, rows, ...opt });
  const N = (kind, text) => ({ t: "note", kind, text }); // kind: "tip" (подсказка) или "trap" (ловушка)
  const F = (text, note) => ({ t: "formula", text, note });
  const EX = (title, steps, result) => ({ t: "example", title, steps, result });
  const L = (items, ordered = true) => ({ t: "list", ordered, items });
  const R = { align: ["l", "r"] }, R3 = { align: ["l", "l", "r"] };
  const C = (options, answer, why, ow) => ({ type: "choice", keep: true, q: "Выбери один ответ", options, answer, why, ow });
  const FLD = (fields, why) => ({ type: "fields", q: "Ответ", fields: fields.map(([label, answer, tol]) => ({ label, answer, tol: tol || 0 })), why });
  function rngOf(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ri = (r, a, b, step = 1) => a + step * Math.floor(r() * (Math.floor((b - a) / step) + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nf = (v, d = 0) => { const s = Math.abs(v).toFixed(d).replace(".", ","); const [i, f] = s.split(","); return (v < 0 && Number(s.replace(",", ".")) !== 0 ? "−" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (f ? "," + f : ""); };
  const r2 = (v) => Math.round(v * 100) / 100;
  const fx = (v) => { const x = r2(v); return nf(x, Number.isInteger(x) ? 0 : Number.isInteger(r2(x * 10)) ? 1 : 2); };
  const rub = (v) => `${fx(v)} руб.`, th = (v) => `${fx(v)} тыс. руб.`;
  const sg = (v) => (v > 0 ? "+" : "") + fx(v);
  const pct = (v) => `${fx(v)} %`;
  /* Выбор ответа: верное значение и типичные ошибки [значение, почему так выходит]. Варианты перемешаны, у каждого пояснение.
     f — как показывать значение (например, rub), key — по чему сравнивать на совпадение, allowNeg — допускать ли ≤ 0. */
  function choice(r, correct, okWhy, wrongs, f = (x) => x, key = (v) => String(v), allowNeg = false) {
    const seen = new Set([key(correct)]), list = [];
    for (const [v, w] of wrongs) { const k = key(v); if (v == null || seen.has(k) || (typeof v === "number" && (!isFinite(v) || (!allowNeg && v <= 0)))) continue; seen.add(k); list.push([v, w]); if (list.length === 3) break; }
    let bump = 1;
    const stepV = typeof correct === "number" ? Math.max(1, Math.abs(correct) * 0.1) : 1;
    while (list.length < 3 && typeof correct === "number" && bump < 40) { const v = Math.round((correct + stepV * Math.ceil(bump / 2) * (bump % 2 ? 1 : -1)) * 100) / 100; bump++; if (seen.has(key(v)) || (!allowNeg && v <= 0)) continue; seen.add(key(v)); list.push([v, `Такую сумму не даёт ни один шаг верного расчёта. Правильно: ${f(correct)}.`]); }
    const all = shuffle(r, [[correct, okWhy, true], ...list]);
    return { type: "choice", keep: true, q: "Выбери один ответ", options: all.map((x) => f(x[0])), answer: all.findIndex((x) => x[2]), why: okWhy, ow: all.map((x) => x[1]) };
  }
  return { P, T, N, F, EX, L, R, R3, C, FLD, rngOf, ri, pick, shuffle, nf, r2, fx, rub, th, sg, pct, choice };
})();
window.EXGEN2 = {
  make(n, seed) { const X = window.EXM2; return X.gen[n](window.EX2LIB.rngOf(seed * 31 + n)); },
  poolSize: () => Infinity,
};
