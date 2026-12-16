/* Тёмная тема. Хранится в общем ключе страницы «Учёба» (ucheba-hub-v1), поэтому одна кнопка на всех платформах. */
(() => {
  const KEY = "ucheba-hub-v1";
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const read = () => {
    try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  };
  const cur = () => (root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  const apply = (t) => {
    root.setAttribute("data-theme", t);
    if (meta) meta.setAttribute("content", t === "dark" ? "#0D0E11" : "#E2E2E1");
    const l = t === "dark" ? "Светлая тема" : "Тёмная тема";
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => { b.setAttribute("aria-label", l); b.title = l; });
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-theme-toggle]")) return;
    const t = cur() === "dark" ? "light" : "dark";
    const o = read(); o.theme = t;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (err) {}
    apply(t);
  });
  // Переключили на странице «Учёба» в другой вкладке: подхватываем сразу.
  window.addEventListener("storage", (e) => { if (e.key === KEY) apply(read().theme === "dark" ? "dark" : "light"); });
  // Печать всегда светлая.
  let before = null;
  window.addEventListener("beforeprint", () => { before = cur(); root.setAttribute("data-theme", "light"); });
  window.addEventListener("afterprint", () => { if (before) root.setAttribute("data-theme", before); before = null; });
})();
