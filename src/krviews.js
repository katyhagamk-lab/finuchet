  /* ===================== Контрольная 2026/2027: курс, слитые задания, тренажёр, пробник =====================
     Этот файл вставляется сборкой (build.mjs) внутрь app.js на место метки и пользуется его функциями. */
  const KR = window.KR, KG = window.KRGEN, KT = KR.tasks, KN = KT.length;
  const krT = (n) => KT[n - 1];
  const krQ = (n, vi) => `kr.${n}.${vi}`;
  const krOpenQ = (n, vi) => `kr.${n}.${vi}.open`;
  const krVars = (n) => krT(n).v.length;
  const krCase = (t, v) => { const k = v && "caseKey" in v ? v.caseKey : t.caseKey; return k ? KR.cases[k] : null; };
  /* Названия вариантов и номер варианта для прогона «Вариант N целиком».
     У варианта листа 3 есть sheet: 3. Если без sheet один вариант, он общий для листов 1 и 2, иначе i-й вариант — i-й лист. */
  const LEAK_VARS = 3;
  const vName = (t, i) => t.v[i].name || `Вариант ${i + 1}`;
  const vShort = (t, i) => t.v[i].short || `В${i + 1}`;
  const vSheets = (t, i) => (t.v[i].sheet ? [t.v[i].sheet] : t.v.filter((x) => !x.sheet).length === 1 ? [1, 2] : [i + 1]);
  const runVi = (t, v) => Math.max(0, t.v.findIndex((_, i) => vSheets(t, i).includes(v + 1)));
  /* Пометки с чужих листов (что обведено на фото) в разборе не показываем. */
  const krSol = (t, blocks) => (blocks || []).flatMap((b) => (b && b.t === "kcase" ? krCase(t).steps[b.part] : [b])).filter((b) => !(b && b.t === "note" && /фото/i.test(String(b.text || ""))));
  const vLabel = (n, vi) => (krVars(n) > 1 ? vName(krT(n), vi).toLowerCase() : "оба варианта");
  KT.forEach((t) => t.v.forEach((v, vi) => {
    QREG[krQ(t.n, vi)] = { item: v.quiz, bankRef: { label: `Контрольная, задание ${t.n}${t.v.length > 1 ? `, ${vName(t, vi).toLowerCase()}` : ""}`, link: `kr/${t.n}/${vi + 1}`, cond: krCase(t, v) ? [] : v.cond } };
    if (v.open) QREG[krOpenQ(t.n, vi)] = { item: v.open, bankRef: { label: `Контрольная, задание ${t.n}, пояснение`, link: `kr/${t.n}`, cond: [] } };
  }));
  /* Урок, после которого задание показывается целиком: последний урок из его списка */
  const KR_AFTER = {}; KT.forEach((t) => { const id = t.lessons[t.lessons.length - 1]; (KR_AFTER[id] = KR_AFTER[id] || []).push(t.n); });
  const krSt = () => (S.krs = S.krs || {});
  const krM = () => (S.krmock = S.krmock || { active: null, history: [] });
  const leakOk = (n, vi) => isOk(krQ(n, vi));
  const leakDone = (n) => krT(n).v.every((_, vi) => leakOk(n, vi));
  const leakTried = (n) => krT(n).v.some((_, vi) => isTried(krQ(n, vi)));
  const simBest = (n) => (krSt()[n] || {}).best || 0;
  const SIM_GOAL = 3;
  const stepDone = (n) => leakDone(n) && simBest(n) >= SIM_GOAL;
  const lessonsOf = (n) => krT(n).lessons.map((id) => LMAP[id]).filter(Boolean);
  const theoryPct = (n) => { const ls = lessonsOf(n); return ls.length ? ls.filter((l) => lessonState(l) === "done").length / ls.length : 1; };
  const stepPct = (n) => (leakDone(n) ? 0.4 : leakTried(n) ? 0.15 : 0) + Math.min(simBest(n), SIM_GOAL) / SIM_GOAL * 0.4 + theoryPct(n) * 0.2;
  function krReadiness() { return Math.round((KT.reduce((a, t) => a + stepPct(t.n), 0) / KN) * 100); }
  const krBest = (kind, v) => krM().history.filter((r) => r.kind === kind && (v == null || r.v === v)).reduce((a, r) => Math.max(a, r.score), -1);
  function krNext() {
    for (const b of KR.blocks) for (const n of b.ns) {
      if (stepDone(n)) continue;
      const l = lessonsOf(n).find((x) => lessonState(x) !== "done");
      if (l && !leakTried(n)) return { title: `Теория к заданию ${n}: ${l.title}`, link: `l/${l.id}`, n };
      if (!leakDone(n)) return { title: `Слитое задание ${n}: ${krT(n).topic}`, link: `kr/${n}`, n };
      return { title: `Тренажёр к заданию ${n}: ещё ${SIM_GOAL - simBest(n)} верно подряд`, link: `sim/${n}`, n };
    }
    if (krBest("leak", 0) < KN) return { title: "Вариант 1 как на контрольной: цель 25 из 25", link: "leak", n: 0 };
    if (krBest("leak", 1) < KN) return { title: "Вариант 2 как на контрольной: цель 25 из 25", link: "leak", n: 0 };
    if (krBest("leak", 2) < KN) return { title: "Вариант 3 как на контрольной: цель 25 из 25", link: "leak", n: 0 };
    return { title: "Пробник с новыми числами: цель 24+ из 25", link: "mock2", n: 0 };
  }
  const kindTag = (t) => `<span class="tag">${esc(t.kind)}</span>`;
  const leakWrong = (n) => krT(n).v.some((_, vi) => { const q = S.quiz[krQ(n, vi)]; return q && q.ok === false; });
  const statDot = (n) => (stepDone(n) ? "ok" : leakWrong(n) ? "bad" : leakTried(n) ? "seen" : "");
  const krTiles = (cur, href = (n) => `#/kr/${n}`) => `<div class="result-grid kr-grid">${KT.map((t) => `<a class="tile ${statDot(t.n)}${t.n === cur ? " cur" : ""}" href="${href(t.n)}" title="Задание ${t.n}: ${esc(t.topic)}">${t.n}</a>`).join("")}</div>`;
  const krChips = (cur) => `<div class="chips" style="margin-bottom:20px">${[["k", "Обзор"], ["course", "Курс"], ["leak", "Слитые задания"], ["sim", "Тренажёр"], ["mock2", "Пробник"], ["mistakes", "Ошибки"]].map(([k, t]) => `<a class="chip ${cur === k ? "on" : ""}" href="#/${k}">${t}</a>`).join("")}</div>`;

  /* ---------- Главная ---------- */
  function viewKRHome() {
    const ready = krReadiness(), left = daysLeft(), nx = krNext(), done = KT.filter((t) => stepDone(t.n)).length, leak = KT.reduce((a, t) => a + t.v.filter((_, vi) => leakOk(t.n, vi)).length, 0), leakAll = KT.reduce((a, t) => a + t.v.length, 0), errs = mistakes().length;
    const last = krM().history[krM().history.length - 1];
    const headline = left == null ? "Контрольная по финансовому учёту" : left > 0 ? `До контрольной ${left} ${plural(left, "день", "дня", "дней")}` : left === 0 ? "Контрольная сегодня" : "Контрольная по финансовому учёту";
    const FL = LESSONS.filter((l) => partOf(l.mod) === "fin"), FM = MODS.filter((m) => partOf(m) === "fin");
    const nextL = nx.link.startsWith("l/") ? LMAP[nx.link.slice(2)] : (lessonsOf(nx.n || 1)[0] || FL.find((l) => lessonState(l) !== "done"));
    const pillPos = FL.length && nextL && FL.includes(nextL) ? ((FL.indexOf(nextL) + 0.5) / FL.length) * 100 : 50;
    const bars = KT.map((t) => { const m = stepPct(t.n), lv = m >= 0.67 ? "l3" : m >= 0.34 ? "l2" : m > 0 ? "l1" : ""; return `<a href="#/kr/${t.n}" class="${lv}" title="Задание ${t.n}: ${esc(t.topic)}" aria-label="Задание ${t.n}">${"<i></i>".repeat(8)}</a>`; }).join("");
    const ticks = 41, nowTick = left == null ? -1 : Math.max(0, Math.min(ticks - 1, ticks - 1 - Math.min(Math.max(left, 0), ticks - 1)));
    const ruler = Array.from({ length: ticks }, (_, i) => `<i class="${i === nowTick ? "now" : ""}"></i>`).join("");
    const labels = FM.map((m) => `<span style="flex:${(m.lessons || []).length || 0.01} 1 0">${esc(SHORT[m.id] || m.title)}</span>`).join("");
    const trackCols = FL.map((l) => { const st = lessonState(l), secs = (l.sections || []).length, dots = Math.max(2, Math.min(9, secs * 2)); return `<a class="track-col ${st === "done" ? "done" : st === "part" ? "part" : ""}${(l.examTasks || []).length ? " ex" : ""}" href="#/l/${l.id}" title="${esc(l.title)}" aria-label="${esc(l.title)}">${"<i></i>".repeat(dots)}</a>`; }).join("");
    const tiles = KT.map((t) => `<a class="tile ${statDot(t.n) === "seen" ? "" : statDot(t.n)}" href="#/kr/${t.n}" title="Задание ${t.n}: ${esc(t.topic)}">${t.n}</a>`).join("");
    return `${crumbs([["", "Главная"], ["", "Контрольная"]])}
    <section class="hero">
      <div class="hero-title">
        <h1 class="h-xl">${esc(headline)}</h1>
        <div class="hero-stats">
          <div class="stat"><span class="dots">${done}</span><span class="tag">${plural(done, "шаг курса пройден", "шага курса пройдено", "шагов курса пройдено")} из ${KN}</span></div>
          <div class="stat"><span class="dots">${leak}</span><span class="tag">${plural(leak, "слитое задание решено", "слитых задания решено", "слитых заданий решено")} из ${leakAll}</span></div>
          <div class="stat"><span class="dots">${errs}</span><span class="tag">${plural(errs, "ошибка к разбору", "ошибки к разбору", "ошибок к разбору")}</span></div>
        </div>
      </div>
      <a href="#/mistakes" class="white side-card"><h3>Работа над ошибками</h3><span class="round sm" style="background:var(--card)">${ICON.plus}</span><span class="dots" style="font-size:46px">${errs}</span><span class="tiny muted">${errs ? "Реши заново всё, что не вышло" : "Сюда попадут неверные ответы"}</span></a>
      <a href="#/mock2" class="mesh mesh-pink side-card" style="border-radius:var(--r-lg);padding:18px"><h3>Пробная контрольная</h3><span class="round sm" style="color:var(--ink)">${ICON.plus}</span><div class="target"></div><span class="tiny" style="text-align:center;opacity:.95">${last ? `Прошлый результат ${last.score} из ${last.total}` : `${KN} заданий на ${KR.meta.minutes} минут`}</span></a>
    </section>
    <section class="track" aria-label="Дорожка уроков">
      <a class="track-pill" href="#/${nx.link}" style="left:${Math.max(16, Math.min(84, pillPos))}%"><span class="ring" style="width:18px;height:18px"></span><span>${esc(nx.title.length > 42 ? nx.title.slice(0, 40) + "…" : nx.title)}<small>Следующий шаг</small></span></a>
      <div class="track-row">${trackCols || '<span class="small muted">Уроки появятся здесь</span>'}</div>
      <div class="track-labels">${labels}</div>
    </section>
    <section class="main-grid">
      <div class="mesh mesh-green bigcard"><div class="ttl">Готовность к контрольной</div><div class="bignum dots">${ready}</div><div class="sub">${ready >= 80 ? "Можно идти писать" : ready >= 50 ? "Хороший темп" : ready > 0 ? "Подготовка идёт" : "Реши первое задание"}</div><div class="bars" aria-label="Готовность по ${KN} заданиям">${bars}</div></div>
      <div class="mesh mesh-orange bigcard"><div class="ttl">Дата контрольной</div><div class="bignum dots">${left == null ? "–" : Math.max(0, left)}</div><div class="sub">${left == null ? "Укажи дату контрольной" : plural(Math.max(0, left), "день остался", "дня осталось", "дней осталось")}</div><input type="date" class="date-input" data-inp="examDate" aria-label="Дата контрольной" min="${dateMin()}" max="${dateMax()}" value="${esc(S.examDate)}"><div class="ruler" aria-hidden="true">${ruler}</div></div>
      <div class="pending"><h3>Что делать дальше</h3><a class="round sm" href="#/course" style="position:absolute;right:16px;top:16px" aria-label="Весь курс">${ICON.next}</a>
        <div style="display:grid;grid-template-columns:1fr auto;gap:14px;margin-top:14px;flex:1"><div style="display:flex;flex-direction:column"><span class="h-sm">${esc(nx.title)}</span><span class="small muted" style="margin-top:4px">${nx.n ? `задание ${nx.n} из ${KN}` : "финиш курса"}</span><div class="slider" aria-hidden="true"><b style="width:${ready}%"></b><i style="left:${Math.max(2, ready)}%"></i></div><span class="tiny muted">Шаг ${Math.min(done + 1, KN)} из ${KN}</span></div><div style="background:rgba(var(--wh),.72);border-radius:26px;width:88px;display:grid;place-items:center"><div class="blob" style="--c:${nextL && nextL.mod ? COLORS[nextL.mod.id] : "#F4802B"}"></div></div></div><a class="pill ink" href="#/${nx.link}" style="margin-top:16px">Продолжить</a>
      </div>
    </section>
    <div class="sechead"><div><h2 class="h-lg">Карта контрольной</h2><p class="muted small" style="margin-top:4px">${KN} заданий с разбором. Зелёным отмечены пройденные, розовым те, где была ошибка.</p></div><a class="pill" href="#/leak">Все задания</a></div>
    <div class="exam-map kr25">${tiles}</div>
    <div class="sechead"><div><h2 class="h-lg">Подготовка</h2><p class="muted small" style="margin-top:4px">Четыре раздела по порядку: от курса к пробнику.</p></div><a class="pill" href="#/course">Открыть курс</a></div>
    <div class="tr-grid">
      ${toolCard("course", "Курс подготовки", `${KN} шагов по порядку тем: теория, слитое задание с разбором и тренажёр, пока не решишь ${SIM_GOAL} похожих подряд.`, "#3FB568", `${done} из ${KN} шагов`)}
      ${toolCard("leak", "Слитые задания", "Все задания контрольной во всех трёх вариантах, с верными ответами и решением.", "#F0558C", `${leak} из ${leakAll}`)}
      ${toolCard("sim", "Тренажёр", "К каждому номеру поток похожих заданий: тесты из банка аналогов и расчёты с новыми числами.", "#8EBB2C", "Новые числа")}
      ${toolCard("mock2", "Пробная контрольная", `${KN} заданий на время, без подсказок. Проверка и разбор после сдачи.`, "#F4802B", "Как настоящая")}
    </div>
    <div class="sechead"><div><h2 class="h-lg">Теория</h2><p class="muted small" style="margin-top:4px">Теория, примеры и мини-задания после каждой порции.</p></div><a class="pill" href="#/theory">Все модули</a></div>
    <div class="mod-grid">${FM.map(modCard).join("")}</div>
    <div class="sechead"><h2 class="h-lg">Инструменты</h2></div>
    <div class="tr-grid" style="margin-bottom:18px">
      ${toolCard("schemes", "Схемы", `${SCHEMES.length} схем, чтобы проще запомнить связи и правила.`, "#B23FA3", "")}
      ${toolCard("cards", "Карточки", "Термины и правила на повторение: что не помнишь, вернётся снова.", "#6FA7B8", "")}
      ${toolCard("cheat", "Шпаргалки", "Главное по каждой теме коротко, чтобы пробежать перед работой.", "#6E9BE8", "")}
      ${toolCard("mistakes", "Работа над ошибками", "Все задания, где был неверный ответ: реши их заново.", "#F0558C", errs ? `${errs} к разбору` : "")}
    </div>
    <div class="white"><h2 class="h-md" style="margin-bottom:10px">Что известно о контрольной</h2><ul class="kr-facts">${KR.meta.facts.map((f) => `<li>${md(f)}</li>`).join("")}</ul></div>`;
  }

  /* ---------- Курс ---------- */
  function stepCard(n) {
    const t = krT(n), ls = lessonsOf(n), lsDone = ls.filter((l) => lessonState(l) === "done").length, best = simBest(n), dn = stepDone(n);
    const leakSt = krT(n).v.map((_, vi) => `<span class="tag ${leakOk(n, vi) ? "ok" : isTried(krQ(n, vi)) ? "bad" : ""}">${krVars(n) > 1 ? krT(n).v[vi].short || `В${vi + 1}` : "слитое"} ${leakOk(n, vi) ? "✓" : isTried(krQ(n, vi)) ? "✗" : "—"}</span>`).join("");
    return `<div class="kr-step ${dn ? "done" : ""}"><div class="kr-step-n">${dn ? ICON.check : n}</div><div class="kr-step-body"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3>Задание ${n}. ${esc(t.topic)}</h3>${kindTag(t)}</div>
      <ol class="kr-path">
        <li class="${lsDone === ls.length ? "ok" : ""}"><b>Теория</b> <span class="small muted">${lsDone} из ${ls.length}</span><div class="kr-ls">${ls.map((l) => `<a href="#/l/${l.id}" class="${lessonState(l)}">${esc(l.title)}</a>`).join("")}</div></li>
        <li class="${leakDone(n) ? "ok" : ""}"><b>Слитое задание</b><div class="chips">${leakSt}</div><div><a class="pill sm" href="#/kr/${n}">Решить и прочитать разбор</a></div></li>
        <li class="${best >= SIM_GOAL ? "ok" : ""}"><b>Тренажёр</b> <span class="small muted">лучшая серия ${best} из ${SIM_GOAL} подряд</span><div><a class="pill sm" href="#/sim/${n}">Похожие задания</a></div></li>
      </ol></div></div>`;
  }
  function viewCourse() {
    const done = KT.filter((t) => stepDone(t.n)).length;
    const fin = [["Вариант 1 как на контрольной", krBest("leak", 0), KN, "leak"], ["Вариант 2 как на контрольной", krBest("leak", 1), KN, "leak"], ["Вариант 3 как на контрольной", krBest("leak", 2), KN, "leak"], ["Пробник с новыми числами", krBest("gen"), 24, "mock2"]];
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["", "Курс"]])}${krChips("course")}<div class="pagehead"><div><h1 class="h-xl">Курс подготовки</h1><p class="muted" style="margin-top:10px;max-width:64ch">Темы идут от основ к сквозной задаче. Шаг засчитан, когда слитое задание решено во всех вариантах и в тренажёре ${SIM_GOAL} похожих задания подряд решены верно. Теорию проходи перед заданием: в уроках есть мини-проверки.</p></div><div style="text-align:right"><span class="dots" style="font-size:52px">${done}<small style="font-size:20px"> / ${KN}</small></span><div class="tiny muted">шагов пройдено</div></div></div>
    ${KR.blocks.map((b, bi) => `<div class="sechead"><h2 class="h-md">${bi + 1}. ${esc(b.t)}</h2><span class="small muted">${b.ns.filter(stepDone).length} из ${b.ns.length}</span></div><div class="kr-steps">${b.ns.map(stepCard).join("")}</div>`).join("")}
    <div class="sechead"><h2 class="h-md">Финиш: проверка на время</h2></div>
    <div class="tr-grid">${fin.map(([t, best, goal, link]) => `<a class="tr" href="#/${link}"><span class="tag ${best >= goal ? "lime" : ""}" style="align-self:flex-start">${best >= goal ? "пройдено" : `цель ${goal} из ${KN}`}</span><h3>${t}</h3><p>${best >= 0 ? `Лучший результат: ${best} из ${KN}.` : "Ещё не решался."}</p></a>`).join("")}</div>`;
  }

  /* ---------- Слитые задания: обзор ---------- */
  function viewLeak() {
    const groups = [["Тесты", 1, 9], ["Расчёты с выбором ответа", 10, 18], ["Расчёты с открытым ответом", 19, 25]];
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["", "Слитые задания"]])}${krChips("leak")}<div class="pagehead"><div><h1 class="h-xl">Слитые задания</h1><p class="muted" style="margin-top:10px;max-width:64ch">${esc(KR.meta.title)}: все 25 заданий в трёх вариантах (третий — лист от 15.12.2026). Условия перепечатаны, ответы посчитаны заново, к каждому есть решение в том виде, как его писать на контрольной.</p></div></div>
    <div class="mock-modes three" style="margin-bottom:18px">${Array.from({ length: LEAK_VARS }, (_, v) => v).map((v) => { const b = krBest("leak", v); return `<div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Вариант ${v + 1} целиком</h2><p class="muted small">Все 25 заданий ${["первого", "второго", "третьего"][v]} варианта на время, как на контрольной. Ответы и разбор после сдачи.${b >= 0 ? ` Лучший результат: ${b} из ${KN}.` : ""}</p><label class="small muted">Время <select class="sel-time" id="krm-min-l${v}">${[60, 80, 90, 120].map((m) => `<option value="${m}"${m === 80 ? " selected" : ""}>${m} минут</option>`).join("")}</select></label><button class="pill ink" data-act="krm-start" data-kind="leak" data-v="${v}" style="margin-top:auto">Начать</button></div>`; }).join("")}</div>
    ${groups.map(([g, a, b]) => `<div class="sechead"><h2 class="h-md">${g}</h2><span class="small muted">задания ${a}–${b}</span></div><div class="lesson-list">${KT.slice(a - 1, b).map((t) => `<a class="lrow" href="#/kr/${t.n}"><span class="st ${leakDone(t.n) ? "done" : leakTried(t.n) ? "part" : ""}">${leakDone(t.n) ? ICON.check : t.n}</span><div><h4>${t.n}. ${esc(t.topic)}</h4><p>${esc(String((t.v[0].cond.find((x) => x.t === "p") || { text: "" }).text).replace(/\*\*/g, "").slice(0, 120))}…</p></div><div class="meta">${t.v.length > 1 ? `<span class="tag">${t.v.map((_, i) => vShort(t, i)).join(" · ")}</span>` : ""}</div></a>`).join("")}</div>`).join("")}
    <div class="sechead"><h2 class="h-md">Спорные места: уточни у преподавателя</h2></div><div class="white"><ul class="kr-facts">${KR.meta.disputed.map((f) => `<li>${md(f)}</li>`).join("")}</ul><p class="small muted" style="margin-top:8px">В этих заданиях проверка принимает оба ответа, но основной вариант указан в разборе.</p></div>`;
  }

  /* ---------- Страница задания ---------- */
  function krTaskBody(n, vi, opt = {}) {
    const t = krT(n), v = t.v[vi], qid = krQ(n, vi), st = S.quiz[qid], shown = st != null;
    const photoNote = "";
    const body = `<div class="paper"><div class="blocks">${renderBlocks(v.cond)}</div></div>
      <div class="check">${quizHTML(qid, v.quiz)}${v.open ? `<div style="margin-top:14px">${quizHTML(krOpenQ(n, vi), v.open)}</div>` : ""}</div>
      <div class="exam-inline-sol"${shown ? "" : " hidden"}><h2 class="h-md" style="margin:22px 0 12px">Решение</h2><div class="blocks">${renderBlocks(krSol(t, v.sol))}</div><div style="margin-top:12px">${photoNote}</div></div>
      <div class="qz-actions">${shown ? "" : `<button class="pill ghost" data-act="inline-sol">Показать решение</button>`}${opt.inline ? `<a class="pill ghost" href="#/kr/${n}/${vi + 1}">Открыть задание ${n} контрольной</a>` : `<a class="pill" href="#/sim/${n}">Похожее задание</a>`}</div>`;
    const c = krCase(t, v);
    return `<section class="exam-inline" id="kr-${n}-${vi}">${c ? `${cwsOpen(renderBlocks(c.cond), c.title, true)}<div>${body}</div>${CWS_CLOSE}` : body}</section>`;
  }
  function viewKRTask(a, b) {
    const n = Math.min(KN, Math.max(1, parseInt(a, 10) || 1)), t = krT(n), vi = Math.min(t.v.length - 1, Math.max(0, (parseInt(b, 10) || 1) - 1));
    const ls = lessonsOf(n);
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["course", "Курс"], ["", `Задание ${n}`]])}
    <div class="pagehead" style="margin-top:6px"><div><div class="chips" style="margin-bottom:8px">${kindTag(t)}<span class="tag">${t.v.length > 1 ? "в вариантах разное" : "одинаковое во всех вариантах"}</span></div><h1 class="h-lg" style="font-size:clamp(30px,4vw,46px)">Задание ${n}. ${esc(t.topic)}</h1><p class="muted" style="margin-top:8px;max-width:62ch">Реши задание. После ответа ниже откроется разбор: как рассуждать и почему остальные варианты неверны.</p></div></div>
    ${t.v.length > 1 ? `<div class="chips" style="margin-bottom:14px">${t.v.map((_, i) => `<a class="chip ${i === vi ? "on" : ""}" href="#/kr/${n}/${i + 1}">${vName(t, i)} ${leakOk(n, i) ? "✓" : ""}</a>`).join("")}</div>` : ""}
    <div style="max-width:${krCase(t, t.v[vi]) ? "none" : "900px"}">${krTaskBody(n, vi)}</div>
    <div class="white" style="margin-top:22px;max-width:900px"><h2 class="h-sm" style="margin-bottom:10px">Теория к этому заданию</h2><div class="lesson-list">${ls.map((l, i) => lessonRow(l, i)).join("")}</div></div>
    <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap"><a class="pill ink" href="#/sim/${n}">Дальше: похожие задания</a><a class="pill" href="#/course">Вернуться в курс</a>${n > 1 ? `<a class="pill ghost" href="#/kr/${n - 1}">Задание ${n - 1}</a>` : ""}${n < KN ? `<a class="pill ghost" href="#/kr/${n + 1}">Задание ${n + 1}</a>` : ""}</div>`;
  }
  function krInline(n) {
    const t = krT(n);
    return `<div class="exam-inline-head" style="margin-top:6px"><span class="ring"></span><h3>Задание ${n} с контрольной</h3><span class="tag">${esc(t.topic)}</span></div>${t.v.map((_, vi) => `${t.v.length > 1 ? `<p class="small muted" style="margin:10px 4px 6px">${vName(t, vi)}</p>` : ""}${krTaskBody(n, vi, { inline: true })}`).join("")}`;
  }

  /* ---------- Тренажёр ---------- */
  const krSeeds = {}, krIdx = {}, krQueue = {}, krLast = {}, krShown = {};
  const krSig = (g) => JSON.stringify(g.caseCond || g.cond);
  /* Тесты 1–9: вопросы банка идут по кругу без повторов, пока банк не кончится; после перемешивания первый не совпадает с последним показанным. */
  function krNextIdx(n) {
    const size = KG.poolSize(n);
    if (!isFinite(size)) return null;
    let q = krQueue[n];
    if (!q || !q.length) {
      q = Array.from({ length: size }, (_, i) => i);
      for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
      if (q.length > 1 && q[0] === krLast[n]) q.push(q.shift());
      krQueue[n] = q;
    }
    const i = q.shift(); krLast[n] = i; return i;
  }
  function viewSim() {
    const groups = [["Тесты: банк похожих вопросов", 1, 9], ["Расчёты с выбором: новые числа", 10, 18], ["Расчёты с открытым ответом: новые числа", 19, 25]];
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["", "Тренажёр"]])}${krChips("sim")}<div class="pagehead"><div><h1 class="h-xl">Тренажёр</h1><p class="muted" style="margin-top:10px;max-width:62ch">Задания, построенные как слитые: та же формулировка и логика, другие числа и ловушки. В тестах — банк аналогов на ту же тему. Шаг курса засчитывается после ${SIM_GOAL} верных ответов подряд.</p></div></div>
    ${groups.map(([g, a, b]) => `<div class="sechead"><h2 class="h-md">${g}</h2></div><div class="tr-grid">${KT.slice(a - 1, b).map((t) => { const s = krSt()[t.n] || {}; return `<a class="tr" href="#/sim/${t.n}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tag ${simBest(t.n) >= SIM_GOAL ? "lime" : ""}">Задание ${t.n}</span>${s.total ? `<span class="small muted">${s.ok} из ${s.total}</span>` : ""}</div><h3>${esc(t.topic)}</h3><p>${t.n <= 9 ? `${KG.poolSize(t.n)} вопросов в банке` : "Новые числа при каждом запуске"} · серия ${s.streak || 0}, лучшая ${s.best || 0}</p></a>`; }).join("")}</div>`).join("")}`;
  }
  function viewSimTask(a) {
    const n = Math.min(KN, Math.max(1, parseInt(a, 10) || 1)), t = krT(n), seed = krSeeds[n] || (krSeeds[n] = Math.floor(Math.random() * 1e9) + 1);
    if (!(n in krIdx)) krIdx[n] = krNextIdx(n);
    const g = KG.make(n, seed, krIdx[n]), qid = `krs.${n}.${seed}`, s = krSt()[n] || {};
    krShown[n] = krSig(g);
    EPH[qid] = Object.assign(g.quiz, { krN: n });
    if (g.open) EPH[`${qid}.open`] = g.open;
    const body = `<div class="paper"><div class="blocks">${renderBlocks(g.cond)}</div></div><div class="check">${quizHTML(qid, g.quiz, {})}${g.open ? `<div style="margin-top:14px">${quizHTML(`${qid}.open`, g.open, {})}</div>` : ""}</div>
      <div class="gen-actions"><button class="pill ink" data-act="kr-next" data-n="${n}">Новое задание</button><button class="pill ghost" data-act="gen-sol">Показать решение</button><a class="pill ghost" href="#/kr/${n}">Задание ${n} с контрольной</a><a class="pill ghost" href="#/course">Вернуться в курс</a></div>
      <section id="gen-sol" hidden style="margin-top:10px"><h2 class="h-md" style="margin-bottom:14px">Решение</h2><div class="blocks">${renderBlocks(g.sol)}</div></section>`;
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["course", "Курс"], ["", `Похожие на задание ${n}`]])}
    <div class="pagehead" style="margin-top:6px"><div><span class="tag lime">Похожее на задание ${n}</span><h1 class="h-lg" style="font-size:clamp(28px,3.6vw,42px);margin-top:8px">${esc(t.topic)}</h1></div><div style="text-align:right;flex:none"><span class="dots" style="font-size:36px" id="tr-stat">${s.streak || 0}</span><div class="tiny muted" id="tr-sub">подряд верно · лучшая ${s.best || 0}, цель ${SIM_GOAL}</div></div></div>
    <div style="${g.caseCond ? "" : "max-width:900px"}">${g.caseCond ? `${cwsOpen(renderBlocks(g.caseCond), "Исходные данные к заданиям 24 и 25", true)}<div>${body}</div>${CWS_CLOSE}` : body}</div>`;
  }
  function krRecord(qid, ok) {
    const it = EPH[qid], n = it.krN, s = (krSt()[n] = krSt()[n] || { ok: 0, total: 0, streak: 0, best: 0 });
    if (!it.counted) { it.counted = true; s.total++; if (ok) { s.ok++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; save(); }
    const a = $("#tr-stat"), b = $("#tr-sub"); if (a) a.textContent = s.streak; if (b) b.textContent = `подряд верно · лучшая ${s.best}, цель ${SIM_GOAL}`;
    const gs = $("#gen-sol"); if (gs) gs.hidden = false;
    if (ok && s.best === SIM_GOAL && s.streak === SIM_GOAL) toast(`Тренажёр к заданию ${n} пройден`);
  }

  /* ---------- Пробник и слитые варианты на время ---------- */
  let krmTimer = null;
  function krmTasks(a) {
    return KT.map((t) => {
      if (a.kind === "leak") { const vi = runVi(t, a.v), v = t.v[vi], c = krCase(t, v); return { n: t.n, topic: t.topic, cond: v.cond, caseCond: c ? c.cond : null, quiz: v.quiz, open: v.open || null, sol: krSol(t, v.sol) }; }
      const g = KG.make(t.n, t.n >= 24 ? a.seed : a.seed + t.n * 101);
      return { n: t.n, topic: t.topic, cond: g.cond, caseCond: g.caseCond || null, quiz: g.quiz, open: g.open || null, sol: g.sol };
    });
  }
  function krmQuiz(t, ans) {
    const q = t.quiz, a = ans[t.n];
    let inner = "";
    if (q.type === "choice") inner = `<div class="opts">${q.options.map((o, i) => `<button class="opt${a === i ? " sel" : ""}" data-act="krm-opt" data-n="${t.n}" data-i="${i}"><i></i><span>${letOpt(o, i)}</span></button>`).join("")}</div>`;
    else inner = `<div class="fields">${q.fields.map((f, i) => `<label class="field"><span>${md(f.label)}</span><input class="num" inputmode="text" autocomplete="off" data-krm="${t.n}" data-f="${i}" value="${esc(((a || {})[i]) ?? "")}"></label>`).join("")}</div>`;
    if (t.open) inner += `<label class="field" style="display:block;margin-top:12px"><span>${md(t.open.q)}</span><textarea class="open-in" rows="4" data-krm-open="${t.n}" placeholder="Пояснение своими словами">${esc(ans[`${t.n}o`] || "")}</textarea></label>`;
    return inner;
  }
  function viewKRMock() {
    const M = krM(), a = M.active;
    if (a) return krmRun(a);
    const hist = M.history.filter((r) => r.kind === "gen");
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["", "Пробник"]])}${krChips("mock2")}
    <section class="mesh mesh-pink" style="padding:34px;margin-bottom:18px;border-radius:var(--r-lg)"><h1 class="h-xl">Пробная контрольная</h1><p style="margin-top:10px;max-width:60ch;font-size:18px">25 заданий в формате настоящей работы: тесты 1–9 из банка аналогов, расчёты 10–25 с новыми числами. Таймер, без подсказок; проверка и разбор только после сдачи. Каждый запуск — новый вариант.</p></section>
    <div class="mock-modes"><div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Новый вариант</h2><p class="muted small">Числа и вопросы меняются при каждом запуске, поэтому видно, понимаешь ли ты метод, а не помнишь ответы.</p><label class="small muted">Время <select class="sel-time" id="krm-min-g">${[60, 80, 90, 120].map((m) => `<option value="${m}"${m === 80 ? " selected" : ""}>${m} минут</option>`).join("")}</select></label><button class="pill ink" data-act="krm-start" data-kind="gen" style="margin-top:auto">Начать</button></div>
    <div class="white" style="display:flex;flex-direction:column;gap:12px"><h2 class="h-md">Слитые варианты</h2><p class="muted small">Те же условия и числа, что на контрольной, вариант 1, 2 или 3.</p><a class="pill" href="#/leak" style="margin-top:auto">Перейти</a></div></div>
    ${M.history.length ? `<div class="sechead"><h2 class="h-md">История</h2></div><div class="white">${[...M.history].reverse().map((r) => `<div class="history-row"><span>${new Date(r.ts).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}, ${r.kind === "leak" ? `слитый вариант ${r.v + 1}` : "новый вариант"}</span><b style="font-weight:550">${r.score} из ${r.total}</b></div>`).join("")}</div>` : ""}
    ${hist.length ? "" : `<p class="small muted" style="margin-top:14px">Совет: сначала пройди курс хотя бы до середины, иначе пробник покажет только то, что тем ещё не было.</p>`}`;
  }
  function krmRun(a) {
    const list = krmTasks(a), ans = a.answers, c = list.find((t) => t.caseCond);
    const sec = (t) => `<section style="margin-bottom:16px" id="krm-${t.n}"><div class="white" style="border-radius:24px"><h3 class="h-sm" style="margin-bottom:10px">Задание ${t.n}</h3><div class="blocks" style="margin-bottom:12px">${renderBlocks(t.cond)}</div>${krmQuiz(t, ans)}</div></section>`;
    return `<div class="sticky-mock"><span class="h-sm">${a.kind === "leak" ? `Вариант ${a.v + 1}` : "Пробная контрольная"}</span><span class="dots" id="krm-time" style="font-size:26px">--:--</span><button class="pill ink" data-act="krm-submit">Сдать работу</button></div>
      ${list.filter((t) => !t.caseCond).map(sec).join("")}
      ${c ? `${cwsOpen(renderBlocks(c.caseCond), "Исходные данные для заданий 24 и 25", true)}<div>${list.filter((t) => t.caseCond).map(sec).join("")}</div>${CWS_CLOSE}` : ""}
      <div style="display:flex;justify-content:center;gap:10px;margin:26px 0"><button class="pill ink" data-act="krm-submit">Сдать работу</button><button class="pill ghost" data-act="krm-cancel">Прервать без оценки</button></div>`;
  }
  function krmClock() {
    clearInterval(krmTimer); const a = krM().active; if (!a) return;
    const tick = () => { const el = $("#krm-time"); if (!el || !krM().active) { clearInterval(krmTimer); return; } const left = a.start + a.minutes * 60000 - Date.now(); if (left <= 0) { clearInterval(krmTimer); krmSubmit(true); return; } const s = Math.floor(left / 1000); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    tick(); krmTimer = setInterval(tick, 1000);
  }
  function krmEval(t, ans) {
    const q = t.quiz, a = ans[t.n];
    let ok = false;
    if (q.type === "choice") ok = a === q.answer;
    else ok = q.fields.every((f, i) => { const v = parseNum(a && a[i]); return !isNaN(v) && Math.abs(v - f.answer) <= (f.tol || 0) + 1e-9; }) || !!(q.alt && q.alt.values.every((x, i) => Math.abs(parseNum(a && a[i]) - x) <= 0.005 + 1e-9));
    let openOk = null;
    if (t.open) { const txt = String(ans[`${t.n}o`] || "").trim(); openOk = txt.length > 10 && window.GRADE.grade(txt, t.open.kw, t.open.need).ok; }
    return { n: t.n, ok: ok && openOk !== false, num: ok, openOk };
  }
  function krmSubmit(auto) {
    const M = krM(), a = M.active; if (!a) return; clearInterval(krmTimer);
    const list = krmTasks(a), res = list.map((t) => krmEval(t, a.answers)), score = res.filter((r) => r.ok).length;
    const rec = { ts: Date.now(), kind: a.kind, v: a.v, seed: a.seed, score, total: list.length, res, answers: a.answers, used: Math.round((Date.now() - a.start) / 60000), minutes: a.minutes };
    M.history.push(rec); M.active = null; M.last = rec;
    if (a.kind === "leak") res.forEach((r) => { const t = krT(r.n), vi = runVi(t, a.v), q = krQ(r.n, vi), p = S.quiz[q]; if (r.num || !p || !p.ok) S.quiz[q] = { ok: r.num, first: p ? p.first : r.num, tries: (p ? p.tries : 0) + 1, t: Date.now() }; });
    bump(); save(); location.hash = "#/mock2/result";
    if (auto) toast("Время вышло, работа сдана");
  }
  function viewKRMockResult() {
    const M = krM(), r = M.last || M.history[M.history.length - 1]; if (!r) return viewKRMock();
    const list = krmTasks(r), pct = Math.round((r.score / r.total) * 100), by = {}; r.res.forEach((x) => (by[x.n] = x));
    const ansText = (t) => { const a = r.answers[t.n]; if (t.quiz.type === "choice") return a != null ? md(t.quiz.options[a]) : "нет ответа"; return t.quiz.fields.map((f, i) => (a && a[i] ? esc(a[i]) : "—")).join("; "); };
    const right = (t) => (t.quiz.type === "choice" ? md(t.quiz.options[t.quiz.answer]) : t.quiz.fields.map((f) => fmtA(f.answer)).join("; "));
    return `${crumbs([["", "Главная"], ["k", "Контрольная"], ["mock2", "Пробник"], ["", "Результат"]])}
    <section class="mesh ${pct >= 90 ? "mesh-green" : pct >= 60 ? "mesh-orange" : "mesh-pink"}" style="padding:34px;margin-bottom:18px;text-align:center;border-radius:var(--r-lg)"><div style="font-size:17px">${r.kind === "leak" ? `Слитый вариант ${r.v + 1}` : "Пробная контрольная"}</div><div class="dots" style="font-size:96px;margin:14px 0 6px">${r.score}</div><div style="font-size:18px">из ${r.total} заданий верно (${pct} %)</div><div class="small" style="margin-top:8px;opacity:.9">Потрачено ${r.used} из ${r.minutes} мин. Баллы за задания преподаватель не сообщил, поэтому считаем долю верных: для «10» нужно 25 из 25.</div></section>
    <div class="result-grid" style="margin-bottom:22px">${list.map((t) => `<a class="tile ${by[t.n].ok ? "ok" : "bad"}" href="#/mock2/result" data-scroll="krr-${t.n}">${t.n}</a>`).join("")}</div>
    ${list.filter((t) => !by[t.n].ok).map((t) => `<details class="case-step" id="krr-${t.n}"><summary><span>Задание ${t.n}. ${esc(t.topic)}</span></summary><div class="blocks">${t.caseCond ? `<details><summary class="small">Исходные данные</summary>${renderBlocks(t.caseCond)}</details>` : ""}${renderBlocks(t.cond)}<p><b>Твой ответ:</b> ${ansText(t)}</p><p><b>Верно:</b> ${right(t)}</p>${t.open ? `<p><b>Пояснение:</b> ${by[t.n].openOk ? "засчитано" : "не засчитано — назови причины расхождения начисления и денег"}</p><div class="b-note tip"><b>Образец пояснения</b><span>${md(t.open.model)}</span></div>` : ""}${renderBlocks(t.sol)}<div><a class="pill sm" href="#/sim/${t.n}">Потренировать задание ${t.n}</a></div></div></details>`).join("")}
    <div style="display:flex;gap:8px;margin-top:20px;flex-wrap:wrap"><a class="pill ink" href="#/mock2">Ещё пробник</a><a class="pill" href="#/course">К курсу</a><a class="pill" href="#/mistakes">Работа над ошибками</a></div>`;
  }
  function krAct(act, ac) {
    if (act === "kr-next") {
      const n = parseInt(ac.dataset.n, 10); let seed, tries = 0;
      krIdx[n] = krNextIdx(n);
      /* Расчёты 10–25: если новые числа совпали с только что показанными, берём другие. */
      do { seed = Math.floor(Math.random() * 1e9) + 1; tries++; } while (krIdx[n] == null && tries < 12 && krSig(KG.make(n, seed)) === krShown[n]);
      krSeeds[n] = seed; route(); return true;
    }
    if (act === "krm-start") { const kind = ac.dataset.kind, v = +(ac.dataset.v || 0), sel = $(kind === "leak" ? `#krm-min-l${v}` : "#krm-min-g"); krM().active = { kind, v, start: Date.now(), minutes: sel ? +sel.value : 80, seed: Math.floor(Math.random() * 1e9) + 1, answers: {} }; save(); location.hash = "#/mock2"; route(); return true; }
    if (act === "krm-opt") { const a = krM().active; if (!a) return true; a.answers[+ac.dataset.n] = +ac.dataset.i; save(); $$(`[data-act="krm-opt"][data-n="${ac.dataset.n}"]`).forEach((b) => b.classList.toggle("sel", b === ac)); return true; }
    if (act === "krm-submit") { krmSubmit(false); return true; }
    if (act === "krm-cancel") { krM().active = null; save(); route(); return true; }
    if (act === "settings") { openSettings(); return true; }
    return false;
  }
  document.addEventListener("input", (e) => {
    const el = e.target, a = krM().active; if (!a) return;
    if (el.dataset && el.dataset.krm) { const n = +el.dataset.krm; a.answers[n] = a.answers[n] || {}; a.answers[n][+el.dataset.f] = el.value; save(); }
    else if (el.dataset && el.dataset.krmOpen) { a.answers[`${el.dataset.krmOpen}o`] = el.value; save(); }
  });
