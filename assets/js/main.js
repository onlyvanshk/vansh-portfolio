(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let data = window.PortfolioStore.load();
  let activeFilter = "All";
  let query = "";

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  $("#themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("vk_theme", next); } catch (e) {}
  });

  /* ---------- Mobile nav ---------- */
  const nav = $("#mainNav"), menuBtn = $("#menuToggle");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$("#mainNav a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); }));

  /* ---------- Typed role ---------- */
  const roles = ["Software Developer", "AI/ML Enthusiast", "Frontend Builder", "MCA Student", "Lifelong Learner"];
  const typedEl = $("#typedRole");
  if (reduce) { typedEl.textContent = roles[0]; }
  else {
    let ri = 0, ci = roles[0].length, del = true;
    (function tick() {
      const word = roles[ri];
      if (del) { ci--; } else { ci++; }
      typedEl.textContent = word.slice(0, ci);
      let delay = del ? 45 : 85;
      if (!del && ci === word.length) { del = true; delay = 1600; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; delay = 350; }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Marquee ---------- */
  function renderMarquee() {
    const words = [];
    data.skills.forEach((g) => g.items.forEach((i) => words.push(i)));
    const list = words.length ? words : ["Portfolio"];
    const html = list.map((w) => `<span>${esc(w)}</span>`).join("");
    $("#marqueeTrack").innerHTML = html + html;
  }

  /* ---------- Skills ---------- */
  function renderSkills() {
    $("#skillsGrid").innerHTML = data.skills.map((g, i) => `
      <article class="skill-card reveal in" style="transition-delay:${i * 70}ms">
        <div class="skill-icon">${esc(g.icon || "◆")}</div>
        <h3>${esc(g.name)}</h3>
        <div class="skill-list">${(g.items || []).map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      </article>`).join("");
    bindSpotlight($$(".skill-card"));
  }

  /* ---------- Projects ---------- */
  function categories() {
    return ["All", ...Array.from(new Set(data.projects.map((p) => p.category).filter(Boolean)))];
  }
  function renderFilters() {
    const cats = categories();
    if (!cats.includes(activeFilter)) activeFilter = "All";
    $("#projectFilters").innerHTML = cats.map((c) => `<button class="filter-btn ${c === activeFilter ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
    $$("#projectFilters .filter-btn").forEach((b) => b.addEventListener("click", () => { activeFilter = b.dataset.cat; renderFilters(); renderProjects(); }));
  }
  function renderProjects() {
    const q = query.trim().toLowerCase();
    const list = data.projects.filter((p) => {
      const okCat = activeFilter === "All" || p.category === activeFilter;
      const hay = [p.title, p.description, p.details, (p.features || []).join(" "), p.category, p.status, (p.tags || []).join(" ")].join(" ").toLowerCase();
      return okCat && (!q || hay.includes(q));
    });
    $("#projectsGrid").innerHTML = list.map((p, i) => `
      <button class="project-card" data-id="${esc(p.id)}" data-status="${esc(p.status)}" style="animation-delay:${i * 60}ms" aria-label="Open ${esc(p.title)}">
        <div class="project-top"><span class="project-num">${String(data.projects.indexOf(p) + 1).padStart(2, "0")}</span><span class="tag status-${esc(p.status)}">${esc((p.status || "").toUpperCase())}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <div class="project-tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <span class="project-more">View details ↗</span>
      </button>`).join("");
    $("#emptyState").hidden = list.length > 0;
    $$(".project-card").forEach((c) => c.addEventListener("click", () => openProject(c.dataset.id)));
    bindSpotlight($$(".project-card"));
    bindTilt($$(".project-card"), 4);
  }
  $("#projectSearch").addEventListener("input", (e) => { query = e.target.value; renderProjects(); });

  /* ---------- Dialog ---------- */
  const dlg = $("#projectDialog");
  function openProject(id) {
    const p = data.projects.find((x) => x.id === id);
    if (!p) return;
    const url = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
    const gh = url(p.github), live = url(p.live), feats = p.features || [];
    $("#dialogContent").innerHTML = `<div class="dialog-body">
      <div class="dialog-badges"><span class="tag">${esc((p.category || "").toUpperCase())}</span><span class="tag status-${esc(p.status)}">${esc((p.status || "").toUpperCase())}</span></div>
      <h2>${esc(p.title)}</h2><p>${esc(p.details || p.description)}</p>
      ${feats.length ? `<h3 class="dialog-sub">Key features</h3><ul class="feature-list">${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      <div class="project-tags" style="margin-bottom:24px">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="dialog-links">${live ? `<a class="btn btn-dark" href="${esc(live)}" target="_blank" rel="noreferrer">Live site ↗</a>` : ""}${gh ? `<a class="btn btn-light" href="${esc(gh)}" target="_blank" rel="noreferrer">GitHub ↗</a>` : ""}${!live && !gh ? `<p class="muted">No public link added yet.</p>` : ""}</div>
    </div>`;
    dlg.showModal();
  }
  $("#dialogClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  /* ---------- Scroll reveal, progress, header, active nav ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  const progress = $("#scrollProgress"), header = $("#siteHeader"), toTop = $("#toTop");
  const sections = $$("main section[id]");
  const links = $$("#mainNav a");
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    header.classList.toggle("scrolled", h.scrollTop > 20);
    toTop.classList.toggle("show", h.scrollTop > 600);
    let cur = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ---------- Count up ---------- */
  function updateStats() {
    const counts = $$("[data-count]");
    if (counts[0]) counts[0].dataset.count = data.projects.length;
    if (counts[1]) counts[1].dataset.count = data.skills.length >= 1 ? 3 : 0;
  }
  function runCounts() {
    const cio = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const el = en.target, target = +el.dataset.count || 0;
      if (reduce) { el.textContent = target; return; }
      const t0 = performance.now(), dur = 1400;
      (function step(t) { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => cio.observe(el));
  }

  /* ---------- Spotlight + tilt + magnetic ---------- */
  function bindSpotlight(els) {
    els.forEach((el) => el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
    }));
  }
  function bindTilt(els, max) {
    if (reduce || matchMedia("(hover:none)").matches) return;
    els.forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
  function bindMagnetic() {
    if (reduce || matchMedia("(hover:none)").matches) return;
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Cursor glow ---------- */
  const glow = $("#cursorGlow");
  addEventListener("pointermove", (e) => { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  document.addEventListener("pointerleave", () => { glow.style.opacity = 0; });


  /* ---------- Init ---------- */
  $("#year").textContent = new Date().getFullYear();
  updateStats(); renderMarquee(); renderSkills(); renderFilters(); renderProjects(); runCounts();
  bindTilt($$(".tilt"), 8); bindMagnetic();
  addEventListener("storage", (e) => {
    if (e.key === window.PORTFOLIO_CONFIG.storageKey) { data = window.PortfolioStore.load(); updateStats(); renderMarquee(); renderSkills(); renderFilters(); renderProjects(); }
  });
})();
