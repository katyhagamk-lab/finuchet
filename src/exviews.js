  /* ===================== Экзамен по всему курсу (финансовый и управленческий учёт): обзор, курс, задания, тренажёр, пробный экзамен =====================
     Вставляется сборкой (build.mjs) внутрь app.js на место метки и пользуется его функциями.
     Задания НЕ слитые. Финансовый учёт (темы 1–4) — генераторы контрольной с новыми числами, управленческий (темы 5–7) —
     банк заданий в формате экзамена (exm.js), составленный по материалам курса. Об этом сказано на каждой странице с заданиями. */
  const EXD = window.EXM && window.EXM.tasks ? window.EXM : { meta: { total: 0, minutes: 120, title: "Экзамен по управленческому учёту", points: {}, facts: [], notLeak: "" }, tasks: [], blocks: [] };
  /* Задания по темам экзамена от преподавателя (банк 26–40, папка src/exm2) добавляются к банку управленческого учёта 1–25 */
  const EX2 = window.EXM2 && window.EXM2.tasks ? window.EXM2.tasks.slice().sort((a, b) => a.n - b.n) : [];
  const EXG = window.EXGEN ? { make: (n, seed, idx) => (n > 25 && window.EXGEN2 ? window.EXGEN2.make(n, seed, idx) : window.EXGEN.make(n, seed, idx)), poolSize: (n) => (n > 25 ? Infinity : window.EXGEN.poolSize(n)) } : null;
  const XT = EXD.tasks.concat(EX2), XMAP = {}; XT.forEach((t) => (XMAP[t.n] = t));
  const XN = XT.reduce((a, t) => Math.max(a, t.n), 0);
  const exT = (n) => XMAP[n] || XT[0];
  const exQ = (n, vi) => `ex.${n}.${vi}`;
  const exOpenQ = (n, vi) => `ex.${n}.${vi}.open`;
  /* Номер экзамена (1–20), к которому готовит задание банка управленческого учёта. В банке по нескольку заданий на номер:
     на экзамене под этим номером может оказаться любая из их тем. Хранение прогресса — по номеру в банке (ex.N.V). */
  /* 19.12.2026: раскладка по темам из описания экзамена преподавателем (голосовое одногруппницы). Первые 10 заданий — короткие расчёты,
     11–20 — бюджеты, кассовый разрыв, дополнительное финансирование и комплексный анализ «затраты — объём — прибыль». Номера внутри частей — допущение. */
  const EX_POS = { 1: [27], 2: [28], 3: [30], 4: [26, 15, 16], 5: [31], 6: [17], 7: [32, 18], 8: [33], 9: [41, 12], 10: [42, 29], 11: [43], 12: [44], 13: [45], 14: [46, 21], 15: [34], 16: [36, 37, 35, 23], 17: [47], 18: [48, 38], 19: [39, 24], 20: [40, 22] };
  const EX_NO = {}; Object.entries(EX_POS).forEach(([p, ks]) => ks.forEach((k) => (EX_NO[k] = +p)));
  const exNo = (n) => EX_NO[n] || "+";
  /* «Задание 7» для заданий из раскладки, «Дополнительное задание» — для тем банка, которых нет в описании экзамена */
  const exName = (n) => (EX_NO[n] ? `Задание ${EX_NO[n]}` : "Дополнительное задание");
  /* Задания контрольной (финансовый учёт) по номерам экзамена */
  const KR_POS = { 1: [11], 2: [12], 3: [22] };
  const KR_NO = {}; Object.entries(KR_POS).forEach(([p, ks]) => ks.forEach((k) => (KR_NO[k] = +p)));
  const exNos = (ns) => [...new Set(ns.map(exNo))].sort((a, b) => a - b);
  /* Под какими номерами экзамена идут задания такого же типа, как задание N контрольной */
  const krExamNo = (k) => String(KR_NO[k] || "");
  const exPts = (n) => (exT(n) && exT(n).pts) || ((EXD.meta.points || {})[n]) || 0;
  const exPtsWord = (p) => `${p} ${plural(p, "балл", "балла", "баллов")}`;
  const EX_MAX = 100;
  XT.forEach((t) => t.v.forEach((v, vi) => {
    QREG[exQ(t.n, vi)] = { item: v.quiz, bankRef: { label: `Экзамен, ${exName(t.n).toLowerCase()}: ${t.topic}${t.v.length > 1 ? `, вариант ${vi + 1}` : ""}`, link: `et/${t.n}/${vi + 1}`, cond: v.cond } };
    if (v.open) QREG[exOpenQ(t.n, vi)] = { item: v.open, bankRef: { label: `Экзамен, ${exName(t.n).toLowerCase()}: ${t.topic}, письменный вывод`, link: `et/${t.n}/${vi + 1}`, cond: [] } };
  }));
  const exSt = () => (S.exs = S.exs || {});
  const exM = () => (S.exmock = S.exmock || { active: null, history: [] });
  const exOk = (n, vi) => isOk(exQ(n, vi));
  const exDone = (n) => exT(n).v.every((_, vi) => exOk(n, vi));
  const exTried = (n) => exT(n).v.some((_, vi) => isTried(exQ(n, vi)));
  const exWrong = (n) => exT(n).v.some((_, vi) => { const q = S.quiz[exQ(n, vi)]; return q && q.ok === false; });
  const exSimBest = (n) => (exSt()[n] || {}).best || 0;
  const EX_GOAL = 3;
  const exStepDone = (n) => exDone(n) && exSimBest(n) >= EX_GOAL;
  const exLessonsOf = (n) => (exT(n).lessons || []).map((id) => LMAP[id]).filter(Boolean);
  const exTasksFor = (lid) => XT.filter((t) => (t.lessons || []).includes(lid)).map((t) => t.n);
  const exTheoryPct = (n) => { const ls = exLessonsOf(n); return ls.length ? ls.filter((l) => lessonState(l) === "done").length / ls.length : 1; };
  const exStepPct = (n) => (exDone(n) ? 0.4 : exTried(n) ? 0.15 : 0) + Math.min(exSimBest(n), EX_GOAL) / EX_GOAL * 0.4 + exTheoryPct(n) * 0.2;
  /* Готовность к экзамену считается по составу варианта (EX_PLAN): у каждого номера своя доля баллов,
     а готовность номера — средняя по банку, из которого он берётся (шаги курса контрольной или банка УУ) */
  function exReadiness() { let a = 0, m = 0; EX_PLAN.forEach((g) => { a += xpGroupPct(g) * g.pts * g.ns.length; m += g.pts * g.ns.length; }); return m ? Math.round((a / m) * 100) : 0; }
  const exBest = (kind, v) => exM().history.filter((r) => r.kind === kind && (v == null || r.v === v)).reduce((a, r) => Math.max(a, r.pts), -1);
  const MG_LESSONS = () => LESSONS.filter((l) => l.mod.part === "mgmt");

  /* ---------- Состав варианта: 20 заданий, 100 баллов (методические указания), темы — по описанию экзамена преподавателем ----------
     Методические указания: тесты по 2 балла, расчёты с выбором ответа по 4, расчёты с открытым ответом по 6, развёрнутый ответ по 8,
     одно задание повышенной сложности на 10. Преподаватель: первые 10 заданий — точка безубыточности, запас прочности, целевая прибыль,
     поступления, платежи, денежный поток, FIFO и AVCO, запасы, гибкий бюджет и отклонения, дебиторская и кредиторская задолженность,
     рентабельность, налог на добавленную стоимость «включая / не включая»; дальше — бюджет доходов и расходов из прогноза, бюджет движения
     денежных средств из графика, кассовый разрыв из-за отсрочек и скидок с рекомендацией, оценка дополнительного финансирования;
     последнее — комплексный анализ «затраты — объём — прибыль». 21.12.2026 пришёл слив экзамена (задания 9–14, 17, 18, банк 41–48):
     они стоят под своими номерами, баллы по листам 9–12 — 4, 13–14 — 6, 17–18 — 8; отсюда 1–3 по 2 балла, 4–12 по 4, 13–16 по 6
     (3×2 + 9×4 + 4×6 + 3×8 + 10 = 100). Темы номеров 1–8, 15, 16, 19, 20 — допущение.
     pool — откуда берётся задание в пробном экзамене с новыми числами, v — состав готовых вариантов 1 и 2.
     kr:N — задание N контрольной (KRGEN), ex:N — задание N банка экзамена (EXM / EXGEN, 26–40 — EXM2 / EXGEN2). */
  const xpKR = (...ks) => ks.map((k) => `kr:${k}`), xpEX = (...ks) => ks.map((k) => `ex:${k}`), xpR = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const EX_PLAN = [
    { ns: [1], pts: 2, kind: "Тест: короткий расчёт", part: "p1", title: "Налог на добавленную стоимость (НДС): «включая» и «не включая»", pool: ["ex:27", "kr:11"], v: [["ex:27"], ["kr:11"]] },
    { ns: [2], pts: 2, kind: "Тест: короткий расчёт", part: "p1", title: "Запасы: метод «первым поступил — первым выбыл» (FIFO) и средневзвешенная себестоимость (AVCO)", pool: ["ex:28", "kr:12"], v: [["ex:28"], ["kr:12"]] },
    { ns: [3], pts: 2, kind: "Тест: короткий расчёт", part: "p1", title: "Рентабельность по прибыли", pool: ["ex:30", "kr:22"], v: [["ex:30"], ["kr:22"]] },
    { ns: [4], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Точка безубыточности (ТБУ), запас прочности и объём продаж для целевой прибыли", pool: ["ex:26", "ex:15", "ex:16"], v: [["ex:26"], ["ex:15"]] },
    { ns: [5], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Поступления, платежи и денежный поток", pool: ["ex:31"], v: [["ex:31"], ["ex:31"]] },
    { ns: [6], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Запасы в бюджете: производство и закупки", pool: ["ex:17"], v: [["ex:17"], ["ex:17"]] },
    { ns: [7], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Гибкий бюджет и отклонения по материалам: материалоёмкость и цена", pool: ["ex:32", "ex:18"], v: [["ex:32"], ["ex:18"]] },
    { ns: [8], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Отклонения по труду: трудоёмкость и ставка", pool: ["ex:33"], v: [["ex:33"], ["ex:33"]] },
    { ns: [9], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Себестоимость выпуска при попроцессном методе", pool: ["ex:41", "ex:12"], v: [["ex:41"], ["ex:41"]] },
    { ns: [10], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Дебиторская задолженность на конец месяца и выручка", pool: ["ex:42", "ex:29"], v: [["ex:42"], ["ex:42"]] },
    { ns: [11], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Гибкий бюджет: прибыль по бюджету и отклонение из-за объёма продаж", pool: ["ex:43"], v: [["ex:43"], ["ex:43"]] },
    { ns: [12], pts: 4, kind: "Расчёт с выбором ответа", part: "p1", title: "Отклонения переменных общепроизводственных расходов: по ставке и по эффективности", pool: ["ex:44"], v: [["ex:44"], ["ex:44"]] },
    { ns: [13], pts: 6, kind: "Расчёт с открытым ответом", part: "p2", title: "Производить или покупать: экономический эффект и точка безразличия", pool: ["ex:45"], v: [["ex:45"], ["ex:45"]] },
    { ns: [14], pts: 6, kind: "Расчёт с открытым ответом", part: "p2", title: "Реклама и объём продаж: прибыль сейчас, прогноз и минимальный объём", pool: ["ex:46", "ex:21"], v: [["ex:46"], ["ex:46"]] },
    { ns: [15], pts: 6, kind: "Расчёт с открытым ответом", part: "p2", title: "Бюджет доходов и расходов (БДР) из прогноза", pool: ["ex:34"], v: [["ex:34"], ["ex:34"]] },
    { ns: [16], pts: 6, kind: "Расчёт с открытым ответом", part: "p2", title: "Бюджет движения денежных средств (БДДС), кассовый разрыв и дополнительное финансирование", pool: ["ex:36", "ex:37", "ex:35", "ex:23"], v: [["ex:36"], ["ex:37"]] },
    { ns: [17], pts: 8, kind: "Расчёт и письменный вывод", part: "p2", title: "Бюджет производства, бюджет доходов и расходов (БДР), рентабельность и запас прочности", pool: ["ex:47"], v: [["ex:47"], ["ex:47"]] },
    { ns: [18], pts: 8, kind: "Расчёт и письменный вывод", part: "p2", title: "Бюджет движения денежных средств (БДДС), платёжеспособность и кассовый разрыв: отсрочки и скидки", pool: ["ex:48", "ex:38"], v: [["ex:48"], ["ex:48"]] },
    { ns: [19], pts: 8, kind: "Расчёт и письменный вывод", part: "p2", title: "Дополнительное финансирование; можно ли дать скидку: специальный заказ", pool: ["ex:39", "ex:24"], v: [["ex:39"], ["ex:24"]] },
    { ns: [20], pts: 10, kind: "Комплексная задача повышенной сложности", part: "p2", title: "Комплексный анализ «затраты — объём — прибыль» (CVP): что производить и можно ли дать скидку", pool: ["ex:40", "ex:22"], v: [["ex:40"], ["ex:40"]] },
  ];
  /* Для таблицы «как устроен вариант»: соседние строки одного типа и части — одной строкой */
  const exPlanRows = () => EX_PLAN.reduce((acc, g) => { const l = acc[acc.length - 1]; if (l && l.kind === g.kind && l.part === g.part && l.pts === g.pts && l.ns[l.ns.length - 1] + 1 === g.ns[0]) { l.ns = [...l.ns, ...g.ns]; l.gs.push(g); } else acc.push({ kind: g.kind, part: g.part, pts: g.pts, ns: [...g.ns], gs: [g] }); return acc; }, []);
  const EX_N = EX_PLAN.reduce((a, g) => a + g.ns.length, 0);
  /* Вопросы на соответствие из уроков: [0] — финансовый учёт, [1] — управленческий */
  let LS_CACHE = null;
  const lsPool = () => LS_CACHE || (LS_CACHE = LESSONS.reduce((acc, l) => { (l.sections || []).forEach((s, si) => (s.quiz || []).forEach((q, qi) => { if (q.type === "sort" && q.items.length >= 3 && q.items.length <= 6 && q.buckets.length <= 5) acc[l.mod.part === "mgmt" ? 1 : 0].push({ l, q, key: `${l.id}.s${si}.q${qi}` }); })); return acc; }, [[], []]));
  const LS_GOAL = 4;
  const lsSolved = (k) => lsPool()[k].filter((e) => isOk(e.key)).length;
  const lsPct = (k) => Math.min(1, lsSolved(k) / LS_GOAL);
  /* Номер экзамена и его темы: задание контрольной, задание банка управленческого учёта или тесты на соответствие */
  const exThemes = (g) => g.pool.map((x) => xpSrc(x));
  const exThemeDone = (p) => (p.s === "kr" ? stepDone(p.k) : p.s === "ex" ? exStepDone(p.k) : lsSolved(p.k) >= LS_GOAL);
  const exItemDone = (g) => exThemes(g).every(exThemeDone);
  const XP_PART = { p1: "часть 1: короткие расчёты", p2: "часть 2: бюджеты, финансирование, анализ", fin: "финансовый учёт", mgmt: "управленческий учёт", any: "финансовый или управленческий учёт" };
  const XP_CLS = { p1: "fin", p2: "mgmt" };
  const xpSrc = (s) => { const [src, k] = s.split(":"); return { s: src, k: +k }; };
  const xpPct = (p) => (p.s === "kr" ? stepPct(p.k) : p.s === "ls" ? lsPct(p.k) : exT(p.k) ? exStepPct(p.k) : 0);
  const xpGroupPct = (g) => { const pool = g.pool.map(xpSrc); return pool.reduce((a, p) => a + xpPct(p), 0) / pool.length; };
  const xpRange = (ns) => (ns.length > 1 ? `${ns[0]}–${ns[ns.length - 1]}` : `${ns[0]}`);
  const xpRng = (seed) => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const xpSize = (p) => { if (p.s === "ls") return lsPool()[p.k].length || 1; const G = p.s === "kr" ? KG : EXG; return G && G.poolSize ? G.poolSize(p.k) : Infinity; };
  /* Какие задания попадут в вариант: готовые варианты — по таблице v, новый вариант — случайно из банков */
  function exPicks(kind, v, seed) {
    const r = xpRng(seed), out = [];
    EX_PLAN.forEach((g) => {
      let src;
      if (kind === "var") src = g.v[v].map(xpSrc);
      else {
        const pool = g.pool.map(xpSrc);
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        src = pool.slice(0, g.ns.length).sort((a, b) => (a.s === b.s ? a.k - b.k : a.s === "kr" ? -1 : 1));
      }
      g.ns.forEach((n, i) => {
        const p = Object.assign({ n, pts: g.pts }, src[i]);
        if (kind === "var" && p.s === "ex") p.vi = Math.min(v, exT(p.k).v.length - 1);
        else { p.seed = kind === "var" ? 7000 + v * 1000 + p.k : seed + n * 101; const size = xpSize(p); if (isFinite(size)) p.idx = kind === "var" ? (v * 4 + p.k) % size : (seed + n) % size; }
        out.push(p);
      });
    });
    return out;
  }
  /* Одно задание варианта по его источнику */
  function exBuild(p) {
    if (p.s === "ls") { const pool = lsPool()[p.k], e = pool[(p.idx || 0) % pool.length]; return { n: p.n, s: "ls", k: p.k, part: p.k ? "mgmt" : "fin", topic: e.l.title, pts: p.pts, caseCond: null, cond: [], quiz: e.q, open: null, sol: [] }; }
    if (p.s === "kr") { const t = krT(p.k), g = KG.make(p.k, p.seed, p.idx); return { n: p.n, s: "kr", k: p.k, part: "fin", topic: t.topic, pts: p.pts, caseCond: g.caseCond || null, cond: g.cond, quiz: g.quiz, open: g.open || null, sol: g.sol }; }
    const t = exT(p.k), base = { n: p.n, s: "ex", k: p.k, part: "mgmt", topic: t.topic, pts: p.pts, caseCond: null };
    if (p.vi != null) { const v = t.v[p.vi]; return Object.assign(base, { vi: p.vi, cond: v.cond, quiz: v.quiz, open: v.open || null, sol: v.sol }); }
    const g = EXG.make(p.k, p.seed, p.idx);
    return Object.assign(base, { cond: g.cond, quiz: g.quiz, open: g.open || null, sol: g.sol });
  }
  /* Попытки, начатые до смешанного экзамена: тогда все 25 заданий были из банка УУ */
  const exLegacy = (a) => XT.filter((t) => t.n <= 25).map((t) => { const size = EXG && EXG.poolSize ? EXG.poolSize(t.n) : Infinity; return a.kind === "var" ? { n: t.n, s: "ex", k: t.n, pts: exPts(t.n), vi: Math.min(a.v, t.v.length - 1) } : { n: t.n, s: "ex", k: t.n, pts: exPts(t.n), seed: a.seed + t.n * 101, idx: isFinite(size) ? (a.seed + t.n) % size : undefined }; });
  const krStepsDone = () => KT.filter((t) => stepDone(t.n)).length;
  const exAllSteps = () => EX_PLAN.filter(exItemDone).length;
  /* Таблица «как устроен вариант» с готовностью по каждой группе номеров */
  function exPlanHTML() {
    return `<div class="white ex-plan">${exPlanRows().map((g) => { const pct = Math.round((g.gs.reduce((a, x) => a + xpGroupPct(x) * x.ns.length, 0) / g.ns.length) * 100); return `<div class="ex-plan-row"><b class="dots">${xpRange(g.ns)}</b><div><span>${esc(g.kind)}</span><small>${exPtsWord(g.pts)}${g.ns.length > 1 ? " каждое" : ""} · ${g.gs.map((x) => `${x.ns[0]} — ${esc(x.title)}`).join("; ")}</small></div><span class="tag ${pct >= 67 ? "lime" : ""}" title="Готовность по банку заданий">${pct} %</span></div>`; }).join("")}</div>`;
  }

  function exThemeNext(g, p) {
    const n = g.ns[0];
    if (p.s === "ex") { const l = exLessonsOf(p.k).find((x) => lessonState(x) !== "done"), tp = exT(p.k).topic;
      if (l && !exTried(p.k)) return { title: `Теория к заданию ${n}: ${l.title}`, link: `l/${l.id}`, n: p.k, no: n };
      if (!exDone(p.k)) return { title: `Задание ${n}: ${tp}`, link: `et/${p.k}`, n: p.k, no: n };
      return { title: `Тренажёр к заданию ${n} («${tp}»): ещё ${EX_GOAL - exSimBest(p.k)} верно подряд`, link: `esim/${p.k}`, n: p.k, no: n }; }
    if (p.s === "kr") { const l = lessonsOf(p.k).find((x) => lessonState(x) !== "done"), tp = krT(p.k).topic;
      if (l && !leakTried(p.k)) return { title: `Теория к заданию ${n}: ${l.title}`, link: `l/${l.id}`, fin: p.k, no: n };
      if (!leakDone(p.k)) return { title: `Задание ${n}: ${tp}`, link: `kr/${p.k}`, fin: p.k, no: n };
      return { title: `Тренажёр к заданию ${n} («${tp}»): ещё ${SIM_GOAL - simBest(p.k)} верно подряд`, link: `sim/${p.k}`, fin: p.k, no: n }; }
    return { title: `Задание ${n}: тесты на соответствие (${p.k ? "управленческий" : "финансовый"} учёт), решено ${Math.min(lsSolved(p.k), LS_GOAL)} из ${LS_GOAL}`, link: `esort/${p.k}`, no: n };
  }
  /* Сначала управленческий учёт (к контрольной его не готовили), потом финансовый, потом тест на соответствие */
  function exNext() {
    if (!XN) { const l = MG_LESSONS().find((x) => lessonState(x) !== "done"); return l ? { title: l.title, link: `l/${l.id}`, n: 0 } : { title: "Теория управленческого учёта", link: "theory", n: 0 }; }
    for (const g of EX_PLAN) for (const p of exThemes(g)) if (!exThemeDone(p)) return exThemeNext(g, p);
    if (exBest("var", 0) < EX_MAX) return { title: `Вариант 1 на время: цель ${EX_MAX} из ${EX_MAX} баллов`, link: "etasks", n: 0 };
    if (exBest("var", 1) < EX_MAX) return { title: `Вариант 2 на время: цель ${EX_MAX} из ${EX_MAX} баллов`, link: "etasks", n: 0 };
    return { title: "Пробный экзамен с новыми числами: цель 90+ баллов", link: "emock", n: 0 };
  }

  const exDaysLeft = () => { if (!S.exDate) return null; const d = new Date(S.exDate + "T00:00:00"), t = new Date(today() + "T00:00:00"); return Math.round((d - t) / 86400000); };
  const exKindTag = (t) => `<span class="tag">${esc(t.kind)}</span><span class="tag lime">${exPtsWord(exPts(t.n))}</span>`;
  const exStat = (n) => (exStepDone(n) ? "ok" : exWrong(n) ? "bad" : exTried(n) ? "seen" : "");
  const exChips = (cur) => `<div class="chips" style="margin-bottom:20px">${[["e", "Обзор"], ["eleak", "Сливы"], ["ecourse", "Курс"], ["etasks", "Задания"], ["esim", "Тренажёр"], ["emock", "Пробный экзамен"], ["mistakes", "Ошибки"]].map(([k, t]) => `<a class="chip ${cur === k ? "on" : ""}" href="#/${k}">${t}</a>`).join("")}</div>`;
  const exHonest = () => `<div class="b-note tip ex-honest"><b>Что здесь слитое, а что нет</b><span>${md(EX_NOT_LEAK || EXD.meta.notLeak || "Слитых заданий экзамена нет. Задания по управленческому учёту составлены по материалам курса (темы 5–7), по финансовому — те же типы, что на контрольной, с новыми числами. Настоящие задания будут другими, но проверяют то же самое.")}</span></div>`;
  const exEmpty = () => `<div class="empty"><p class="h-sm">Задания экзамена готовятся</p><p>Пока проходи теорию управленческого учёта.</p><a class="pill ink" href="#/theory" style="margin-top:14px">К теории</a></div>`;
  const exGroups = () => { const by = {}; XT.forEach((t) => { const p = exPts(t.n); (by[p] = by[p] || []).push(t); }); return Object.keys(by).map(Number).sort((a, b) => a - b).map((p) => ({ p, list: by[p] })); };
  const EX_GROUP_T = { 2: "Тесты", 4: "Расчёты с выбором ответа", 6: "Расчёты с числовым ответом", 8: "Ситуационная задача с выводом", 10: "Задача повышенной сложности" };

  /* Темы из описания экзамена преподавателем (19.12.2026): что уметь, номера экзамена, уроки */
  const EX_TOPICS = [
    { t: "Точка безубыточности (ТБУ), запас прочности, объём продаж для целевой прибыли", can: "Считать точку безубыточности в штуках и в рублях, запас прочности в рублях и процентах, объём продаж для целевой прибыли до и после налога; цену «включая налог на добавленную стоимость» сначала очищать от налога.", ns: [4, 14, 20], ls: ["m11-l02", "m11-l03", "m11-l04", "m11-l05", "m11-l06", "m11-l08"] },
    { t: "Налог на добавленную стоимость (НДС): «включая» и «не включая»", can: "Понимать, где сумма с налогом, а где без: выручка и расходы в бюджете доходов и расходов — без налога, поступления, платежи, дебиторская и кредиторская задолженность — с налогом.", ns: [1, 10], ls: ["m12-l16", "m4-l08"] },
    { t: "Запасы: метод «первым поступил — первым выбыл» (FIFO) и средневзвешенная себестоимость (AVCO)", can: "Считать себестоимость отпуска и остаток обоими методами и видеть, как метод меняет прибыль; считать запасы и закупки в бюджете.", ns: [2, 6], ls: ["m4-l13", "m12-l04", "m12-l05"] },
    { t: "Дебиторская и кредиторская задолженность", can: "Находить остаток на конец (на начало + начислено с налогом − оплачено), остаток по графику оплат, периоды оборота в днях.", ns: [10], ls: ["m12-l17", "m8-l08"] },
    { t: "Рентабельность по прибыли", can: "Считать рентабельность продаж по разным видам прибыли и рентабельность затрат, выручку брать без налога на добавленную стоимость.", ns: [3, 17], ls: ["m8-l07"] },
    { t: "Поступления, платежи, денежный поток", can: "Строить график поступлений от покупателей и платежей поставщикам по условиям оплаты, считать денежный поток и остаток денег.", ns: [5, 16, 18], ls: ["m12-l08", "m12-l20"] },
    { t: "Гибкий бюджет и отклонения: материалоёмкость, цена, трудоёмкость, ставка", can: "Пересчитывать бюджет на фактический объём и раскладывать отклонение на количество (материалоёмкость, трудоёмкость) и цену (цена материала, ставка), оценивать «благоприятное / неблагоприятное».", ns: [7, 8, 11, 12], ls: ["m12-l12", "m12-l13", "m12-l14", "m12-l21"] },
    { t: "Бюджет доходов и расходов (БДР) из прогноза", can: "Собирать бюджет доходов и расходов из прогноза объёма, цен и затрат: выручка, маржинальный доход, операционная и чистая прибыль.", ns: [15, 17], ls: ["m12-l07", "m12-l20"] },
    { t: "Бюджет движения денежных средств (БДДС) из графика доходов и расходов", can: "Переводить график доходов и расходов в поступления и платежи по месяцам и находить остаток денег на конец каждого месяца.", ns: [16, 18], ls: ["m12-l08", "m12-l09", "m12-l20"] },
    { t: "Кассовый разрыв: отсрочки и скидки", can: "Находить месяц и сумму кассового разрыва, показывать, что его дают отсрочки и скидки покупателям, и писать рекомендацию: убрать или сократить отсрочки и скидки, плюс другие меры и риски.", ns: [16, 18], ls: ["m12-l18", "m12-l20"] },
    { t: "Оценка суммы дополнительного финансирования (приростный метод)", can: "Считать прирост активов и спонтанных обязательств от роста выручки, нераспределённую прибыль прогноза и потребность в дополнительном финансировании; называть источники.", ns: [16, 19], ls: ["m12-l19", "m12-l10"] },
    { t: "Себестоимость выпуска: попроцессный метод (из слива)", can: "Считать себестоимость выпуска: незавершённое производство на начало + затраты месяца − незавершённое производство на конец, и себестоимость единицы.", ns: [9], ls: ["m10-l03", "m9-l05"] },
    { t: "Производить или покупать (из слива)", can: "Сравнивать релевантные затраты собственного производства и покупки, находить экономию или перерасход и точку безразличия, писать рекомендацию.", ns: [13], ls: ["m11-l12", "m11-l09", "m11-l15"] },
    { t: "Комплексный анализ «затраты — объём — прибыль» (CVP)", can: "По широкой картине решать, что производить при дефицитном ресурсе, считать прибыль плана и решать, можно ли дать скидку (специальный заказ), с письменным выводом.", ns: [19, 20], ls: ["m11-l17", "m11-l10", "m11-l11", "m11-l16"] },
  ];
  const EX_NOT_LEAK = "Задания 9–14, 17 и 18 — слив экзамена 21.12.2026 (вариант 1 — текст с листа, задание 14 на фото обрезано, его числа восстановлены). Остальные номера не слитые: составлены по описанию экзамена преподавателем. Числа в тренажёре каждый раз новые.";
  const EX_FACTS = () => { const f = EXD.meta.facts || []; return [
    "Темы (описание преподавателя): первые 10 заданий — расчёт точки безубыточности, запаса прочности и объёма продаж для целевой прибыли; поступления, платежи, денежный поток; FIFO и AVCO, запасы; гибкий бюджет и отклонения по факторам (трудоёмкость, материалоёмкость, цена, ставка); дебиторская и кредиторская задолженность; рентабельность по прибыли.",
    "Дальше: построение бюджета доходов и расходов (БДР) из прогноза и бюджета движения денежных средств (БДДС) из графика доходов и расходов; задачи, где компания даёт отсрочки и скидки, а по расчёту выходит кассовый разрыв — нужно посчитать и написать, что делать (убрать или сократить отсрочки и скидки); оценка суммы дополнительного финансирования приростным методом.",
    "Последняя задача — комплексный анализ «затраты — объём — прибыль» (CVP): широкая картина, нужно сказать, что производить и можно ли делать скидку, с расчётами.",
    "Налог на добавленную стоимость (НДС) будет только в первых задачах, считать его не нужно: надо понимать, что значит «включая НДС» и «не включая НДС».",
    "Слив экзамена 21.12.2026: на фото задания 9–12 (по 4 балла: себестоимость выпуска при попроцессном методе, дебиторская задолженность и выручка, гибкий бюджет и отклонение из-за объёма, отклонения переменных общепроизводственных расходов), 13–14 (по 6: производить или покупать, реклама и объём продаж), 17–18 (по 8: бюджет производства и бюджет доходов и расходов «Авоська», бюджет движения денежных средств «Северный ветер»). На платформе они стоят под своими номерами.",
    "По баллам на листах выходит, что задания 1–3 — по 2 балла, 4–12 — по 4, 13–16 — по 6, 17–19 — по 8, 20 — 10 (всего 100). Это вывод из слива, не факт. Темы номеров 1–8, 15, 16, 19, 20 — допущение по описанию преподавателя.",
    ...f.filter((x) => !/^Задания по обеим частям|^Сколько заданий каждого типа/.test(x)),
  ]; };
  /* Слив экзамена 21.12.2026: задания с листа, по номерам экзамена */
  function exLeakBlock() {
    const L = XT.filter((t) => t.leak).sort((a, b) => a.sheetNo - b.sheetNo);
    if (!L.length) return "";
    const done = L.filter((t) => exStepDone(t.n)).length;
    return `<div class="sechead"><div><h2 class="h-lg">Слив экзамена</h2><p class="muted small" style="margin-top:4px;max-width:70ch">Задания ${L.map((t) => t.sheetNo).join(", ")} с листов экзамена 21.12.2026. На экзамене будут похожие: реши слитый вариант, прочитай разбор, потом тренажёр с новыми числами — пока не решишь ${EX_GOAL} подряд. Фото и расшифровка — в папке «сливы финучет».</p></div><span class="tag ${done === L.length ? "lime" : ""}">готово ${done} из ${L.length}</span></div>
    <div class="lesson-list">${L.map((t) => `<a class="lrow" href="#/et/${t.n}"><span class="st ${exStepDone(t.n) ? "done" : exTried(t.n) ? "part" : ""}">${exStepDone(t.n) ? ICON.check : t.sheetNo}</span><div><h4>Задание ${t.sheetNo}. ${esc(t.topic)}</h4><p>${exPtsWord(t.pts)} · слитый вариант и похожий · тренажёр: лучшая серия ${exSimBest(t.n)} из ${EX_GOAL}</p></div></a>`).join("")}</div>`;
  }
  /* Темы банка, которых нет в описании экзамена: прогресс по ним сохранён, решать — по желанию */
  function exExtra() {
    const inPlan = new Set(EX_PLAN.flatMap((g) => g.pool).filter((x) => x.startsWith("ex:")).map((x) => +x.slice(3)));
    const rest = XT.filter((t) => !inPlan.has(t.n));
    if (!rest.length) return "";
    return `<details class="white" style="margin-top:28px"><summary class="h-md" style="cursor:pointer">Дополнительно: темы, которых нет в описании экзамена</summary><p class="muted small" style="margin:8px 0 12px;max-width:66ch">Классификация затрат, системы калькулирования, методы учёта полных и переменных затрат и другие темы управленческого учёта. Преподаватель их не называл, поэтому в курс подготовки они не входят. Решённое здесь сохранено, задания финансового учёта — в разделе «Контрольная».</p><div class="lesson-list">${rest.map((t) => `<a class="lrow" href="#/et/${t.n}"><span class="st ${exDone(t.n) ? "done" : exTried(t.n) ? "part" : ""}">${exDone(t.n) ? ICON.check : ""}</span><div><h4>${esc(t.topic)}</h4><p>${exPtsWord(exPts(t.n))} · два варианта с решением и тренажёр</p></div></a>`).join("")}</div></details>`;
  }

  /* ---------- Обзор подготовки к экзамену ---------- */
  function viewEXHome() {
    const ready = exReadiness(), left = exDaysLeft(), nx = exNext(), done = exAllSteps(), allSteps = EX_N;
    const solved = XT.reduce((a, t) => a + t.v.filter((_, vi) => exOk(t.n, vi)).length, 0) + KT.reduce((a, t) => a + t.v.filter((_, vi) => leakOk(t.n, vi)).length, 0), all = XT.reduce((a, t) => a + t.v.length, 0) + KT.reduce((a, t) => a + t.v.length, 0), errs = mistakes().length;
    const last = exM().history[exM().history.length - 1];
    const headline = left == null ? "Экзамен по финансовому и управленческому учёту" : left > 0 ? `До экзамена ${left} ${plural(left, "день", "дня", "дней")}` : left === 0 ? "Экзамен сегодня" : "Экзамен по финансовому и управленческому учёту";
    const AL = LESSONS, mods = MODS.filter((m) => (m.lessons || []).length);
    const nextL = nx.link.startsWith("l/") ? LMAP[nx.link.slice(2)] : nx.fin ? lessonsOf(nx.fin)[0] : ((nx.n ? exLessonsOf(nx.n)[0] : null) || AL.find((l) => lessonState(l) !== "done"));
    const pos = nextL ? AL.indexOf(nextL) : -1, pillPos = AL.length && pos >= 0 ? ((pos + 0.5) / AL.length) * 100 : 50;
    const bars = EX_PLAN.flatMap((g) => g.ns.map((n) => { const m = xpGroupPct(g), lv = m >= 0.67 ? "l3" : m >= 0.34 ? "l2" : m > 0 ? "l1" : ""; return `<a href="#/etasks" class="${lv}" title="Задание ${n}: ${esc(g.kind.toLowerCase())}, ${XP_PART[g.part]}" aria-label="Задание ${n}">${"<i></i>".repeat(8)}</a>`; })).join("");
    const ticks = 41, nowTick = left == null ? -1 : Math.max(0, Math.min(ticks - 1, ticks - 1 - Math.min(Math.max(left, 0), ticks - 1)));
    const ruler = Array.from({ length: ticks }, (_, i) => `<i class="${i === nowTick ? "now" : ""}"></i>`).join("");
    const labels = mods.map((m) => `<span style="flex:${(m.lessons || []).length || 0.01} 1 0">${esc(SHORT[m.id] || m.title)}</span>`).join("");
    const trackCols = AL.map((l) => { const st = lessonState(l), dots = Math.max(2, Math.min(9, (l.sections || []).length * 2)), task = exTasksFor(l.id).length || KT.some((t) => (t.lessons || []).includes(l.id)); return `<a class="track-col ${st === "done" ? "done" : st === "part" ? "part" : ""}${task ? " ex" : ""}" href="#/l/${l.id}" title="${esc(l.title)}" aria-label="${esc(l.title)}">${"<i></i>".repeat(dots)}</a>`; }).join("");
    const sub = nx.no ? (() => { const g = EX_PLAN.find((x) => x.ns[0] === nx.no); return `задание ${nx.no} экзамена · ${XP_PART[g.part]} · ${exPtsWord(g.pts)}`; })() : "финиш курса";
    return `${crumbs([["", "Главная"], ["", "Экзамен"]])}
    ${lkCard()}
    <section class="hero">
      <div class="hero-title">
        <h1 class="h-xl">${esc(headline)}</h1>
        <div class="hero-stats">
          <div class="stat"><span class="dots">${done}</span><span class="tag">${plural(done, "задание экзамена готово", "задания экзамена готово", "заданий экзамена готово")} из ${allSteps}</span></div>
          <div class="stat"><span class="dots">${solved}</span><span class="tag">${plural(solved, "задание решено", "задания решено", "заданий решено")} из ${all}</span></div>
          <div class="stat"><span class="dots">${errs}</span><span class="tag">${plural(errs, "ошибка к разбору", "ошибки к разбору", "ошибок к разбору")}</span></div>
        </div>
      </div>
      <a href="#/mistakes" class="white side-card"><h3>Работа над ошибками</h3><span class="round sm" style="background:var(--card)">${ICON.plus}</span><span class="dots" style="font-size:46px">${errs}</span><span class="tiny muted">${errs ? "Реши заново всё, что не вышло" : "Сюда попадут неверные ответы"}</span></a>
      <a href="#/emock" class="mesh mesh-blue side-card" style="border-radius:var(--r-lg);padding:18px"><h3>Пробный экзамен</h3><span class="round sm" style="color:var(--ink)">${ICON.plus}</span><div class="target"></div><span class="tiny" style="text-align:center;opacity:.95">${last ? `Прошлый результат ${last.pts} из ${last.max} баллов` : `${EX_N} заданий на ${EXD.meta.minutes} минут`}</span></a>
    </section>
    <section class="track" aria-label="Дорожка уроков: финансовый и управленческий учёт">
      <a class="track-pill" href="#/${nx.link}" style="left:${Math.max(16, Math.min(84, pillPos))}%"><span class="ring" style="width:18px;height:18px"></span><span>${esc(nx.title.length > 42 ? nx.title.slice(0, 40) + "…" : nx.title)}<small>Следующий шаг</small></span></a>
      <div class="track-row">${trackCols || '<span class="small muted">Уроки появятся здесь</span>'}</div>
      <div class="track-labels">${labels}</div>
    </section>
    <section class="main-grid">
      <div class="mesh mesh-magenta bigcard"><div class="ttl">Готовность к экзамену</div><div class="bignum dots">${ready}</div><div class="sub">${ready >= 80 ? "Можно идти сдавать" : ready >= 50 ? "Хороший темп" : ready > 0 ? "Подготовка идёт" : "Начни с первого урока"}</div><div class="bars" aria-label="Готовность по ${EX_N} номерам экзамена">${bars}</div></div>
      <div class="mesh mesh-orange bigcard"><div class="ttl">Дата экзамена</div><div class="bignum dots">${left == null ? "–" : Math.max(0, left)}</div><div class="sub">${left == null ? "Укажи дату экзамена" : plural(Math.max(0, left), "день остался", "дня осталось", "дней осталось")}</div><input type="date" class="date-input" data-inp="exDate" aria-label="Дата экзамена" min="${dateMin()}" max="${dateMax()}" value="${esc(S.exDate || "")}"><div class="ruler" aria-hidden="true">${ruler}</div></div>
      <div class="pending"><h3>Что делать дальше</h3><a class="round sm" href="#/ecourse" style="position:absolute;right:16px;top:16px" aria-label="Весь курс">${ICON.next}</a>
        <div style="display:grid;grid-template-columns:1fr auto;gap:14px;margin-top:14px;flex:1"><div style="display:flex;flex-direction:column"><span class="h-sm">${esc(nx.title)}</span><span class="small muted" style="margin-top:4px">${sub}</span><div class="slider" aria-hidden="true"><b style="width:${ready}%"></b><i style="left:${Math.max(2, ready)}%"></i></div><span class="tiny muted">Готово ${done} из ${allSteps} заданий экзамена</span></div><div style="background:rgba(var(--wh),.72);border-radius:26px;width:88px;display:grid;place-items:center"><div class="blob" style="--c:${nextL && nextL.mod ? COLORS[nextL.mod.id] : "#B23FA3"}"></div></div></div><a class="pill ink" href="#/${nx.link}" style="margin-top:16px">Продолжить</a>
      </div>
    </section>
    <div class="sechead"><div><h2 class="h-lg">Как устроен экзамен</h2><p class="muted small" style="margin-top:4px;max-width:70ch">${EX_N} заданий на 100 баллов. Задания 9–14, 17, 18 — из слива экзамена, стоят под своими номерами. Остальные номера — по описанию преподавателя: короткие расчёты, бюджеты, кассовый разрыв, дополнительное финансирование, а последнее — комплексный анализ «затраты — объём — прибыль». Справа — готовность по банку заданий.</p></div><a class="pill" href="#/etasks">Все задания</a></div>
    ${exPlanHTML()}
    <div class="sechead"><div><h2 class="h-lg">Подготовка</h2><p class="muted small" style="margin-top:4px">Четыре раздела по порядку: от курса к пробному экзамену.</p></div><a class="pill" href="#/ecourse">Открыть курс</a></div>
    <div class="tr-grid">
      ${toolCard("ecourse", "Курс подготовки", `${EX_N} заданий, как на экзамене. К каждому номеру — его темы: теория, задание с разбором и тренажёр, пока не решишь ${EX_GOAL} похожих подряд.`, "#B23FA3", `${done} из ${allSteps} заданий`)}
      ${toolCard("etasks", "Задания в формате экзамена", "Два готовых смешанных варианта на время и банки заданий по обеим частям курса. Не слитые.", "#F0558C", `${solved} из ${all}`)}
      ${toolCard("esim", "Тренажёр", "К каждому номеру поток похожих заданий с новыми числами: и по финансовому, и по управленческому учёту.", "#8EBB2C", "Новые числа")}
      ${toolCard("emock", "Пробный экзамен", `${EX_N} заданий на ${EXD.meta.minutes} минут из обеих частей курса, оценка в баллах по шкале экзамена. Разбор после сдачи.`, "#6E9BE8", `${EX_MAX} баллов`)}
    </div>
    <div class="sechead"><div><h2 class="h-lg">Теория к экзамену</h2><p class="muted small" style="margin-top:4px">Уроки к каждой теме экзамена собраны ниже в «Темах экзамена». Здесь — вся теория курса.</p></div><a class="pill" href="#/theory">Вся теория</a></div>
    ${theoryParts(false)}
    <div class="sechead"><h2 class="h-lg">Инструменты</h2></div>
    <div class="tr-grid" style="margin-bottom:18px">
      ${toolCard("cheat/ex", "Шпаргалка к экзамену", "Формулы управленческого учёта и главное по финансовому на одной странице.", "#6E9BE8", "")}
      ${toolCard("cards", "Карточки", "Термины и формулы на повторение: что не помнишь, вернётся снова.", "#6FA7B8", "")}
      ${toolCard("mistakes", "Работа над ошибками", "Все задания, где был неверный ответ: реши их заново.", "#F0558C", errs ? `${errs} к разбору` : "")}
    </div>
    <div class="sechead"><div><h2 class="h-lg">Темы экзамена</h2><p class="muted small" style="margin-top:4px;max-width:70ch">${EX_TOPICS.length} тем: из описания экзамена преподавателем и из слива: что нужно уметь, под какими номерами и уроки к теме. Зелёный урок — пройден.</p></div></div>
    <div class="ex-topics">${EX_TOPICS.map((tp, i) => { const ls = tp.ls.map((id) => LMAP[id]).filter(Boolean), d = ls.filter((l) => lessonState(l) === "done").length; return `<div class="white ex-topic"><div class="ex-topic-h"><span class="dots">${i + 1}</span><h3>${esc(tp.t)}</h3></div><p><b>Уметь.</b> ${md(tp.can)}</p><p class="small muted">Задания экзамена: ${tp.ns.map((n) => `<a href="#/ecourse" data-scroll="exn-${n}">${n}</a>`).join(", ")} · уроков пройдено ${d} из ${ls.length}</p><div class="chips">${ls.map((l) => `<a class="chip${lessonState(l) === "done" ? " on" : ""}" href="#/l/${l.id}">${esc(l.title)}</a>`).join("")}</div></div>`; }).join("")}</div>
    <div class="white"><h2 class="h-md" style="margin-bottom:10px">Что известно об экзамене</h2><ul class="kr-facts">${EX_FACTS().map((f) => `<li>${md(f)}</li>`).join("")}</ul>${XN ? exHonest() : ""}</div>`;
  }

  /* ---------- Курс ---------- */
  function exStepCard(n) {
    const t = exT(n), ls = exLessonsOf(n), lsDone = ls.filter((l) => lessonState(l) === "done").length, best = exSimBest(n), dn = exStepDone(n);
    const vst = t.v.map((_, vi) => `<span class="tag ${exOk(n, vi) ? "ok" : isTried(exQ(n, vi)) ? "bad" : ""}">В${vi + 1} ${exOk(n, vi) ? "✓" : isTried(exQ(n, vi)) ? "✗" : "—"}</span>`).join("");
    return `<div class="kr-step ${dn ? "done" : ""}"><div class="kr-step-n">${dn ? ICON.check : exNo(n)}</div><div class="kr-step-body"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3>${exName(n)}. ${esc(t.topic)}</h3>${exKindTag(t)}</div>
      <ol class="kr-path">
        <li class="${lsDone === ls.length ? "ok" : ""}"><b>Теория</b> <span class="small muted">${lsDone} из ${ls.length}</span><div class="kr-ls">${ls.map((l) => `<a href="#/l/${l.id}" class="${lessonState(l)}">${esc(l.title)}</a>`).join("")}</div></li>
        <li class="${exDone(n) ? "ok" : ""}"><b>Задание в формате экзамена</b><div class="chips">${vst}</div><div><a class="pill sm" href="#/et/${n}">Решить и прочитать разбор</a></div></li>
        <li class="${best >= EX_GOAL ? "ok" : ""}"><b>Тренажёр</b> <span class="small muted">лучшая серия ${best} из ${EX_GOAL} подряд</span><div><a class="pill sm" href="#/esim/${n}">Похожие задания</a></div></li>
      </ol></div></div>`;
  }
  /* Финансовый учёт в курсе экзамена: блоки курса контрольной одной строкой, шаги засчитываются оттуда */
  function exFinPart() {
    return `<div class="lesson-list">${KR.blocks.map((b, bi) => { const d = b.ns.filter(stepDone).length, ok = d === b.ns.length, nx = b.ns.find((n) => !stepDone(n)); return `<a class="lrow" href="#/kr/${nx || b.ns[0]}"><span class="st ${ok ? "done" : d ? "part" : ""}">${ok ? ICON.check : bi + 1}</span><div><h4>${esc(b.t)}</h4><p>${b.ns.length > 1 ? "Задания" : "Задание"} ${b.ns.join(", ")} контрольной: теория, слитое задание и тренажёр с новыми числами</p></div><div class="meta"><span class="tag ${ok ? "lime" : ""}">${d} из ${b.ns.length}</span></div></a>`; }).join("")}</div>`;
  }
  /* Курс экзамена: 20 заданий, у каждого свой раздел. Внутри — шаги по темам, которые могут попасться под этим номером
     (4.1, 4.2 …): у каждого шага своя теория, задание и тренажёр, как в прежнем курсе. */
  const exThInfo = (p) => {
    const kr = p.s === "kr", k = p.k, t = kr ? krT(k) : exT(k);
    return { p, kr, k, t, topic: t.topic, ls: kr ? lessonsOf(k) : exLessonsOf(k), solved: kr ? leakDone(k) : exDone(k), best: kr ? simBest(k) : exSimBest(k), goal: kr ? SIM_GOAL : EX_GOAL, task: `#/${kr ? "kr" : "et"}/${k}`, sim: `#/${kr ? "sim" : "esim"}/${k}`,
      vst: t.v.map((v, vi) => { const o = kr ? leakOk(k, vi) : exOk(k, vi), tr = isTried(kr ? krQ(k, vi) : exQ(k, vi)); return `<span class="tag ${o ? "ok" : tr ? "bad" : ""}">${kr && krVars(k) <= 1 ? "слитое" : (kr && v.short) || `В${vi + 1}`} ${o ? "✓" : tr ? "✗" : "—"}</span>`; }).join("") };
  };
  function exThemeCard(g, p, label) {
    const ok = exThemeDone(p), nc = `kr-step-n${label.length > 2 ? " sm" : ""}`;
    if (p.s === "ls") { const c = lsSolved(p.k); return `<div class="kr-step ${ok ? "done" : ""}"><div class="${nc}">${ok ? ICON.check : label}</div><div class="kr-step-body"><h3>${label}. Тесты на соответствие: ${p.k ? "управленческий" : "финансовый"} учёт</h3><ol class="kr-path"><li class="${ok ? "ok" : ""}"><b>Тесты на соответствие из уроков</b> <span class="small muted">решено ${Math.min(c, LS_GOAL)} из ${LS_GOAL}</span><div><a class="pill sm" href="#/esort/${p.k}">Решать</a></div></li></ol></div></div>`; }
    const x = exThInfo(p), lsDone = x.ls.filter((l) => lessonState(l) === "done").length;
    return `<div class="kr-step ${ok ? "done" : ""}"><div class="${nc}">${ok ? ICON.check : label}</div><div class="kr-step-body"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3>${label}. ${esc(x.topic)}</h3>${x.kr ? `<span class="tag">задание ${x.k} контрольной</span>` : x.t.leak ? `<span class="tag lime">слив экзамена</span>` : ""}</div>
      <ol class="kr-path">
        <li class="${lsDone === x.ls.length ? "ok" : ""}"><b>Теория</b> <span class="small muted">${lsDone} из ${x.ls.length}</span><div class="kr-ls">${x.ls.map((l) => `<a href="#/l/${l.id}" class="${lessonState(l)}">${esc(l.title)}</a>`).join("")}</div></li>
        <li class="${x.solved ? "ok" : ""}"><b>${x.kr ? "Задание с контрольной" : x.t.leak ? "Слитое задание экзамена (вариант 1 — с листа, вариант 2 — похожее)" : "Задание в формате экзамена"}</b><div class="chips">${x.vst}</div><div><a class="pill sm" href="${x.task}">Решить и прочитать разбор</a></div></li>
        <li class="${x.best >= x.goal ? "ok" : ""}"><b>Тренажёр</b> <span class="small muted">лучшая серия ${x.best} из ${x.goal} подряд</span><div><a class="pill sm" href="${x.sim}">Похожие задания</a></div></li>
      </ol></div></div>`;
  }
  function exNumBlock(g) {
    const n = g.ns[0], th = exThemes(g), d = th.filter(exThemeDone).length, ok = d === th.length, multi = th.length > 1;
    const sub = g.part === "any" ? `может быть по любой части курса · пройдено ${d} из ${th.length}` : multi ? `под этим номером может попасться любая из ${th.length} тем · пройдено ${d} из ${th.length}` : ok ? "пройдено" : "одна тема";
    return `<details class="ex-num ${ok ? "done" : ""}" id="exn-${n}"${ok ? "" : " open"}><summary><span class="ex-num-n">${ok ? ICON.check : n}</span><span class="ex-num-t"><b>Задание ${n}. ${esc(g.title || g.kind)}${th.some((p) => p.s === "ex" && exT(p.k).leak && exT(p.k).n === p.k) ? ` <span class="tag lime" style="vertical-align:2px">слив</span>` : ""}</b><small>${esc(g.kind)} · ${exPtsWord(g.pts)} · ${sub}</small></span><span class="ex-num-bar" aria-hidden="true"><i style="width:${Math.round((d / th.length) * 100)}%"></i></span></summary>
      <div class="kr-steps">${th.map((p, i) => exThemeCard(g, p, multi ? `${n}.${i + 1}` : `${n}`)).join("")}</div></details>`;
  }
  function viewEXCourse() {
    if (!XN) return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Курс"]])}${exChips("ecourse")}${exEmpty()}`;
    const part = (pt) => EX_PLAN.filter((g) => g.part === pt), dn = (gs) => gs.filter(exItemDone).length, fin = part("p1"), mg = part("p2"), nums = (gs) => gs.map((g) => g.ns[0]).join(", ");
    const nav = EX_PLAN.slice().sort((a, b) => a.ns[0] - b.ns[0]).map((g) => { const th = exThemes(g), d = th.filter(exThemeDone).length; return `<a class="ex-nav-i ${d === th.length ? "done" : d ? "part" : ""} ${XP_CLS[g.part] || g.part}" href="#/ecourse" data-scroll="exn-${g.ns[0]}" title="Задание ${g.ns[0]}: ${esc(g.kind.toLowerCase())}, ${XP_PART[g.part]}, пройдено ${d} из ${th.length}">${g.ns[0]}</a>`; }).join("");
    const finish = [["Вариант 1 на время", exBest("var", 0), EX_MAX, "etasks"], ["Вариант 2 на время", exBest("var", 1), EX_MAX, "etasks"], ["Пробный экзамен с новыми числами", exBest("gen"), 90, "emock"]];
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Курс"]])}${exChips("ecourse")}${lkCard()}<div class="pagehead"><div><h1 class="h-xl">Курс подготовки к экзамену</h1><p class="muted" style="margin-top:10px;max-width:66ch">${EX_N} заданий, как на экзамене. Под одним номером может попасться одна из нескольких тем, поэтому задание разбито на шаги по темам: 4.1, 4.2 и так далее. У каждого шага своя теория, задание с разбором и тренажёр. Пройденные задания сворачиваются.</p></div></div>
    <div class="white ex-nav"><div class="ex-nav-h"><b>Задания экзамена</b><span class="small muted">готово ${dn(EX_PLAN)} из ${EX_N} · нажми на номер, чтобы перейти</span></div><div class="ex-nav-row">${nav}</div><div class="ex-nav-legend small muted"><span><i class="fin"></i>часть 1: короткие расчёты</span><span><i class="mgmt"></i>часть 2: бюджеты, финансирование, анализ</span></div></div>
    ${exHonest()}
    <div class="sechead part-head"><div><span class="tag">Задания 1–12 · готово ${dn(fin)} из ${fin.length}</span><h2 class="h-lg" style="margin-top:6px">Часть 1. Короткие расчёты с выбором ответа</h2><p class="muted small" style="margin-top:4px;max-width:66ch">Налог на добавленную стоимость «включая» и «не включая», FIFO и AVCO, рентабельность, точка безубыточности и целевая прибыль, поступления и платежи, запасы, гибкий бюджет и отклонения, себестоимость выпуска, дебиторская задолженность. Задания 9–12 — из слива. По 2 и 4 балла, частичных баллов нет.</p></div></div>
    ${fin.map(exNumBlock).join("")}
    <div class="sechead part-head" style="margin-top:28px"><div><span class="tag lime">Задания 13–20 · готово ${dn(mg)} из ${mg.length}</span><h2 class="h-lg" style="margin-top:6px">Часть 2. Расчёты, бюджеты и выводы</h2><p class="muted small" style="margin-top:4px;max-width:66ch">Производить или покупать, реклама и объём, бюджет доходов и расходов из прогноза, бюджет движения денежных средств и кассовый разрыв, дополнительное финансирование, комплексный анализ «затраты — объём — прибыль». Задания 13, 14, 17, 18 — из слива. На 8 и 10 баллов — с письменным выводом и рекомендацией.</p></div></div>
    ${mg.map(exNumBlock).join("")}
    ${exExtra()}
    <div class="sechead"><h2 class="h-md">Финиш: проверка на время</h2></div>
    <div class="tr-grid">${finish.map(([t, best, goal, link]) => `<a class="tr" href="#/${link}"><span class="tag ${best >= goal ? "lime" : ""}" style="align-self:flex-start">${best >= goal ? "пройдено" : `цель ${goal} из ${EX_MAX}`}</span><h3>${t}</h3><p>${best >= 0 ? `Лучший результат: ${best} из ${EX_MAX} баллов.` : "Ещё не решался."} Все ${EX_N} заданий, обе части курса.</p></a>`).join("")}</div>`;
  }




  /* ---------- Все задания в формате экзамена ---------- */
  const KR_BANK = [["Тесты", xpR(1, 9)], ["Расчёты с выбором ответа", xpR(10, 18)], ["Расчёты с числовым ответом", xpR(19, 23)], ["Сквозная задача: отчёт о финансовых результатах (ОФР), отчёт о движении денежных средств (ОДДС) и пояснение", [24, 25]]];
  const exBankRow = (p) => {
    if (p.s === "ls") { const n = lsSolved(p.k); return `<a class="lrow" href="#/esort/${p.k}"><span class="st ${n >= LS_GOAL ? "done" : n ? "part" : ""}">${n >= LS_GOAL ? ICON.check : ""}</span><div><h4>Тесты на соответствие: ${p.k ? "управленческий" : "финансовый"} учёт</h4><p>${lsPool()[p.k].length} вопросов из уроков · решено ${n}</p></div></a>`; }
    if (p.s === "kr") { const t = krT(p.k); return `<a class="lrow" href="#/kr/${p.k}"><span class="st ${stepDone(p.k) ? "done" : leakTried(p.k) ? "part" : ""}">${stepDone(p.k) ? ICON.check : ""}</span><div><h4>${esc(t.topic)}</h4><p>Задание ${p.k} контрольной: слитое задание с разбором, тренажёр с новыми числами</p></div></a>`; }
    const t = exT(p.k); return `<a class="lrow" href="#/et/${p.k}"><span class="st ${exDone(p.k) ? "done" : exTried(p.k) ? "part" : ""}">${exDone(p.k) ? ICON.check : ""}</span><div><h4>${esc(t.topic)}</h4><p>${esc(String((t.v[0].cond.find((x) => x.t === "p") || { text: "" }).text).replace(/\*\*/g, "").slice(0, 120))}…</p></div></a>`;
  };
  const exSimCard = (p, n) => {
    if (p.s === "ls") { const c = lsSolved(p.k); return `<a class="tr" href="#/esort/${p.k}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tag ${c >= LS_GOAL ? "lime" : ""}">Задание ${n}</span><span class="small muted">решено ${c}</span></div><h3>Соответствие: ${p.k ? "управленческий" : "финансовый"} учёт</h3><p>${lsPool()[p.k].length} вопросов из уроков, каждый раз случайный</p></a>`; }
    const kr = p.s === "kr", t = kr ? krT(p.k) : exT(p.k), s = (kr ? krSt() : exSt())[p.k] || {}, G = kr ? KG : EXG, size = G && G.poolSize ? G.poolSize(p.k) : Infinity, best = kr ? simBest(p.k) : exSimBest(p.k), goal = kr ? SIM_GOAL : EX_GOAL;
    return `<a class="tr" href="#/${kr ? "sim" : "esim"}/${p.k}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tag ${best >= goal ? "lime" : ""}">Задание ${n}</span>${s.total ? `<span class="small muted">${s.ok} из ${s.total}</span>` : ""}</div><h3>${esc(t.topic)}</h3><p>${isFinite(size) ? `${size} вопросов в банке` : "Новые числа при каждом запуске"} · серия ${s.streak || 0}, лучшая ${s.best || 0}</p></a>`;
  };
  const exNumHead = (g) => `<div class="sechead"><h2 class="h-md">Задание ${g.ns[0]}. ${esc(g.title || g.kind)}</h2><span class="small muted">${XP_PART[g.part]} · ${exPtsWord(g.pts)}${g.pool.length > 1 ? ` · ${g.pool.length} ${plural(g.pool.length, "тема", "темы", "тем")} на выбор` : ""}</span></div>`;
  function viewEXTasks() {
    if (!XN) return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Задания"]])}${exChips("etasks")}${exEmpty()}`;
    const nv = 2;
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Задания"]])}${exChips("etasks")}<div class="pagehead"><div><h1 class="h-xl">Задания в формате экзамена</h1><p class="muted" style="margin-top:10px;max-width:66ch">Темы — по описанию экзамена преподавателем. Здесь два готовых варианта на время и банк заданий по каждому из ${EX_N} номеров с решениями.</p></div></div>
    ${exHonest()}
    <div class="sechead"><div><h2 class="h-md">Как устроен вариант</h2><p class="muted small" style="margin-top:4px">${EX_N} заданий, ${EX_MAX} баллов, ${EXD.meta.minutes} минут.</p></div></div>
    ${exPlanHTML()}
    <div class="mock-modes" style="margin:18px 0">${Array.from({ length: nv }, (_, v) => { const b = exBest("var", v); return `<div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Вариант ${v + 1} целиком</h2><p class="muted small">${EX_N} заданий на время, как на экзамене: 1–12 — расчёты с выбором ответа, 13–16 — с открытым ответом, 17–19 — расчёт и письменный вывод, 20 — комплексный анализ «затраты — объём — прибыль». ${v === 0 ? "Задания 9–14, 17, 18 — как в сливе." : "Вместо слитых — похожие задания с другими числами."} Баллы, ответы и разбор после сдачи.${b >= 0 ? ` Лучший результат: ${b} из ${EX_MAX}.` : ""}</p><label class="small muted">Время <select class="sel-time" id="exm-min-v${v}">${[90, 120, 150].map((m) => `<option value="${m}"${m === EXD.meta.minutes ? " selected" : ""}>${m} минут</option>`).join("")}</select></label><button class="pill ink" data-act="exm-start" data-kind="var" data-v="${v}" style="margin-top:auto">Начать</button></div>`; }).join("")}</div>
    ${lkCard()}
    <div class="sechead part-head"><div><h2 class="h-lg">Банк заданий по номерам экзамена</h2><p class="muted small" style="margin-top:4px;max-width:66ch">К каждому из ${EX_N} номеров — задания на его тему, по два варианта с решением; где подходит задание контрольной, оно тоже здесь.</p></div></div>
    ${EX_PLAN.map((g) => `${exNumHead(g)}<div class="lesson-list">${exThemes(g).map(exBankRow).join("")}</div>`).join("")}`;
  }

  /* ---------- Страница задания ---------- */
  function exTaskBody(n, vi, opt = {}) {
    const t = exT(n), v = t.v[vi], qid = exQ(n, vi), shown = S.quiz[qid] != null;
    const body = `<div class="paper"><div class="blocks">${renderBlocks(v.cond)}</div></div>
      <div class="check">${quizHTML(qid, v.quiz)}${v.open ? `<div style="margin-top:14px">${quizHTML(exOpenQ(n, vi), v.open)}</div>` : ""}</div>
      <div class="exam-inline-sol"${shown ? "" : " hidden"}><h2 class="h-md" style="margin:22px 0 12px">Решение</h2><div class="blocks">${renderBlocks(v.sol)}</div></div>
      <div class="qz-actions">${shown ? "" : `<button class="pill ghost" data-act="inline-sol">Показать решение</button>`}${opt.inline ? `<a class="pill ghost" href="#/et/${n}/${vi + 1}">Открыть ${exName(n).toLowerCase()}</a>` : EXG ? `<a class="pill" href="#/esim/${n}">Похожее задание</a>` : ""}</div>`;
    return `<section class="exam-inline" id="ex-${n}-${vi}">${body}</section>`;
  }
  function viewEXTask(a, b) {
    if (!XN) return viewEXCourse();
    const n = Math.min(XN, Math.max(1, parseInt(a, 10) || 1)), t = exT(n), vi = Math.min(t.v.length - 1, Math.max(0, (parseInt(b, 10) || 1) - 1));
    const ls = exLessonsOf(n);
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["ecourse", "Курс"], ["", `${exName(n)}`]])}
    <div class="pagehead" style="margin-top:6px"><div><div class="chips" style="margin-bottom:8px">${exKindTag(t)}${t.leak ? `<span class="tag lime">слив экзамена 2026, задание ${t.sheetNo}</span>` : `${n > 25 ? `<span class="tag">по описанию экзамена</span>` : `<span class="tag">управленческий учёт</span>`}<span class="tag">не слитое</span>`}</div><h1 class="h-lg" style="font-size:clamp(30px,4vw,46px)">${exName(n)}. ${esc(t.topic)}</h1><p class="muted" style="margin-top:8px;max-width:62ch">${exPts(n) >= 8 ? "Посчитай показатели и напиши вывод, как на экзамене: расчёт, что он значит, решение и его риски. После ответа откроется образец полного ответа." : "Реши задание. После ответа ниже откроется разбор: как рассуждать и почему остальные варианты неверны."}</p></div></div>
    ${t.v.length > 1 ? `<div class="chips" style="margin-bottom:14px">${t.v.map((_, i) => `<a class="chip ${i === vi ? "on" : ""}" href="#/et/${n}/${i + 1}">Вариант ${i + 1} ${exOk(n, i) ? "✓" : ""}</a>`).join("")}</div>` : ""}
    <div style="max-width:900px">${exTaskBody(n, vi)}</div>
    ${ls.length ? `<div class="white" style="margin-top:22px;max-width:900px"><h2 class="h-sm" style="margin-bottom:10px">Теория к этому заданию</h2><div class="lesson-list">${ls.map((l, i) => lessonRow(l, i)).join("")}</div></div>` : ""}
    <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">${EXG ? `<a class="pill ink" href="#/esim/${n}">Дальше: похожие задания</a>` : ""}<a class="pill" href="#/ecourse">Вернуться в курс</a>${n > 1 ? `<a class="pill ghost" href="#/et/${n - 1}" title="${esc(exT(n - 1).topic)}">← Предыдущее</a>` : ""}${n < XN ? `<a class="pill ghost" href="#/et/${n + 1}" title="${esc(exT(n + 1).topic)}">Следующее →</a>` : ""}</div>`;
  }
  function exInline(n) {
    const t = exT(n);
    return `<div class="exam-inline-head" style="margin-top:6px"><span class="ring"></span><h3>${exName(n)} в формате экзамена</h3><span class="tag">${esc(t.topic)}</span><span class="tag lime">${exPtsWord(exPts(n))}</span></div>${t.v.map((_, vi) => `${t.v.length > 1 ? `<p class="small muted" style="margin:10px 4px 6px">Вариант ${vi + 1}</p>` : ""}${exTaskBody(n, vi, { inline: true })}`).join("")}`;
  }

  /* ---------- Сливы: экзамен 21.12.2026 (фото с экзамена) и экзамен 2025 года (фото с Google Диска) ---------- */
  const L25 = ((window.LEAK25 && window.LEAK25.tasks) || []).slice();
  const l25Ph = (t) => { const m = String((t.photos || [""])[0]).match(/\d+/); return m ? +m[0] : 0; };
  const l25No = (t) => String(t.no || "").split(/[.\s]/).map((x) => parseFloat(x) || 0);
  const l25Cmp = (a, b) => { const x = l25No(a), y = l25No(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
  /* Задания по номерам на листе: 1.x — тесты, 2.x — задачи, 3.x — ситуационные задачи; внутри номера — варианты (разные числа или формулировки) */
  const l25Num = (t) => { const m = String(t.no || "").match(/(\d+)\.(\d+)/); return m ? `${+m[1]}.${+m[2]}` : ""; };
  const L25G = (() => {
    const by = {};
    L25.slice().sort((a, b) => l25Ph(a) - l25Ph(b)).forEach((t) => { const k = l25Num(t) || "—"; (by[k] = by[k] || []).push(t); });
    const keys = Object.keys(by).sort((a, b) => (a === "—") - (b === "—") || l25Cmp({ no: a }, { no: b }));
    return keys.map((k, i) => ({ k, i: i + 1, part: k === "—" ? 0 : +k.split(".")[0], list: by[k], photos: [...new Set(by[k].flatMap((t) => t.photos || []))].sort() }));
  })();
  const L25TITLE = { "1.1": "Финансовый и управленческий учёт", "1.2": "В каких отчётах отразятся операции", "1.3": "Финансовый или управленческий учёт: распредели характеристики", "1.4": "Поведение затрат при изменении объёма", "1.5": "Прямые и косвенные затраты", "1.6": "Релевантные и невозвратные затраты", "1.7": "База распределения и калькуляция по видам деятельности", "1.8": "Метод переменных затрат (директ-костинг)", "1.9": "Бюджетирование", "2.1": "Темпы роста и «золотое правило»", "2.2": "Прибыль при полном поглощении затрат и при маржинальном методе", "2.3": "Производственная себестоимость", "2.4": "Себестоимость единицы: традиционное распределение и по видам деятельности", "2.5": "Точка безубыточности и целевая прибыль", "2.6": "Продавать в точке разделения или обрабатывать дальше", "2.7": "Производить или покупать", "2.8": "Продолжить, прекратить или заменить продукт", "2.9": "Производственная программа при дефицитном ресурсе", "3.1": "Бюджет доходов и расходов", "3.2": "Бюджет движения денежных средств и кассовый разрыв", "3.3": "Прогнозный баланс и потребность в финансировании", "3.4": "Отклонения прямых и косвенных затрат" };
  const l25Title = (g) => L25TITLE[g.k] || g.list[0].topic;
  const L25L = L25G.flatMap((g) => g.list.map((t, vi) => ((t._g = g), (t._v = vi + 1), t)));
  const l25Q = (t) => `l25.${t.id}`;
  L25L.forEach((t, i) => { QREG[l25Q(t)] = { item: t.quiz, bankRef: { label: `Слив с Google Диска, задание ${t._g.k === "—" ? "без номера" : t._g.k}${t._g.list.length > 1 ? `, вариант ${t._v}` : ""}: ${t.topic}`, link: `l25/${i + 1}`, cond: t.cond } }; });
  const l25Ok = (t) => isOk(l25Q(t)), l25Tried = (t) => isTried(l25Q(t));
  const LK26 = () => XT.filter((t) => t.leak).sort((a, b) => a.sheetNo - b.sheetNo);
  const lkStat = () => { const a = LK26(), d26 = a.filter((t) => exOk(t.n, 0)).length, d25 = L25L.filter(l25Ok).length; return { d26, n26: a.length, d25, n25: L25L.length, all: a.length + L25L.length, done: d26 + d25 }; };
  const l25Next = () => { const i = L25L.findIndex((t) => !l25Ok(t)); return i < 0 ? null : i + 1; };
  const simLink = (s) => { const [k, v] = String(s).split(":"), n = +v; if (k === "ex" && XMAP[n]) return `<a class="pill ghost" href="#/esim/${n}">Тренажёр: ${esc(exT(n).topic)}</a>`; if (k === "kr") { const t = krT(n); return t ? `<a class="pill ghost" href="#/sim/${n}">Тренажёр: ${esc(t.topic)}</a>` : ""; } return ""; };
  function lkCard() {
    const s = lkStat(), nx = l25Next();
    if (!s.all) return "";
    return `<section class="white" style="margin:0 0 22px;border:2px solid var(--lime, #c8f169)"><div class="sechead" style="margin:0"><div><span class="tag lime">Главное перед экзаменом</span><h2 class="h-lg" style="margin-top:6px">Сливы экзамена</h2><p class="muted small" style="margin-top:6px;max-width:70ch">Те, кто уже сдал 21.12, говорят: задания совпали со сливами с Google Диска, «последняя задача со звёздочкой — один в один». Поэтому сначала реши все слитые задания: условия здесь дословно с листов, к каждому — ответ, разбор, теория и тренажёр.</p></div><span class="tag ${s.done === s.all ? "lime" : ""}">решено ${s.done} из ${s.all}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><a class="pill ink" href="#/eleak">Все сливы</a>${nx ? `<a class="pill" href="#/l25/${nx}">Решать сливы по порядку</a>` : ""}${L25G.length ? `<a class="pill" href="#/l25t">Билет по сливам</a>` : ""}${s.n26 ? `<a class="pill ghost" href="#/et/${LK26()[0].n}/1">Слив 21.12.2026</a>` : ""}</div></section>`;
  }
  /* Теория и тренажёры номера: объединение по всем вариантам */
  function l25Help(g) {
    const ls = [...new Set(g.list.flatMap((t) => t.lessons || []))].map((id) => LMAP[id]).filter(Boolean).slice(0, 5);
    const sims = [...new Set(g.list.flatMap((t) => t.sim || []))].map(simLink).filter(Boolean).slice(0, 4);
    if (!ls.length && !sims.length) return "";
    return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center">${ls.length ? `<span class="tiny muted">Теория:</span>${ls.map((l) => `<a class="tag" href="#/l/${l.id}">${esc(l.title)}</a>`).join("")}` : ""}${sims.length ? `<span class="tiny muted" style="margin-left:6px">Тренажёр:</span>${sims.map((x) => x.replace('class="pill ghost"', 'class="tag lime"')).join("")}` : ""}</div>`;
  }
  /* Билет по сливам: по одному варианту каждого номера, по порядку листа; варианты берутся по очереди, чтобы за несколько билетов пройти все */
  const l25Ticket = () => { const k = S.l25t || 0; return L25G.filter((g) => g.k !== "—").map((g) => g.list[k % g.list.length]); };
  function viewL25Ticket() {
    const k = S.l25t || 0, list = l25Ticket(), d = list.filter(l25Ok).length, maxV = Math.max(1, ...L25G.map((g) => g.list.length));
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["eleak", "Сливы"], ["", "Билет по сливам"]])}${exChips("eleak")}
    <div class="pagehead"><div><h1 class="h-xl">Билет по сливам №${k + 1}</h1><p class="muted" style="margin-top:10px;max-width:66ch">Все номера листа по порядку — тесты 1.1–1.9, задачи 2.1–2.9, ситуационные задачи 3.1–3.4, — под каждым один из слитых вариантов. Реши подряд, как на экзамене, потом сверь разборы. Следующий билет берёт другие варианты: за ${maxV} ${plural(maxV, "билет", "билета", "билетов")} пройдёшь все.</p></div><div style="text-align:right;flex:none"><span class="dots" style="font-size:36px">${d}</span><div class="tiny muted">из ${list.length} решено</div></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px"><button class="pill ink" data-act="l25-ticket" data-k="${k + 1}">Следующий билет</button>${k ? `<button class="pill ghost" data-act="l25-ticket" data-k="0">К билету №1</button>` : ""}<a class="pill ghost" href="#/eleak">Все сливы</a></div>
    <div style="max-width:900px">${list.map((t) => { const qid = l25Q(t), shown = S.quiz[qid] != null; return `<div class="exam-inline-head" style="margin-top:22px"><span class="ring"></span><h3>Задание ${esc(t._g.k)}</h3><span class="tag">${esc(t.topic)}</span>${t._g.list.length > 1 ? `<span class="tag">вариант ${t._v} из ${t._g.list.length}</span>` : ""}</div>
      <section class="exam-inline"><div class="paper"><div class="blocks">${renderBlocks(t.cond)}</div></div><div class="check">${quizHTML(qid, t.quiz)}</div>
      <div class="exam-inline-sol"${shown ? "" : " hidden"}><h2 class="h-md" style="margin:22px 0 12px">Разбор</h2><div class="blocks">${renderBlocks(t.sol)}</div></div>
      <div class="qz-actions">${shown ? "" : `<button class="pill ghost" data-act="inline-sol">Показать разбор</button>`}<a class="pill ghost" href="#/l25/${L25L.indexOf(t) + 1}">Открыть с теорией и тренажёром</a></div></section>`; }).join("")}</div>`;
  }
  function viewEXLeaks() {
    const s = lkStat(), k26 = LK26(), nx = l25Next();
    const row = (href, st, mark, title, sub) => `<a class="lrow" href="${href}"><span class="st ${st}">${st === "done" ? ICON.check : esc(mark)}</span><div><h4>${title}</h4><p>${sub}</p></div></a>`;
    const b26 = k26.length ? `<div class="sechead part-head"><div><h2 class="h-lg">Слив экзамена 21.12.2026</h2><p class="muted small" style="margin-top:4px;max-width:70ch">Фото листов с экзамена 21.12: задания ${k26.map((t) => t.sheetNo).join(", ")}. Вариант 1 — текст с листа, вариант 2 — похожее с другими числами. Задание 14 на фото обрезано: его числа восстановлены.</p></div><span class="tag">решено ${s.d26} из ${s.n26}</span></div>
      <div class="lesson-list">${k26.map((t) => row(`#/et/${t.n}/1`, exOk(t.n, 0) ? "done" : exTried(t.n) ? "part" : "", String(t.sheetNo), `Задание ${t.sheetNo}. ${esc(t.topic)}`, `${exPtsWord(t.pts)} · с листа и похожее · тренажёр с новыми числами`)).join("")}</div>` : "";
    const PART = { 1: "Часть 1. Тесты", 2: "Часть 2. Задачи", 3: "Часть 3. Ситуационные задачи", 0: "Номер на фото не виден" };
    const b25 = L25G.length ? `<div class="sechead part-head" style="margin-top:26px"><div><h2 class="h-lg">Сливы с Google Диска</h2><p class="muted small" style="margin-top:4px;max-width:70ch">${new Set(L25G.flatMap((g) => g.photos)).size} фото билетов из папки «экз (упр уч)». По словам сдавших, задания экзамена совпали с этими. Условия — дословно с листов. Задания разложены по номерам на листе; под одним номером — все варианты, которые попались на фото (разные числа или формулировки). Одинаковые листы с разных фото склеены в одно задание.</p></div><span class="tag ${s.d25 === s.n25 ? "lime" : ""}">решено ${s.d25} из ${s.n25}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px">${nx ? `<a class="pill ink" href="#/l25/${nx}">Решать по порядку</a>` : ""}<a class="pill" href="#/l25t">Билет по сливам: все номера подряд</a></div>
      ${[1, 2, 3, 0].filter((p) => L25G.some((g) => g.part === p)).map((p) => `<h3 class="h-md" style="margin:20px 0 10px">${PART[p]}</h3>${L25G.filter((g) => g.part === p).map((g) => { const d = g.list.filter(l25Ok).length; return `<details class="white" style="margin-bottom:10px"${d < g.list.length && g.list.some(l25Tried) ? " open" : ""}><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:10px;align-items:center"><b>${g.k === "—" ? "Без номера" : `Задание ${g.k}`}. ${esc(l25Title(g))}</b><span class="tiny muted" style="flex:none">${g.list.length > 1 ? `${g.list.length} ${plural(g.list.length, "вариант", "варианта", "вариантов")} · ` : ""}решено ${d} из ${g.list.length}</span></summary>
        ${l25Help(g)}<div class="lesson-list" style="margin-top:10px">${g.list.map((t) => row(`#/l25/${L25L.indexOf(t) + 1}`, l25Ok(t) ? "done" : l25Tried(t) ? "part" : "", g.list.length > 1 ? String(t._v) : "•", `${g.list.length > 1 ? `Вариант ${t._v}. ` : ""}${esc(t.topic)}`, `${t.pts ? exPtsWord(t.pts) + " · " : ""}фото ${esc((t.photos || []).join(", ").replace(/IMG_|\.JPG/g, ""))}${t.unsure ? " · есть нечёткие места" : ""}${(t.sim || []).length ? " · есть тренажёр" : ""}`)).join("")}</div></details>`; }).join("")}`).join("")}` : `<div class="empty" style="margin-top:20px"><p class="h-sm">Сливы с Google Диска расшифровываются</p></div>`;
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Сливы"]])}${exChips("eleak")}<div class="pagehead"><div><h1 class="h-xl">Сливы экзамена</h1><p class="muted" style="margin-top:10px;max-width:66ch">Готовься прежде всего по ним. Порядок: реши задание сам → проверь ответ → прочитай разбор → если ошибка, пройди урок по теме и тренажёр с новыми числами → вернись к заданию. Решено ${s.done} из ${s.all}.</p></div></div>${b26}${b25}`;
  }
  function viewL25(a) {
    if (!L25L.length) return viewEXLeaks();
    const i = Math.min(L25L.length, Math.max(1, parseInt(a, 10) || 1)), t = L25L[i - 1], qid = l25Q(t), shown = S.quiz[qid] != null;
    const ls = (t.lessons || []).map((id) => LMAP[id]).filter(Boolean), sims = (t.sim || []).map(simLink).filter(Boolean);
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["eleak", "Сливы"], ["", `Задание ${t._g.k === "—" ? "без номера" : t._g.k}${t._g.list.length > 1 ? `, вариант ${t._v}` : ""}`]])}
    <div class="pagehead" style="margin-top:6px"><div><div class="chips" style="margin-bottom:8px"><span class="tag lime">слив с Google Диска</span><span class="tag">задание ${esc(t._g.k === "—" ? "без номера" : t._g.k)}${t._g.list.length > 1 ? ` · вариант ${t._v} из ${t._g.list.length}` : ""}</span>${t.pts ? `<span class="tag">${exPtsWord(t.pts)}</span>` : ""}<span class="tag">${i} из ${L25L.length}</span></div><h1 class="h-lg" style="font-size:clamp(28px,3.6vw,42px)">${t._g.k === "—" ? "" : `${esc(t._g.k)}. `}${esc(t.topic)}</h1>${t._g.list.length > 1 ? `<div class="chips" style="margin-top:12px">${t._g.list.map((x) => `<a class="chip ${x === t ? "on" : ""}" href="#/l25/${L25L.indexOf(x) + 1}">Вариант ${x._v} ${l25Ok(x) ? "✓" : ""}</a>`).join("")}</div>` : ""}</div></div>
    <div style="max-width:900px"><section class="exam-inline"><div class="paper"><div class="blocks">${renderBlocks(t.cond)}</div><p class="tiny muted" style="margin-top:10px">Дословно с листа · фото ${esc((t.photos || []).join(", "))}</p></div>
      <div class="check">${quizHTML(qid, t.quiz)}</div>
      ${t.unsure ? `<div class="b-note trap" style="margin-top:12px"><b>Что на фото нечётко</b><span>${md(t.unsure)}</span></div>` : ""}
      ${t.also26 && XMAP[t.also26] ? `<div class="b-note tip" style="margin-top:12px"><b>Было на экзамене 21.12.2026</b><span>Это же задание попалось на экзамене: <a href="#/et/${t.also26}/1">задание ${exT(t.also26).sheetNo} слива 21.12</a>.</span></div>` : ""}
      <div class="exam-inline-sol"${shown ? "" : " hidden"}><h2 class="h-md" style="margin:22px 0 12px">Разбор</h2><div class="blocks">${renderBlocks(t.sol)}</div></div>
      <div class="qz-actions">${shown ? "" : `<button class="pill ghost" data-act="inline-sol">Показать разбор</button>`}</div></section>
    ${ls.length ? `<div class="white" style="margin-top:22px"><h2 class="h-sm" style="margin-bottom:10px">Теория к этому заданию</h2><div class="lesson-list">${ls.map((l, k) => lessonRow(l, k)).join("")}</div></div>` : ""}
    ${sims.length ? `<div class="white" style="margin-top:14px"><h2 class="h-sm" style="margin-bottom:10px">Потренироваться на похожих</h2><div style="display:flex;gap:8px;flex-wrap:wrap">${sims.join("")}</div></div>` : ""}
    <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">${i < L25L.length ? `<a class="pill ink" href="#/l25/${i + 1}">Следующее задание →</a>` : ""}${i > 1 ? `<a class="pill ghost" href="#/l25/${i - 1}">← Предыдущее</a>` : ""}<a class="pill ghost" href="#/eleak">Все сливы</a></div></div>`;
  }

  /* ---------- Тренажёр ---------- */
  const exSeeds = {}, exIdx = {}, exQueue = {}, exLast = {}, exShown = {};
  const exSig = (g) => JSON.stringify(g.cond);
  function exNextIdx(n) {
    const size = EXG && EXG.poolSize ? EXG.poolSize(n) : Infinity;
    if (!isFinite(size)) return null;
    let q = exQueue[n];
    if (!q || !q.length) {
      q = Array.from({ length: size }, (_, i) => i);
      for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
      if (q.length > 1 && q[0] === exLast[n]) q.push(q.shift());
      exQueue[n] = q;
    }
    const i = q.shift(); exLast[n] = i; return i;
  }
  function viewEXSim() {
    if (!XN || !EXG) return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Тренажёр"]])}${exChips("esim")}${exEmpty()}`;
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Тренажёр"]])}${exChips("esim")}<div class="pagehead"><div><h1 class="h-xl">Тренажёр к экзамену</h1><p class="muted" style="margin-top:10px;max-width:62ch">Задания того же типа, что в формате экзамена: та же логика, другие числа и ловушки. В тестах — банк вопросов на ту же тему. Шаг курса засчитывается после ${EX_GOAL} верных ответов подряд. Тренажёры разложены по номерам экзамена: под каждым номером — его темы.</p></div></div>
    ${EX_PLAN.map((g) => `${exNumHead(g)}<div class="tr-grid">${exThemes(g).map((p) => exSimCard(p, g.ns[0])).join("")}</div>`).join("")}`;
  }
  function viewEXSimTask(a) {
    if (!XN || !EXG) return viewEXSim();
    const n = Math.min(XN, Math.max(1, parseInt(a, 10) || 1)), t = exT(n), seed = exSeeds[n] || (exSeeds[n] = Math.floor(Math.random() * 1e9) + 1);
    if (!(n in exIdx)) exIdx[n] = exNextIdx(n);
    const g = EXG.make(n, seed, exIdx[n]), qid = `exs.${n}.${seed}`, s = exSt()[n] || {};
    exShown[n] = exSig(g);
    EPH[qid] = Object.assign(g.quiz, { exN: n });
    if (g.open) EPH[`${qid}.open`] = g.open;
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["ecourse", "Курс"], ["", `Похожие на ${exName(n).toLowerCase()}`]])}
    <div class="pagehead" style="margin-top:6px"><div><div class="chips"><span class="tag lime">Похожее на ${exName(n).toLowerCase()}</span><span class="tag">${exPtsWord(exPts(n))}</span></div><h1 class="h-lg" style="font-size:clamp(28px,3.6vw,42px);margin-top:8px">${esc(t.topic)}</h1></div><div style="text-align:right;flex:none"><span class="dots" style="font-size:36px" id="tr-stat">${s.streak || 0}</span><div class="tiny muted" id="tr-sub">подряд верно · лучшая ${s.best || 0}, цель ${EX_GOAL}</div></div></div>
    <div style="max-width:900px"><div class="paper"><div class="blocks">${renderBlocks(g.cond)}</div></div><div class="check">${quizHTML(qid, g.quiz, {})}${g.open ? `<div style="margin-top:14px">${quizHTML(`${qid}.open`, g.open, {})}</div>` : ""}</div>
      <div class="gen-actions"><button class="pill ink" data-act="ex-next" data-n="${n}">Новое задание</button><button class="pill ghost" data-act="gen-sol">Показать решение</button><a class="pill ghost" href="#/et/${n}">${exName(n)} в формате экзамена</a><a class="pill ghost" href="#/ecourse">Вернуться в курс</a></div>
      <section id="gen-sol" hidden style="margin-top:10px"><h2 class="h-md" style="margin-bottom:14px">Решение</h2><div class="blocks">${renderBlocks(g.sol)}</div></section></div>`;
  }
  function exRecord(qid, ok) {
    const it = EPH[qid], n = it.exN, s = (exSt()[n] = exSt()[n] || { ok: 0, total: 0, streak: 0, best: 0 });
    if (!it.counted) { it.counted = true; s.total++; if (ok) { s.ok++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; save(); }
    const a = $("#tr-stat"), b = $("#tr-sub"); if (a) a.textContent = s.streak; if (b) b.textContent = `подряд верно · лучшая ${s.best}, цель ${EX_GOAL}`;
    const gs = $("#gen-sol"); if (gs) gs.hidden = false;
    if (ok && s.best === EX_GOAL && s.streak === EX_GOAL) toast(`Тренажёр к заданию ${exNo(n)} пройден`);
  }

  /* ---------- Пробный экзамен и варианты на время ---------- */
  let exmTimer = null;
  function exmTasks(a) { return (a.picks || exLegacy(a)).map(exBuild); }
  function exmQuiz(t, ans) {
    const q = t.quiz, a = ans[t.n];
    let inner = "";
    if (q.type === "choice") inner = `<div class="opts">${q.options.map((o, i) => `<button class="opt${a === i ? " sel" : ""}" data-act="exm-opt" data-n="${t.n}" data-i="${i}"><i></i><span>${letOpt(o, i)}</span></button>`).join("")}</div>`;
    else if (q.type === "multi") inner = `<p class="tiny muted" style="margin:0 0 8px">Верных вариантов может быть несколько: отметь все.</p><div class="opts">${q.options.map((o, i) => `<button class="opt multi${Array.isArray(a) && a.includes(i) ? " sel" : ""}" data-act="exm-multi" data-n="${t.n}" data-i="${i}" aria-pressed="${Array.isArray(a) && a.includes(i)}"><i></i><span>${letOpt(o, i)}</span></button>`).join("")}</div>`;
    else if (q.type === "sort") { const h = (x) => { let v = 7; for (const c of x) v = (v * 31 + c.charCodeAt(0)) >>> 0; return v; }; const order = q.items.map((it, i) => ({ it, i })).sort((x, y) => h(x.it.text + t.n) - h(y.it.text + t.n)); inner = `<p style="margin:0 0 6px;font-weight:500">${md(q.q)}</p><p class="tiny muted" style="margin:0 0 10px">Установи соответствие: для каждой строки выбери группу.</p><div class="sort-list">${order.map(({ it, i }) => { const cur = (a || {})[i]; return `<div class="sort-item"><span>${md(it.text)}</span><div class="sort-b">${q.buckets.map((b, bi) => `<button data-act="exm-pick" data-n="${t.n}" data-f="${i}" data-b="${bi}" class="${cur === bi ? "on" : ""}" aria-pressed="${cur === bi}">${esc(b)}</button>`).join("")}</div></div>`; }).join("")}</div>`; }
    else if (q.type === "number") inner = `<div class="fields"><label class="field"><span>Ответ${q.unit ? `, ${esc(q.unit)}` : ""}</span><input class="num" inputmode="text" autocomplete="off" data-exm="${t.n}" data-f="0" value="${esc(((a || {})[0]) ?? "")}"></label></div>`;
    else inner = `<div class="fields">${(q.fields || []).map((f, i) => `<label class="field"><span>${md(f.label)}</span><input class="num" inputmode="text" autocomplete="off" data-exm="${t.n}" data-f="${i}" value="${esc(((a || {})[i]) ?? "")}"></label>`).join("")}</div>`;
    if (t.open) inner += `<label class="field" style="display:block;margin-top:12px"><span>${md(t.open.q)}</span><textarea class="open-in" rows="5" data-exm-open="${t.n}" placeholder="Вывод и рекомендация своими словами">${esc(ans[`${t.n}o`] || "")}</textarea></label>`;
    return inner;
  }
  function viewEXMock() {
    if (!XN || !EXG) return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Пробный экзамен"]])}${exChips("emock")}${exEmpty()}`;
    const M = exM(), a = M.active;
    if (a) return exmRun(a);
    const hist = M.history.filter((r) => r.kind === "gen");
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["", "Пробный экзамен"]])}${exChips("emock")}
    <section class="mesh mesh-blue" style="padding:34px;margin-bottom:18px;border-radius:var(--r-lg)"><h1 class="h-xl">Пробный экзамен</h1><p style="margin-top:10px;max-width:62ch;font-size:18px">${EX_N} заданий на ${EX_MAX} баллов по темам из описания экзамена: короткие расчёты с выбором ответа, расчёты с открытым ответом, задания с письменным выводом и комплексный анализ «затраты — объём — прибыль». Таймер, без подсказок; баллы и разбор только после сдачи. Каждый запуск — новый вариант.</p></section>
    <div class="mock-modes"><div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Новый вариант</h2><p class="muted small">Числа и вопросы меняются при каждом запуске, поэтому видно, понимаешь ли ты метод, а не помнишь ответы.</p><label class="small muted">Время <select class="sel-time" id="exm-min-g">${[90, 120, 150].map((m) => `<option value="${m}"${m === EXD.meta.minutes ? " selected" : ""}>${m} минут</option>`).join("")}</select></label><button class="pill ink" data-act="exm-start" data-kind="gen" style="margin-top:auto">Начать</button></div>
    <div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Готовые варианты</h2><p class="muted small">Варианты 1 и 2 с разобранными решениями, тоже на время. Состав тот же: ${EX_N} номеров, темы как в курсе подготовки.</p><a class="pill" href="#/etasks" style="margin-top:auto">Перейти</a></div></div>
    ${M.history.length ? `<div class="sechead"><h2 class="h-md">История</h2></div><div class="white">${[...M.history].reverse().map((r) => `<div class="history-row"><span>${new Date(r.ts).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}, ${r.kind === "var" ? `вариант ${r.v + 1}` : "новый вариант"}${r.picks ? "" : " (только управленческий учёт)"}</span><b style="font-weight:550">${r.pts} из ${r.max} баллов · оценка ${r.grade}</b></div>`).join("")}</div>` : ""}
    ${hist.length ? "" : `<p class="small muted" style="margin-top:14px">Совет: сначала пройди курс хотя бы до середины, иначе пробный экзамен покажет только то, что тем ещё не было.</p>`}`;
  }
  function exmRun(a) {
    const list = exmTasks(a), ans = a.answers;
    const sec = (t) => `<section style="margin-bottom:16px" id="exm-${t.n}"><div class="white" style="border-radius:24px"><h3 class="h-sm" style="margin-bottom:10px;display:flex;justify-content:space-between;gap:10px;align-items:center">Задание ${t.n}<span class="tag">${exPtsWord(t.pts)}</span></h3>${t.caseCond ? `<div class="paper" style="margin-bottom:12px"><div class="blocks">${renderBlocks(t.caseCond)}</div></div>` : ""}<div class="blocks" style="margin-bottom:12px">${renderBlocks(t.cond)}</div>${exmQuiz(t, ans)}</div></section>`;
    return `<div class="sticky-mock"><span class="h-sm">${a.kind === "var" ? `Вариант ${a.v + 1}` : "Пробный экзамен"}</span><span class="dots" id="exm-time" style="font-size:26px">--:--</span><button class="pill ink" data-act="exm-submit">Сдать работу</button></div>
      ${list.map(sec).join("")}
      <div style="display:flex;justify-content:center;gap:10px;margin:26px 0"><button class="pill ink" data-act="exm-submit">Сдать работу</button><button class="pill ghost" data-act="exm-cancel">Прервать без оценки</button></div>`;
  }
  function exmClock() {
    clearInterval(exmTimer); const a = exM().active; if (!a) return;
    const tick = () => { const el = $("#exm-time"); if (!el || !exM().active) { clearInterval(exmTimer); return; } const left = a.start + a.minutes * 60000 - Date.now(); if (left <= 0) { clearInterval(exmTimer); exmSubmit(true); return; } const s = Math.floor(left / 1000); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    tick(); exmTimer = setInterval(tick, 1000);
  }
  const exNumOk = (f, x) => { const v = parseNum(x); return !isNaN(v) && Math.abs(v - f.answer) <= (f.tol || 0) + 1e-9; };
  function exmEval(t, ans) {
    const q = t.quiz, a = ans[t.n];
    let ok = false;
    if (q.type === "choice") ok = a === q.answer;
    else if (q.type === "multi") ok = Array.isArray(a) && a.length === q.answer.length && q.answer.every((x) => a.includes(x));
    else if (q.type === "sort") ok = q.items.every((it, i) => a && a[i] === it.b);
    else if (q.type === "number") ok = exNumOk(q, a && a[0]);
    else ok = (q.fields || []).every((f, i) => exNumOk(f, a && a[i])) || !!(q.alt && q.alt.values.every((x, i) => Math.abs(parseNum(a && a[i]) - x) <= 0.005 + 1e-9));
    if (t.pts < 8) return { n: t.n, ok, num: ok, openOk: null, got: ok ? t.pts : 0, pts: t.pts };
    /* Шкала из методических указаний для заданий на 8 и 10 баллов:
       8 (10) — расчёты и вывод верны; 6 (7) — расчёты верны, вывод неполный, или одна арифметическая ошибка при верном выводе;
       4 (5) — расчёты верны, но вывод не обоснован или его нет, или метод верный, но существенные ошибки в расчётах; иначе 0 */
    const nf = q.type === "fields" ? (q.fields || []).length : 1, fok = ok ? nf : q.type === "fields" ? (q.fields || []).filter((f, i) => exNumOk(f, a && a[i])).length : 0;
    const txt = t.open ? String(ans[`${t.n}o`] || "").trim() : "", g = t.open && txt.length > 20 ? window.GRADE.grade(txt, t.open.kw, t.open.need, t.open.bad) : null;
    const full = !t.open || !!(g && g.ok), part = !t.open || !!(g && !g.bad.length && g.found >= Math.max(1, Math.ceil(g.need / 2)));
    const L = t.pts >= 10 ? [0, 5, 7, 10] : [0, 4, 6, 8];
    let lvl = 0, why = "";
    if (ok && full) { lvl = 3; why = "расчёты и вывод верны"; }
    else if (ok && part) { lvl = 2; why = "расчёты верны, но вывод неполный: не хватает аргументов"; }
    else if (!ok && nf >= 3 && fok === nf - 1 && full) { lvl = 2; why = "одна ошибка в расчётах, вывод верный"; }
    else if (ok) { lvl = 1; why = t.open ? "расчёты верны, но вывод не обоснован или его нет" : "расчёты верны"; }
    else if (nf > 1 && fok * 2 >= nf && part) { lvl = 1; why = "метод верный, но существенные ошибки в расчётах"; }
    else why = fok ? "большая часть расчётов неверна" : "расчёты неверны";
    return { n: t.n, ok: lvl === 3, num: ok, openOk: t.open ? full : null, got: L[lvl], pts: t.pts, why };
  }
  /* Оценка выше 8 — только если за задачу на 10 баллов не 0 и за остальные набрано не меньше 70 % */
  function exGrade(res) {
    const pts = res.reduce((a, r) => a + r.got, 0), max = res.reduce((a, r) => a + r.pts, 0) || 100;
    let g = Math.round((pts / max) * 10 * 100) / 100;
    const top = res.filter((r) => r.pts >= 10), rest = res.filter((r) => r.pts < 10), restPts = rest.reduce((a, r) => a + r.got, 0), restMax = rest.reduce((a, r) => a + r.pts, 0);
    const capped = g > 8 && (top.some((r) => r.got === 0) || (restMax && restPts < 0.7 * restMax));
    if (capped) g = 8;
    return { pts, max, grade: Math.round(g), raw: g, capped };
  }
  function exmSubmit(auto) {
    const M = exM(), a = M.active; if (!a) return; clearInterval(exmTimer);
    const list = exmTasks(a), res = list.map((t) => exmEval(t, a.answers)), G2 = exGrade(res);
    const rec = { ts: Date.now(), kind: a.kind, v: a.v, seed: a.seed, picks: a.picks || null, pts: G2.pts, max: G2.max, grade: G2.grade, capped: G2.capped, score: res.filter((r) => r.ok).length, total: list.length, res, answers: a.answers, used: Math.round((Date.now() - a.start) / 60000), minutes: a.minutes };
    M.history.push(rec); M.active = null; M.last = rec;
    /* Готовые задания банка УУ из варианта засчитываются и в курсе; задания финучёта здесь с новыми числами — их не записываем */
    if (a.kind === "var") res.forEach((r, i) => { const t = list[i]; if (t.s !== "ex" || t.vi == null) return; const q = exQ(t.k, t.vi), p = S.quiz[q]; if (r.num || !p || !p.ok) S.quiz[q] = { ok: r.num, first: p ? p.first : r.num, tries: (p ? p.tries : 0) + 1, t: Date.now() }; });
    bump(); save(); location.hash = "#/emock/result";
    if (auto) toast("Время вышло, работа сдана");
  }
  function viewEXMockResult() {
    const M = exM(), r = M.last || M.history[M.history.length - 1]; if (!r) return viewEXMock();
    const list = exmTasks(r), by = {}; r.res.forEach((x) => (by[x.n] = x));
    const ansText = (t) => { const a = r.answers[t.n], q = t.quiz; if (q.type === "sort") return q.items.map((it, i) => `${md(it.text)} → ${a && a[i] != null ? esc(q.buckets[a[i]]) : "—"}`).join("<br>"); if (q.type === "choice") return a != null ? md(q.options[a]) : "нет ответа"; if (q.type === "multi") return Array.isArray(a) && a.length ? a.map((i) => md(q.options[i])).join("; ") : "нет ответа"; if (q.type === "number") return a && a[0] ? esc(a[0]) : "—"; return (q.fields || []).map((f, i) => (a && a[i] ? esc(a[i]) : "—")).join("; "); };
    const right = (t) => { const q = t.quiz; if (q.type === "sort") return q.items.map((it) => `${md(it.text)} → ${esc(q.buckets[it.b])}${it.w ? `<br><span class="small muted">${md(it.w)}</span>` : ""}`).join("<br>"); if (q.type === "choice") return md(q.options[q.answer]); if (q.type === "multi") return q.answer.map((i) => md(q.options[i])).join("; "); if (q.type === "number") return fmtA(q.answer); return (q.fields || []).map((f) => fmtA(f.answer)).join("; "); };
    const pct = Math.round((r.pts / r.max) * 100);
    const byPart = (pt) => list.reduce((a, t) => (t.part === pt ? [a[0] + by[t.n].got, a[1] + t.pts] : a), [0, 0]), pf = byPart("fin"), pm = byPart("mgmt");
    const partLine = pf[1] ? `<div class="small" style="margin-top:8px;opacity:.95">Финансовый учёт: ${pf[0]} из ${pf[1]} баллов · управленческий учёт: ${pm[0]} из ${pm[1]}</div>` : "";
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["emock", "Пробный экзамен"], ["", "Результат"]])}
    <section class="mesh ${pct >= 85 ? "mesh-green" : pct >= 60 ? "mesh-orange" : "mesh-pink"}" style="padding:34px;margin-bottom:18px;text-align:center;border-radius:var(--r-lg)"><div style="font-size:17px">${r.kind === "var" ? `Вариант ${r.v + 1}` : "Пробный экзамен"}</div><div class="dots" style="font-size:96px;margin:14px 0 6px">${r.pts}</div><div style="font-size:18px">из ${r.max} баллов · оценка за экзамен ${r.grade} из 10</div><div class="small" style="margin-top:8px;opacity:.9">Потрачено ${r.used} из ${r.minutes} мин. Верно ${r.score} из ${r.total} заданий.${r.capped ? " Оценка ограничена 8: для оценки выше 8 нужно не 0 за задачу на 10 баллов и не меньше 70 % баллов за остальные задания." : ""}</div>${partLine}</section>
    <div class="result-grid" style="margin-bottom:22px">${list.map((t) => `<a class="tile ${by[t.n].ok ? "ok" : by[t.n].got ? "" : "bad"}" href="#/emock/result" data-scroll="exr-${t.n}" title="${t.part === "fin" ? "Финансовый" : "Управленческий"} учёт: ${by[t.n].got} из ${t.pts} баллов">${t.n}</a>`).join("")}</div>
    ${list.filter((t) => !by[t.n].ok).map((t) => `<details class="case-step" id="exr-${t.n}"><summary><span>Задание ${t.n}. ${esc(t.topic)} · ${by[t.n].got} из ${t.pts} баллов</span></summary><div class="blocks">${t.caseCond ? renderBlocks(t.caseCond) : ""}${renderBlocks(t.cond)}<p><b>Твой ответ:</b> ${ansText(t)}</p><p><b>Верно:</b> ${right(t)}</p>${by[t.n].why ? `<p><b>Оценка по шкале экзамена:</b> ${by[t.n].got} из ${t.pts} — ${esc(by[t.n].why)}.</p>` : ""}${t.open ? `<p><b>Вывод:</b> ${by[t.n].openOk ? "засчитан" : (() => { const g = window.GRADE.grade(String(r.answers[`${t.n}o`] || ""), t.open.kw, t.open.need, t.open.bad); return g.bad.length ? `не засчитан — вывод противоречит расчёту (${esc(g.bad.join("; "))})` : `не засчитан — в выводе не хватает ключевых идей: ${esc(g.hits.filter((h) => !h.ok).map((h) => h.l).join("; "))}`; })()}</p><div class="b-note tip"><b>Образец вывода</b><span>${md(t.open.model)}</span></div>` : ""}${renderBlocks(t.sol)}<div><a class="pill sm" href="#/${t.s === "kr" ? "sim" : "esim"}/${t.k}">Потренировать похожие</a></div></div></details>`).join("")}
    <div style="display:flex;gap:8px;margin-top:20px;flex-wrap:wrap"><a class="pill ink" href="#/emock">Ещё пробный</a><a class="pill" href="#/ecourse">К курсу</a><a class="pill" href="#/mistakes">Работа над ошибками</a></div>`;
  }
  let lsKey = null;
  function viewEXSort(a) {
    const k = a === "0" || a === "1" ? +a : null, pool = k == null ? [...lsPool()[0], ...lsPool()[1]] : lsPool()[k];
    if (!pool.length) return viewEXCourse();
    let e = pool.find((x) => x.key === lsKey);
    if (!e) { const open = pool.filter((x) => !isOk(x.key)), src = open.length ? open : pool; e = src[Math.floor(Math.random() * src.length)]; lsKey = e.key; }
    const c0 = lsSolved(0), c1 = lsSolved(1);
    return `${crumbs([["", "Главная"], ["e", "Экзамен"], ["ecourse", "Курс"], ["", "Тесты на соответствие"]])}
    <div class="pagehead" style="margin-top:6px"><div><div class="chips" style="margin-bottom:8px"><span class="tag lime">Задание 3 экзамена</span><span class="tag">2 балла</span></div><h1 class="h-lg" style="font-size:clamp(30px,4vw,46px)">Тесты на соответствие</h1><p class="muted" style="margin-top:8px;max-width:62ch">На экзамене тест может быть на соответствие: для каждой строки выбрать группу. Частичных баллов нет, нужно разнести всё верно. Решено: финансовый учёт ${Math.min(c0, LS_GOAL)} из ${LS_GOAL}, управленческий ${Math.min(c1, LS_GOAL)} из ${LS_GOAL}.</p></div></div>
    <div class="chips" style="margin-bottom:14px">${[["", "Обе части"], ["0", "Финансовый учёт"], ["1", "Управленческий учёт"]].map(([v, t]) => `<a class="chip ${(k == null ? "" : String(k)) === v ? "on" : ""}" href="#/esort${v ? "/" + v : ""}">${t}</a>`).join("")}</div>
    <div class="white" style="border-radius:24px"><p class="tiny muted" style="margin:0 0 10px">Тема: ${esc(e.l.title)}</p>${quizHTML(e.key, e.q)}</div>
    <div class="qz-actions" style="margin-top:14px"><button class="pill ink" data-act="esort-next">Следующий тест</button><a class="pill ghost" href="#/l/${e.l.id}">Урок с этой темой</a><a class="pill ghost" href="#/ecourse">Вернуться в курс</a></div>`;
  }
  function exAct(act, ac) {
    if (act === "l25-ticket") { S.l25t = Math.max(0, parseInt(ac.dataset.k, 10) || 0); save(); route(); window.scrollTo(0, 0); return true; }
    if (act === "esort-next") { lsKey = null; route(); window.scrollTo(0, 0); return true; }
    if (act === "ex-next") {
      const n = parseInt(ac.dataset.n, 10); let seed, tries = 0;
      exIdx[n] = exNextIdx(n);
      do { seed = Math.floor(Math.random() * 1e9) + 1; tries++; } while (exIdx[n] == null && tries < 12 && exSig(EXG.make(n, seed)) === exShown[n]);
      exSeeds[n] = seed; route(); return true;
    }
    if (act === "exm-start") { const kind = ac.dataset.kind, v = +(ac.dataset.v || 0), sel = $(kind === "var" ? `#exm-min-v${v}` : "#exm-min-g"); const seed = Math.floor(Math.random() * 1e9) + 1; exM().active = { kind, v, start: Date.now(), minutes: sel ? +sel.value : EXD.meta.minutes, seed, picks: exPicks(kind, v, seed), answers: {} }; save(); location.hash = "#/emock"; route(); return true; }
    if (act === "exm-opt") { const a = exM().active; if (!a) return true; a.answers[+ac.dataset.n] = +ac.dataset.i; save(); $$(`[data-act="exm-opt"][data-n="${ac.dataset.n}"]`).forEach((b) => b.classList.toggle("sel", b === ac)); return true; }
    if (act === "exm-pick") { const a = exM().active; if (!a) return true; const n = +ac.dataset.n, f = +ac.dataset.f, b = +ac.dataset.b; a.answers[n] = a.answers[n] || {}; a.answers[n][f] = b; save(); $$(`[data-act="exm-pick"][data-n="${n}"][data-f="${f}"]`).forEach((x) => { const on = x === ac; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); return true; }
    if (act === "exm-multi") { const a = exM().active; if (!a) return true; const n = +ac.dataset.n, i = +ac.dataset.i, cur = Array.isArray(a.answers[n]) ? a.answers[n] : []; a.answers[n] = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]; save(); ac.classList.toggle("sel", a.answers[n].includes(i)); ac.setAttribute("aria-pressed", a.answers[n].includes(i)); return true; }
    if (act === "exm-submit") { exmSubmit(false); return true; }
    if (act === "exm-cancel") { exM().active = null; save(); route(); return true; }
    return false;
  }
  document.addEventListener("input", (e) => {
    const el = e.target, a = exM().active; if (!a) return;
    if (el.dataset && el.dataset.exm) { const n = +el.dataset.exm; a.answers[n] = a.answers[n] || {}; a.answers[n][+el.dataset.f] = el.value; save(); }
    else if (el.dataset && el.dataset.exmOpen) { a.answers[`${el.dataset.exmOpen}o`] = el.value; save(); }
  });

  /* ---------- Два трека в уроке: контрольная (финансовый учёт) и экзамен (управленческий учёт) ---------- */
  const TRK_KR = { key: "kr", no: (n) => n, suf: " контрольной", tasks: KT, lessonsOf, done: leakDone, step: stepDone, href: (n) => `#/kr/${n}`, sim: (n) => `#/sim/${n}`, course: "#/course", inline: krInline, secTitle: "Задания с контрольной по этой теме", onWhat: "контрольной", what: "с контрольной" };
  const TRK_EX = { key: "ex", no: exNo, suf: "", tasks: XT, lessonsOf: exLessonsOf, done: exDone, step: exStepDone, href: (n) => `#/et/${n}`, sim: (n) => `#/esim/${n}`, course: "#/ecourse", inline: exInline, secTitle: "Задания в формате экзамена по этой теме", onWhat: "экзамене", what: "в формате экзамена" };

  /* ---------- Главная: контрольная и экзамен рядом ---------- */
  function viewHome2() {
    const krLeft = daysLeft(), exLeft = exDaysLeft(), krR = krReadiness(), exR = exReadiness();
    const krSteps = KT.filter((t) => stepDone(t.n)).length, exSteps = exAllSteps(), krN = krNext(), exN = exNext();
    const finL = LESSONS.filter((l) => partOf(l.mod) === "fin");
    const doneOf = (ls) => ls.filter((l) => lessonState(l) === "done").length;
    const krPast = krLeft != null && krLeft < 0, errs = mistakes().length;
    const days = (left, gen, nom, past) => left == null ? `Дата ${gen} не указана` : left > 0 ? `До ${gen} ${left} ${plural(left, "день", "дня", "дней")}` : left === 0 ? `${nom} сегодня` : `${nom} ${past}`;
    const card = (o) => `<section class="mesh ${o.mesh} track-card"><div class="tc-top"><span class="tag" style="background:rgba(255,255,255,.85);color:#1B1C1F">${o.tag}</span><span class="small" style="opacity:.92">${esc(o.when)}</span></div>
      <h2 class="h-lg" style="margin-top:14px">${o.title}</h2><p style="margin-top:8px;max-width:46ch;opacity:.95">${o.text}</p>
      <div class="tc-stats"><div><span class="dots">${o.ready}</span><small>готовность, %</small></div><div><span class="dots">${o.steps}</span><small>шагов курса из ${o.of}</small></div><div><span class="dots">${o.lessons}</span><small>уроков из ${o.lOf}</small></div></div>
      <div class="tc-next"><small>Следующий шаг</small><b>${esc(o.next)}</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto"><a class="pill" style="background:#fff;color:#1B1C1F" href="#/${o.go}">Продолжить</a><a class="pill" style="background:rgba(255,255,255,.24);color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)" href="#/${o.home}">Обзор</a></div></section>`;
    const krCard = card({ mesh: "mesh-orange", tag: "Финансовый учёт · темы 1–4", when: days(krLeft, "контрольной", "Контрольная", "прошла"), title: "Контрольная", text: "Слитые задания с прошлой контрольной (25 заданий), курс по шагам, тренажёр и пробник.", ready: krR, steps: krSteps, of: KN, lessons: doneOf(finL), lOf: finL.length, next: krN ? krN.title : "", go: krN ? krN.link : "course", home: "k" });
    const exCard = card({ mesh: "mesh-magenta", tag: "Весь курс · темы 1–7", when: days(exLeft, "экзамена", "Экзамен", "прошёл"), title: "Экзамен", text: `Финансовый и управленческий учёт вместе, как на экзамене. Задания в формате экзамена (не слитые), курс по шагам, тренажёр и пробный экзамен на ${EXD.meta.minutes} минут.`, ready: exR, steps: exSteps, of: EX_N, lessons: doneOf(LESSONS), lOf: LESSONS.length, next: exN ? exN.title : "", go: exN ? exN.link : "ecourse", home: "e" });
    return `${crumbs([["", "Главная"]])}<div class="pagehead"><div><h1 class="h-xl">Финансовый и управленческий учёт</h1><p class="muted" style="margin-top:10px;max-width:66ch">Две подготовки: к контрольной по финансовому учёту и к экзамену по всему курсу, где будут задания и по финансовому, и по управленческому учёту. Теория общая: что пройдено к контрольной, засчитывается и к экзамену.</p></div></div>
    <div class="track-cards">${krPast ? exCard + krCard : krCard + exCard}</div>
    <div class="sechead"><div><h2 class="h-lg">Теория</h2><p class="muted small" style="margin-top:4px">${doneOf(LESSONS)} из ${LESSONS.length} уроков пройдено.</p></div><a class="pill" href="#/theory">Вся теория</a></div>
    ${theoryParts(false)}
    <div class="sechead"><h2 class="h-lg">Инструменты</h2></div>
    <div class="tr-grid" style="margin-bottom:18px">
      ${toolCard("mistakes", "Работа над ошибками", "Все задания контрольной и экзамена, где был неверный ответ.", "#F0558C", errs ? `${errs} к разбору` : "")}
      ${toolCard("cards", "Карточки", "Термины и формулы обеих частей курса.", "#6FA7B8", "")}
      ${toolCard("cheat/ex", "Шпаргалка к экзамену", "Формулы управленческого учёта и главное по финансовому.", "#6E9BE8", "")}
      ${toolCard("cheat", "Шпаргалка к контрольной", "Главное по финансовому учёту.", "#F4802B", "")}
    </div>`;
  }
