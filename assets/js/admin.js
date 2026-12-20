(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const Store = window.PortfolioStore;
  let data = Store.load();
  let editing = null; // {type, id}

  const theme = (() => { try { return localStorage.getItem("vk_theme"); } catch (e) { return null; } })() || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  document.documentElement.setAttribute("data-theme", theme);

  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function persist(msg) {
    const ok = Store.save(data);
    $("#saveStatus").textContent = ok ? "Saved " + new Date().toLocaleTimeString() : "Could not save (browser storage blocked)";
    if (msg) toast(ok ? msg : "Save failed");
    render();
  }

  function render() {
    $("#projectCount").textContent = data.projects.length;
    $("#skillCount").textContent = data.skills.length;
    $("#projectList").innerHTML = data.projects.map((p, i) => `
      <div class="admin-item" style="animation-delay:${i * 40}ms">
        <div class="info"><b>${esc(p.title)}</b><small>${esc(p.category)} · ${esc(p.status)}</small></div>
        <div class="row-actions"><button class="mini" data-act="edit" data-type="project" data-id="${esc(p.id)}">Edit</button><button class="mini danger" data-act="del" data-type="project" data-id="${esc(p.id)}">Delete</button></div>
      </div>`).join("") || `<p class="muted">No projects yet.</p>`;
    $("#skillList").innerHTML = data.skills.map((g, i) => `
      <div class="admin-item" style="animation-delay:${i * 40}ms">
        <div class="info"><b>${esc(g.icon)} ${esc(g.name)}</b><small>${esc((g.items || []).join(", "))}</small></div>
        <div class="row-actions"><button class="mini" data-act="edit" data-type="skill" data-id="${esc(g.id)}">Edit</button><button class="mini danger" data-act="del" data-type="skill" data-id="${esc(g.id)}">Delete</button></div>
      </div>`).join("") || `<p class="muted">No skill groups yet.</p>`;
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const { act, type, id } = b.dataset;
    if (act === "edit") openForm(type, id);
    if (act === "del") {
      if (!confirm("Delete this item?")) return;
      if (type === "project") data.projects = data.projects.filter((x) => x.id !== id);
      else data.skills = data.skills.filter((x) => x.id !== id);
      persist("Deleted");
    }
  });

  function field(name, label, value, opts = {}) {
    const v = esc(value);
    if (opts.select) return `<label class="admin-field">${label}<select name="${name}">${opts.select.map((o) => `<option ${o === value ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
    if (opts.area) return `<label class="admin-field">${label}<textarea name="${name}" rows="4" ${opts.required ? "required" : ""}>${v}</textarea></label>`;
    return `<label class="admin-field">${label}${opts.hint ? ` <small>${opts.hint}</small>` : ""}<input name="${name}" value="${v}" ${opts.required ? "required" : ""} ${opts.type ? `type="${opts.type}"` : ""}></label>`;
  }

  function openForm(type, id) {
    editing = { type, id };
    const dlg = $("#editDialog");
    if (type === "project") {
      const p = (id && data.projects.find((x) => x.id === id)) || { title: "", category: "Web", status: "Concept", description: "", details: "", features: [], tags: [], github: "", live: "" };
      $("#formTitle").textContent = id ? "Edit project" : "Add project";
      $("#formFields").innerHTML =
        field("title", "Title", p.title, { required: true }) +
        field("category", "Category", p.category, { required: true, hint: "(e.g. Web, AI / ML, Software)" }) +
        field("status", "Status", p.status, { select: ["Concept", "Prototype", "Completed", "Research"] }) +
        field("description", "Short description (card)", p.description, { area: true, required: true }) +
        field("details", "Full description (popup)", p.details || "", { area: true }) +
        field("features", "Key features", (p.features || []).join("\n"), { area: true, hint: "(one per line)" }) +
        field("tags", "Tags", (p.tags || []).join(", "), { hint: "(comma separated)" }) +
        field("github", "GitHub link", p.github || "", { hint: "(https://… optional)", type: "url" }) +
        field("live", "Live website link", p.live || "", { hint: "(https://… optional)", type: "url" });
    } else {
      const g = (id && data.skills.find((x) => x.id === id)) || { name: "", icon: "◆", items: [] };
      $("#formTitle").textContent = id ? "Edit skill group" : "Add skill group";
      $("#formFields").innerHTML =
        field("name", "Group name", g.name, { required: true }) +
        field("icon", "Icon", g.icon, { hint: "(1–3 characters)" }) +
        field("items", "Skills", (g.items || []).join(", "), { area: true, required: true });
    }
    dlg.showModal();
  }

  $("#editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const list = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
    if (editing.type === "project") {
      const github = (f.github || "").trim(), live = (f.live || "").trim();
      if ((github && !/^https?:\/\//i.test(github)) || (live && !/^https?:\/\//i.test(live))) { toast("Links must start with http:// or https://"); return; }
      const lines = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean);
      const obj = { title: f.title.trim(), category: f.category.trim(), status: f.status, description: f.description.trim(), details: (f.details || "").trim(), features: lines(f.features), tags: list(f.tags), github, live };
      if (editing.id) Object.assign(data.projects.find((x) => x.id === editing.id), obj);
      else data.projects.push({ id: Store.uid("p"), ...obj });
    } else {
      const obj = { name: f.name.trim(), icon: (f.icon || "◆").trim().slice(0, 3), items: list(f.items) };
      if (editing.id) Object.assign(data.skills.find((x) => x.id === editing.id), obj);
      else data.skills.push({ id: Store.uid("s"), ...obj });
    }
    $("#editDialog").close();
    persist("Saved");
  });

  $("#addProject").addEventListener("click", () => openForm("project"));
  $("#addSkill").addEventListener("click", () => openForm("skill"));
  $("#closeEdit").addEventListener("click", () => $("#editDialog").close());
  $("#editDialog").addEventListener("click", (e) => { if (e.target.id === "editDialog") e.target.close(); });

  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "portfolio-data.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Exported");
  });
  $("#importFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || !Array.isArray(d.projects) || !Array.isArray(d.skills)) throw new Error("bad");
        data = { projects: d.projects, skills: d.skills };
        persist("Imported");
      } catch (err) { toast("Invalid portfolio JSON"); }
      e.target.value = "";
    };
    r.readAsText(file);
  });
  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Reset to the starter content? Your saved edits will be lost.")) return;
    Store.reset(); data = Store.load(); persist("Reset to starter content");
  });

  render();
})();
