(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const EMAIL = "vanshkumar1819@gmail.com";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Toast ---------- */
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Copied: " + text); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("Copied: " + text); } catch (_) { toast("Copy failed — " + text); }
      ta.remove();
    }
  }

  /* ---------- Preloader (once per session) ---------- */
  const pre = $("#preloader");
  if (pre) {
    let seen = false;
    try { seen = sessionStorage.getItem("vk_pre") === "1"; } catch (e) {}
    if (seen || reduce) pre.remove();
    else {
      const t0 = performance.now();
      const hide = () => {
        pre.classList.add("done"); setTimeout(() => pre.remove(), 800);
        try { sessionStorage.setItem("vk_pre", "1"); } catch (e) {}
      };
      const go = () => setTimeout(hide, Math.max(0, 1100 - (performance.now() - t0)));
      if (document.readyState === "complete") go(); else addEventListener("load", go);
    }
  }

  /* ---------- Custom cursor ---------- */
  if (fine && !reduce) {
    const dot = document.createElement("div"), ring = document.createElement("div");
    dot.className = "cursor-dot"; ring.className = "cursor-ring";
    document.body.append(dot, ring);
    let x = 0, y = 0, rx = 0, ry = 0, shown = false;
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; dot.style.opacity = ring.style.opacity = 1; }
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { shown = false; dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener("pointerover", (e) => {
      ring.classList.toggle("hot", !!(e.target.closest && e.target.closest("a,button,.project-card,input,textarea,select,label")));
    });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      dot.style.transform = `translate(${x}px,${y}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Side section dots ---------- */
  const secs = [["home", "Home"], ["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["research", "Research"], ["contact", "Contact"]];
  const dots = $("#dots");
  if (dots) {
    dots.innerHTML = secs.map(([id, l]) => `<a href="#${id}" aria-label="${l}"><span>${l}</span></a>`).join("");
    const dio = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) $$("a", dots).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(([id]) => { const el = document.getElementById(id); if (el) dio.observe(el); });
  }

  /* ---------- Theme icon ---------- */
  const tt = $("#themeToggle");
  function themeIcon() { if (tt) tt.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "☀" : "☾"; }
  themeIcon();
  new MutationObserver(themeIcon).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------- Timeline progress ---------- */
  const tl = $("#timeline");
  function tlProgress() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
    tl.style.setProperty("--p", p.toFixed(3));
  }
  addEventListener("scroll", tlProgress, { passive: true }); tlProgress();

  /* ---------- Copy buttons ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));

  /* ---------- Command palette / quick menu ---------- */
  const dlg = $("#cmdDialog"), input = $("#cmdInput"), list = $("#cmdList"), cmdBtn = $("#cmdBtn");
  if (dlg && input && list) {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    if (cmdBtn) cmdBtn.textContent = isMac ? "⌘ K" : "Ctrl K";
    const go = (id) => () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
    function projects() { try { return window.PortfolioStore.load().projects; } catch (e) { return []; } }
    function openProject(id) {
      const all = $('#projectFilters .filter-btn[data-cat="All"]'); if (all) all.click();
      const s = $("#projectSearch"); if (s && s.value) { s.value = ""; s.dispatchEvent(new Event("input")); }
      setTimeout(() => {
        const card = $(`.project-card[data-id="${CSS.escape(id)}"]`);
        if (card) { card.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); setTimeout(() => card.click(), reduce ? 0 : 450); }
      }, 60);
    }
    function commands() {
      const nav = secs.map(([id, l]) => ({ g: "NAVIGATE", t: "Go to " + l, k: id, run: go(id) }));
      const act = [
        { g: "ACTIONS", t: "Toggle light / dark theme", k: "theme dark light", run: () => tt && tt.click() },
        { g: "ACTIONS", t: "Copy email address", k: "email mail copy", run: () => copy(EMAIL) },
        { g: "ACTIONS", t: "Open GitHub", k: "github code", run: () => window.open("https://github.com/onlyvanshk", "_blank", "noopener") },
        { g: "ACTIONS", t: "Open LinkedIn", k: "linkedin", run: () => window.open("https://www.linkedin.com/in/vansh-kumar-625a9b2b6", "_blank", "noopener") },
        { g: "ACTIONS", t: "Manage content (admin)", k: "admin cms edit", run: () => { location.href = "admin.html"; } },
        { g: "ACTIONS", t: "Back to top", k: "top", run: () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }) }
      ];
      const pr = projects().map((p) => ({ g: "PROJECTS", t: p.title, s: p.category + " · " + p.status, k: [p.category, p.status, (p.tags || []).join(" ")].join(" "), run: () => openProject(p.id) }));
      return [...nav, ...act, ...pr];
    }
    let items = [], sel = 0;
    function render() {
      const q = input.value.trim().toLowerCase();
      items = commands().filter((c) => !q || (c.t + " " + (c.k || "")).toLowerCase().includes(q));
      if (sel >= items.length) sel = 0;
      let last = "";
      list.innerHTML = items.length ? items.map((c, i) => {
        const head = c.g !== last ? `<li class="cmd-group" role="presentation">${c.g}</li>` : ""; last = c.g;
        return head + `<li class="cmd-item ${i === sel ? "sel" : ""}" role="option" data-i="${i}"><span>${esc(c.t)}</span>${c.s ? `<small>${esc(c.s)}</small>` : ""}</li>`;
      }).join("") : `<li class="cmd-empty">No results for “${esc(input.value)}”</li>`;
      const s = $(".cmd-item.sel", list); if (s) s.scrollIntoView({ block: "nearest" });
    }
    function run(i) { const c = items[i]; if (!c) return; dlg.close(); setTimeout(c.run, 120); }
    function open() { if (dlg.open) return; sel = 0; input.value = ""; render(); dlg.showModal(); input.focus(); }
    input.addEventListener("input", () => { sel = 0; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
      else if (e.key === "Enter") { e.preventDefault(); run(sel); }
    });
    list.addEventListener("click", (e) => { const li = e.target.closest(".cmd-item"); if (li) run(+li.dataset.i); });
    list.addEventListener("pointermove", (e) => { const li = e.target.closest(".cmd-item"); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; $$(".cmd-item", list).forEach((n) => n.classList.toggle("sel", n === li)); } });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    if (cmdBtn) cmdBtn.addEventListener("click", open);
    document.addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
      else if (e.key === "/" && !typing && !document.querySelector("dialog[open]")) { e.preventDefault(); open(); }
    });
  }
})();
