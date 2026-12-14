/* Калькулятор: кнопка в шапке и под каждым заданием с числовыми полями.
   Панель висит поверх страницы и не закрывается при переходах; результат вставляется в поле ответа,
   в котором последним стоял курсор (или в первое пустое поле задания, под которым нажата кнопка). */
(function () {
  const ICON = '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>';
  const POS_KEY = "finuchet-calc-pos";
  const INPUT_SEL = "input.num:not([type=date]):not(#acc-in), .rp-host input[data-cell], input[data-winp]";
  const OPS = "+−×÷";
  const C = { expr: "", done: false, hist: [], target: null, scope: "", sel: "" };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Счёт без eval: + − × ÷, скобки, проценты как на кнопочном калькуляторе ---------- */
  function evaluate(src) {
    const s = src.replace(/[\s  ]/g, "").replace(/[×*]/g, "*").replace(/[÷:/]/g, "/").replace(/[−–—]/g, "-").replace(/,/g, ".");
    let i = 0;
    const fail = () => { throw new Error("syntax"); };
    function primary() {
      if (s[i] === "(") { i++; const v = expr(); if (s[i] !== ")") fail(); i++; return v; }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) fail(); i += m[0].length; return +m[0];
    }
    function unary() {
      if (s[i] === "-") { i++; const r = unary(); return { v: -r.v, pct: r.pct }; }
      if (s[i] === "+") { i++; return unary(); }
      const v = primary(); if (s[i] === "%") { i++; return { v: v / 100, pct: true }; } return { v, pct: false };
    }
    function term() {
      let r = unary(), pct = r.pct, v = r.v;
      while (s[i] === "*" || s[i] === "/") { const op = s[i++], b = unary().v; if (op === "/" && b === 0) throw new Error("zero"); v = op === "*" ? v * b : v / b; pct = false; }
      return { v, pct };
    }
    function expr() {
      let v = term().v;
      while (s[i] === "+" || s[i] === "-") { const op = s[i++], r = term(), b = r.pct ? v * r.v : r.v; v = op === "+" ? v + b : v - b; }
      return v;
    }
    if (!s) fail();
    const v = expr(); if (i !== s.length) fail();
    if (!isFinite(v)) throw new Error("zero");
    return +v.toPrecision(12);
  }
  /* Для подсказки «= …» по ходу ввода: отбрасываем хвостовой знак и закрываем скобки */
  function preview(e) {
    let t = e.replace(/[+−×÷(,]+$/, ""); if (!t) return null;
    const open = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length; if (open > 0) t += ")".repeat(open);
    try { return evaluate(t); } catch (err) { return null; }
  }
  const nf = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 6 });
  const show = (v) => nf.format(v).replace(/ /g, " ").replace("-", "−");
  const plain = (v) => String(+v.toFixed(6)).replace(".", ",").replace("-", "−");
  const pretty = (e) => e.replace(/\d+(,\d*)?/g, (m) => { const [a, b] = m.split(","); return a.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (b !== undefined ? "," + b : ""); }).replace(/([+×÷])/g, " $1 ").replace(/(\d|\)|%)−/g, "$1 − ");

  /* ---------- Ввод ---------- */
  function press(k) {
    let e = C.expr; const last = e.slice(-1), num = /(\d+,?\d*)$/.exec(e);
    if (k === "C") { C.expr = ""; C.done = false; return paint(); }
    if (k === "back") { C.expr = C.done ? "" : e.slice(0, -1); C.done = false; return paint(); }
    if (k === "=") {
      if (!e) return;
      const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
      const full = e.replace(/[+−×÷(]+$/, "") + ")".repeat(Math.max(0, open));
      try { const v = evaluate(full); C.hist.unshift({ e: full, v }); C.hist = C.hist.slice(0, 6); C.expr = plain(v); C.done = true; C.err = ""; }
      catch (err) { C.err = err.message === "zero" ? "Деление на ноль" : "Проверь выражение"; }
      return paint();
    }
    if (/^\d+$/.test(k)) { if (C.done) e = ""; if (k === "000" && !/\d$/.test(e)) k = "0"; if (/(^|[^\d,])0$/.test(e)) { if (k === "0" || k === "000") return; e = e.slice(0, -1); } if (last === ")" || last === "%") e += "×"; C.expr = e + k; }
    else if (k === ",") { if (C.done) e = ""; if (num && num[1].includes(",")) return; if (last === ")" || last === "%") e += "×"; C.expr = e + (/\d$/.test(e) ? "," : "0,"); }
    else if (OPS.includes(k)) {
      if (C.done) C.done = false;
      if (!e) { if (k === "−") C.expr = "−"; return paint(); }
      if (last === "(") { if (k === "−") C.expr = e + k; return paint(); }
      if (OPS.includes(last)) { if (k === "−" && (last === "×" || last === "÷")) C.expr = e + k; else C.expr = e.replace(/[+−×÷]+$/, "") + k; return paint(); }
      if (last === ",") e = e.slice(0, -1);
      C.expr = e + k;
    } else if (k === "%") { if (C.done) C.done = false; if (/[\d)]$/.test(e)) C.expr = e.replace(/,$/, "") + "%"; }
    else if (k === "(") { if (C.done) e = ""; C.expr = e + (/[\d)%]$/.test(e) ? "×(" : "("); C.done = false; }
    else if (k === ")") { const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length; if (open > 0 && /[\d)%]$/.test(e)) C.expr = e + ")"; C.done = false; }
    else if (k === "neg") {
      if (C.done) C.done = false;
      const m = /(^|[+−×÷(])(−?)(\d+,?\d*%?)$/.exec(e);
      if (m) C.expr = e.slice(0, e.length - m[2].length - m[3].length) + (m[2] ? "" : "−") + m[3];
      else if (!e || /[+×÷(]$/.test(e)) C.expr = e + "−";
    }
    C.err = ""; paint();
  }

  /* ---------- Поле, куда вставлять результат ---------- */
  const fieldName = (el) => { const sp = el.closest("label") && el.closest("label").querySelector("span"); const t = (sp ? sp.textContent : el.getAttribute("aria-label") || "Ответ").replace(/\s+/g, " ").trim(); return t.length > 46 ? t.slice(0, 45) + "…" : t; };
  function remember(el) {
    C.target = el;
    const q = el.closest(".qz[data-q]");
    C.scope = q ? `.qz[data-q="${CSS.escape(q.dataset.q)}"] ` : "";
    C.sel = ["krm", "exm", "f", "cell", "winp"].filter((k) => el.dataset[k] != null).map((k) => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join("");
  }
  function target() {
    let el = C.target;
    if (el && !document.contains(el)) el = C.sel ? document.querySelector(`${C.scope}input${C.sel}`) : null;
    if (el && el.disabled) el = null;
    if (el) C.target = el;
    return el;
  }
  function put() {
    const el = target(), v = C.done ? (C.hist[0] || {}).v : preview(C.expr);
    if (!el || v == null) return;
    el.value = plain(v).replace("−", "-");
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    el.classList.remove("calc-flash"); void el.offsetWidth; el.classList.add("calc-flash");
  }

  /* ---------- Панель ---------- */
  const KEYS = [["C", "C", "fn", "Очистить"], ["(", "(", "fn"], [")", ")", "fn"], ["⌫", "back", "fn", "Стереть знак"],
    ["7"], ["8"], ["9"], ["÷", "÷", "op", "Разделить"],
    ["4"], ["5"], ["6"], ["×", "×", "op", "Умножить"],
    ["1"], ["2"], ["3"], ["−", "−", "op", "Минус"],
    ["0"], [",", ",", "", "Запятая"], ["%", "%", "fn", "Процент"], ["+", "+", "op", "Плюс"],
    ["±", "neg", "fn", "Сменить знак"], ["000", "000"], ["=", "=", "eq", "Равно"]];
  const panel = () => $("#calc");
  function paint() {
    const p = panel(); if (!p) return;
    const pv = C.done ? null : preview(C.expr), h = C.hist[0];
    $(".calc-sub", p).textContent = C.err ? "" : C.done && h ? pretty(h.e) + " =" : pv != null && /[+−×÷%(]/.test(C.expr) ? "= " + show(pv) : "";
    const m = $(".calc-main", p);
    m.textContent = C.err || (C.done && h ? show(h.v) : pretty(C.expr) || "0"); m.classList.toggle("err", !!C.err);
    $(".calc-hist", p).innerHTML = C.hist.slice(1).map((x, i) => `<button type="button" data-calc="hist" data-i="${i + 1}" title="Взять этот результат">${esc(pretty(x.e))} = <b>${esc(show(x.v))}</b></button>`).join("");
    const el = target(), ok = !!el && (C.done ? !!h : pv != null);
    const b = $(".calc-put", p); b.disabled = !ok; b.hidden = !el && !!C.choice;
    $(".calc-to", p).textContent = el ? `Вставится в поле: ${fieldName(el)}` : C.choice ? "Сравни результат с вариантами ответа" : "Поставь курсор в поле ответа, чтобы вставить результат";
  }
  function place(p) {
    if (matchMedia("(max-width:760px)").matches) { p.style.left = p.style.top = p.style.right = ""; return; }
    let pos = null; try { pos = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (err) { pos = null; }
    if (!pos) { p.style.left = p.style.top = p.style.right = ""; return; }
    const w = p.offsetWidth, h = p.offsetHeight;
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, pos.x)) + "px"; p.style.top = Math.max(8, Math.min(innerHeight - h - 8, pos.y)) + "px"; p.style.right = "auto";
  }
  function open() {
    let p = panel();
    if (!p) {
      p = document.createElement("div"); p.id = "calc"; p.className = "calc no-print"; p.tabIndex = -1;
      p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Калькулятор");
      p.innerHTML = `<div class="calc-head"><span class="calc-title">${ICON}Калькулятор</span><button type="button" class="calc-x" data-calc="close" aria-label="Закрыть калькулятор">×</button></div><div class="calc-hist"></div><div class="calc-screen"><div class="calc-sub"></div><div class="calc-main" aria-live="polite"></div></div><div class="calc-keys">${KEYS.map(([t, k = t, cl = "", lab]) => `<button type="button" data-calc="key" data-k="${esc(k)}"${cl ? ` class="${cl}"` : ""}${lab ? ` aria-label="${lab}"` : ""}>${esc(t)}</button>`).join("")}</div><button type="button" class="calc-put" data-calc="put">Вставить в ответ</button><p class="calc-to"></p>`;
      document.body.appendChild(p); drag(p);
    }
    document.body.classList.add("calc-on"); place(p); paint();
    if (matchMedia("(pointer:fine)").matches) p.focus({ preventScroll: true });
  }
  function close() { const p = panel(); if (p) p.remove(); document.body.classList.remove("calc-on"); if (C.target && document.contains(C.target)) C.target.focus({ preventScroll: true }); }
  function drag(p) {
    const head = $(".calc-head", p);
    head.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || matchMedia("(max-width:760px)").matches) return;
      const r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      head.setPointerCapture(e.pointerId);
      const mv = (ev) => { p.style.right = "auto"; p.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, ev.clientX - dx)) + "px"; p.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, ev.clientY - dy)) + "px"; };
      const up = () => { head.removeEventListener("pointermove", mv); head.removeEventListener("pointerup", up); try { localStorage.setItem(POS_KEY, JSON.stringify({ x: parseFloat(p.style.left), y: parseFloat(p.style.top) })); } catch (err) { /* без сохранения позиции */ } };
      head.addEventListener("pointermove", mv); head.addEventListener("pointerup", up);
    });
  }

  /* ---------- Кнопка под каждым заданием с числовыми полями ---------- */
  /* Выбор ответа, где варианты — числа (расчёт с выбором): калькулятор тоже нужен */
  const NUM_OPT = /\d[\d\s\u00a0\u202f]{2,}|\d,\d/;
  const numChoice = (box) => box.matches(".opts") && !box.querySelector(".right, [aria-disabled=true]") && [...box.querySelectorAll(".opt")].filter((o) => NUM_OPT.test(o.textContent)).length >= 2;
  function inject() {
    document.querySelectorAll("#app .fields, #app .num-row, #app .opts").forEach((box) => {
      const live = box.matches(".opts") ? numChoice(box) : box.querySelector("input.num:not([disabled]):not([type=date])"), nx = box.nextElementSibling, has = nx && nx.classList.contains("calc-under");
      if (live && !has) box.insertAdjacentHTML("afterend", `<button type="button" class="calc-under no-print" data-calc="task">${ICON}Калькулятор</button>`);
      else if (!live && has) nx.remove();
    });
  }
  let queued = false;
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; inject(); if (panel()) paint(); }); };
  const start = () => { const app = document.getElementById("app"); if (app) new MutationObserver(schedule).observe(app, { childList: true, subtree: true }); schedule(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  /* ---------- События ---------- */
  document.addEventListener("focusin", (e) => { const t = e.target; if (t.matches && t.matches(INPUT_SEL) && !t.closest("#calc") && !t.disabled) { remember(t); C.choice = false; if (panel()) paint(); } });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-calc]"); if (!b) return;
    const a = b.dataset.calc;
    if (a === "toggle") { e.preventDefault(); panel() ? close() : open(); }
    else if (a === "task") {
      const box = b.previousElementSibling, ins = box ? [...box.querySelectorAll("input.num:not([disabled])")] : [];
      const cur = C.target && ins.includes(C.target) ? C.target : ins.find((x) => !x.value.trim()) || ins[0];
      if (cur) { remember(cur); C.choice = false; } else { C.target = null; C.sel = ""; C.choice = true; }
      open();
    } else if (a === "close") close();
    else if (a === "key") press(b.dataset.k);
    else if (a === "put") put();
    else if (a === "hist") { const h = C.hist[+b.dataset.i]; if (h) { C.expr = plain(h.v); C.done = false; C.err = ""; paint(); } }
  });
  /* Клавиатура работает, когда фокус в панели калькулятора */
  const KEYMAP = { "+": "+", "-": "−", "*": "×", x: "×", "х": "×", "/": "÷", ":": "÷", ".": ",", ",": ",", "%": "%", "(": "(", ")": ")", "=": "=", Enter: "=", Backspace: "back", Delete: "C", c: "C", "с": "C" };
  document.addEventListener("keydown", (e) => {
    const p = panel(); if (!p) return;
    if (e.key === "Escape" && p.contains(document.activeElement)) { e.preventDefault(); close(); return; }
    if (!p.contains(document.activeElement) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter" && document.activeElement.matches("button:not([data-k])")) return;
    const k = /^\d$/.test(e.key) ? e.key : KEYMAP[e.key];
    if (!k) return;
    e.preventDefault(); press(k);
    const btn = p.querySelector(`[data-k="${CSS.escape(k)}"]`); if (btn) { btn.classList.add("hit"); setTimeout(() => btn.classList.remove("hit"), 110); }
  });
  addEventListener("resize", () => { const p = panel(); if (p) place(p); });
  window.__calc = { evaluate, press, state: () => C };
})();
