// Проверка контрольной 2026/2027: ответы слитых заданий пересчитаны отдельно, генераторы прогоняются на 400 сидах каждый.
// Запуск: node src/krtest.mjs
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ["kr.js", "krgen.js"]) vm.runInContext(fs.readFileSync(path.join(here, f), "utf8"), ctx);
const { KR, KRGEN } = ctx.window; let bad = 0;
const eq = (name, got, want) => { if (Math.abs(got - want) > 0.006) { bad++; console.log("НЕ СОШЛОСЬ", name, got, "≠", want); } };
const ans = (n, vi = 0) => { const q = KR.tasks[n - 1].v[vi].quiz; return q.type === "choice" ? q.answer : q.fields[0].answer; };
// Расчёты заново
eq("10", ans(10), 1); /* 920−540+80−50 = 410 → «Б» */ eq("10 число", 920 - 540 + 80 - 50, 410);
eq("11", ans(11), 0); eq("11 число", 240000 / 1.2 + 36000 / 1.2, 230000);
eq("12", ans(12), 3); eq("12 число", 7 * 950 + 5 * 980, 11550);
eq("13", ans(13), 0); eq("13 число", 240000 - 240000 / 48 * 18, 150000);
eq("14", ans(14), 1); eq("14 число", 129000 - 122000, 7000);
eq("15", ans(15), 3); eq("15 проценты", Math.round(12e6 * 0.15 * 85 / 365), 419178); eq("15 декабрь", Math.round(12e6 * 0.15 * 31 / 365), 152877);
eq("16", ans(16), 0); eq("16 число", 950000 - 200000 - 70000, 680000);
eq("17", ans(17), 2); eq("17 число", 250000 + 3400000 - 442000 - 3150000, 58000);
eq("18", ans(18), 0); eq("18 число", (650 / 400) / (500 / 400) - 1, 0.3);
eq("19 В1", ans(19, 1), (420 + 200 - 190) + (210 + 190 + 110 + 50) + 290 + (280 - 130 - 90));
eq("19 В2", ans(19, 0), (200 + 120 - 160) + (150 + 160 + 90 + 70) + 180 + (120 - 80));
eq("19 В3 (фото 15.12)", ans(19, 2), (250 + 150 - 130) + (130 + 130 + 70 + 76) + 220 + (140 - 90 - 20));
eq("20 В3 (фото 15.12)", ans(20, 2), (700 + 90 - 180 - 130) + (420 + 350 + 18));
eq("21 В3 (лист 15.12)", ans(21, 2), 21600 / 1.2 - (400 + 14400 / 1.2 - 500) - 1100 - 1400);
eq("22 В3 (лист 15.12)", ans(22, 2), Math.round((54000 / 1.2 - 26000 - 1400 - 3100 - 4900) / (54000 / 1.2) * 10000) / 100);
eq("23 В3 (лист 15.12)", ans(23, 1), 19300 - 8900 - 3150 - 850 - 20);
{ const f = KR.tasks[23].v[1].quiz.fields.map((x) => x.answer), raw = 3500 / 300 * 180, am = 1200 / 5 * 6 / 12, cs = raw + 900 + am, rev = 7200 / 1.2;
  eq("24 В3 себестоимость", f[0], cs); eq("24 В3 прибыль", f[1], rev - cs - 250 - 150); eq("24 В3 оборудование", f[2], 1200 - am);
  eq("24 В3 ФИФО", f[3], rev - (180 * 2000 / 200 + 900 + am) - 400); eq("24 В3 уменьш. остаток", f[4], rev - (raw + 900 + 1200 * 0.4 / 2) - 400); eq("24 В3 оборудование ум. ост.", f[5], 1200 - 1200 * 0.4 / 2); }
eq("20 В1", ans(20, 1), (1000 + 55 - 90 - 110) + (190 + 200 + 12));
eq("20 В2", ans(20, 0), (500 + 95 - 110 - 130) + (380 + 400 + 25));
eq("21 В1", ans(21, 1), 22800 / 1.2 - (480 + 15600 / 1.2 - 580) - 1200 - 1500);
eq("21 В2", ans(21, 0), 18000 / 1.2 - (350 + 12000 / 1.2 - 450) - 950 - 1150);
eq("22 В1", ans(22, 1), Math.round((36000 / 1.2 - 18000 - 1000 - 2400 - 3600) / (36000 / 1.2) * 10000) / 100);
eq("22 В2", ans(22, 0), Math.round((45000 / 1.2 - 22000 - 1100 - 2900 - 3850) / (45000 / 1.2) * 10000) / 100);
eq("23", ans(23), 32800 - 16300 - 5900 - 1450 - 50);
const cost = 150 * 9 + 50 * 12 + 750 + 900 / 5 * 8 / 12;
eq("24", ans(24), 6600 / 1.2 - cost - 200 - 150);
eq("25", ans(25), 4620 - 2900 - 750 - 200 - 150);
eq("25 сверка", 2330 + 120 - (6600 - 4620) - 100 * 12 + (3780 - 2900) + (1100 - 630), 620);
// Форма слитых заданий
KR.tasks.forEach((t) => t.v.forEach((v, vi) => { const q = v.quiz; if (q.type === "choice" && (!q.ow || q.ow.length !== q.options.length)) { bad++; console.log("нет ow", t.n, vi); } }));
// Генераторы
for (let n = 1; n <= 25; n++) for (let s = 1; s <= 400; s++) {
  let t; try { t = KRGEN.make(n, s); } catch (e) { bad++; console.log("ошибка генератора", n, s, e.message); continue; }
  const j = JSON.stringify([t.cond, t.quiz, t.sol]), q = t.quiz;
  if (/NaN|undefined|Infinity/.test(j)) { bad++; console.log("NaN", n, s); }
  if (q.type === "choice" && (q.options.length !== 4 || new Set(q.options).size !== 4 || q.ow.length !== 4)) { bad++; console.log("варианты", n, s, q.options); }
}
console.log(bad ? `Ошибок: ${bad}` : "Контрольная и генераторы: всё сошлось");
process.exit(bad ? 1 : 0);
