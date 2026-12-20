/* ============================================================
   Contact form — sends real email through EmailJS.
   ------------------------------------------------------------
   1) Create a free account at https://www.emailjs.com
   2) Paste your three values below (see README for the steps).
   ============================================================ */
(function () {
  "use strict";

  /* ======== PASTE YOUR EMAILJS VALUES HERE ======== */
  const EMAILJS_CONFIG = {
    serviceId: "service_tk4ca4r",    // Email Services → your service → Service ID  (looks like service_xxxxxxx)
    templateId: "template_4o18b95",  // Email Templates → your template → Template ID (looks like template_xxxxxxx)
    publicKey: "3hOqV3lLgzk-bJOKR"     // Account → General → Public Key
  };
  /* ================================================ */

  const FALLBACK_EMAIL = "vanshkumar1819@gmail.com"; // shown if sending fails
  const LIMITS = { name: [2, 80], email: [5, 120], message: [10, 2000] };
  const MIN_FILL_MS = 3000;        // spam: humans can't fill a form faster than this
  const COOLDOWN_MS = 60 * 1000;   // spam: minimum gap between two sends from one browser
  const MAX_PER_HOUR = 5;          // spam: max sends per browser per hour
  const MAX_LINKS = 2;             // spam: messages stuffed with links are rejected
  const SEND_TIMEOUT_MS = 15000;
  const LOG_KEY = "vk_contact_log";

  const form = document.getElementById("contactForm");
  if (!form) return;

  const $ = (s) => form.querySelector(s);
  const fields = {
    name: $('[name="name"]'),
    email: $('[name="email"]'),
    message: $('[name="message"]')
  };
  const honeypot = $('[name="website"]');
  const submitBtn = $('button[type="submit"]');
  const btnLabel = $(".btn-label");
  const statusBox = document.getElementById("formStatus");
  const counter = document.getElementById("msgCount");
  const loadedAt = Date.now();
  const idleLabel = btnLabel ? btnLabel.textContent : "Send Message";
  let sending = false;

  /* ---------- helpers ---------- */
  const isConfigured = () =>
    Object.values(EMAILJS_CONFIG).every((v) => typeof v === "string" && v.trim() && !/^YOUR_/i.test(v.trim()));

  function readLog() {
    try { const a = JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); return Array.isArray(a) ? a.filter((n) => typeof n === "number") : []; }
    catch (e) { return []; }
  }
  function writeLog(arr) { try { localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(-20))); } catch (e) { /* storage blocked: ignore */ } }

  function rateLimitMessage() {
    const now = Date.now(), log = readLog().filter((t) => now - t < 3600000);
    const last = log.length ? Math.max(...log) : 0;
    if (last && now - last < COOLDOWN_MS) return `Please wait ${Math.ceil((COOLDOWN_MS - (now - last)) / 1000)}s before sending another message.`;
    if (log.length >= MAX_PER_HOUR) return "You've sent several messages recently. Please try again later or email me directly.";
    return "";
  }

  /* ---------- validation ---------- */
  function validateField(key, value) {
    const v = value.trim();
    const [min, max] = LIMITS[key];
    if (key === "name") {
      if (!v) return "Please enter your name.";
      if (v.length < min) return `Name must be at least ${min} characters.`;
      if (v.length > max) return `Name must be ${max} characters or fewer.`;
      if (/[<>]/.test(v)) return "Name can't contain < or >.";
    }
    if (key === "email") {
      if (!v) return "Please enter your email address.";
      if (v.length > max || !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(v)) return "Please enter a valid email address, e.g. you@example.com.";
    }
    if (key === "message") {
      if (!v) return "Please write a message.";
      if (v.length < min) return `Message should be at least ${min} characters (${v.length}/${min}).`;
      if (v.length > max) return `Message must be ${max} characters or fewer.`;
      if ((v.match(/(https?:\/\/|www\.)/gi) || []).length > MAX_LINKS) return `Please include no more than ${MAX_LINKS} links.`;
    }
    return "";
  }

  function setFieldError(key, msg) {
    const input = fields[key], out = document.getElementById("err-" + key);
    if (out) out.textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
  function checkField(key) { const msg = validateField(key, fields[key].value); setFieldError(key, msg); return !msg; }
  function checkAll() {
    let firstBad = null;
    ["name", "email", "message"].forEach((k) => { if (!checkField(k) && !firstBad) firstBad = fields[k]; });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  /* ---------- status banner ---------- */
  function clearStatus() { statusBox.hidden = true; statusBox.textContent = ""; statusBox.className = "form-status"; }
  function showStatus(type, text, withMailLink) {
    statusBox.textContent = "";
    statusBox.className = "form-status is-" + type;
    statusBox.setAttribute("role", type === "error" ? "alert" : "status");
    const span = document.createElement("span");   // one inline container so text + link wrap naturally
    span.className = "form-status-text";
    span.append(text);
    if (withMailLink) {
      const a = document.createElement("a");
      a.href = "mailto:" + FALLBACK_EMAIL; a.textContent = FALLBACK_EMAIL;
      span.append(" ", a, ".");
    }
    statusBox.appendChild(span);
    statusBox.hidden = false;
  }

  /* ---------- sending state ---------- */
  function setSending(on) {
    sending = on;
    form.classList.toggle("is-sending", on);
    form.setAttribute("aria-busy", on ? "true" : "false");
    submitBtn.disabled = on;
    if (btnLabel) btnLabel.textContent = on ? "Sending…" : idleLabel;
    Object.values(fields).forEach((f) => { f.readOnly = on; });
  }

  function updateCount() {
    if (!counter) return;
    const n = fields.message.value.length;
    counter.textContent = `${n} / ${LIMITS.message[1]}`;
    counter.classList.toggle("is-near", n > LIMITS.message[1] * 0.9);
  }

  function withTimeout(promise, ms) {
    let t;
    const timer = new Promise((_, rej) => { t = setTimeout(() => rej({ status: 0, text: "timeout" }), ms); });
    return Promise.race([promise, timer]).finally(() => clearTimeout(t));
  }

  function friendlyError(err) {
    const status = err && err.status;
    if (!navigator.onLine) return "You appear to be offline. Check your connection and try again, or email me at";
    if (status === 429) return "Too many requests right now. Please try again in a few minutes, or email me at";
    if (status === 0) return "The request timed out. Please try again, or email me at";
    return "Sorry, your message couldn't be sent. Please try again, or email me at";
  }

  /* ---------- events ---------- */
  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("blur", () => { if (fields[key].value || fields[key].hasAttribute("aria-invalid")) checkField(key); });
    fields[key].addEventListener("input", () => {
      if (fields[key].hasAttribute("aria-invalid")) checkField(key);
      if (key === "message") updateCount();
      if (!sending && !statusBox.hidden) clearStatus();
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;                       // block duplicate submissions
    clearStatus();

    if (!checkAll()) return;                   // empty / invalid fields never go through

    // Spam protection ------------------------------------------------
    if (honeypot && honeypot.value.trim() !== "") {   // bots fill hidden fields; pretend success, send nothing
      form.reset(); updateCount(); showStatus("success", "Thanks! Your message has been sent.");
      return;
    }
    if (Date.now() - loadedAt < MIN_FILL_MS) { showStatus("error", "That was very quick! Please review your message and try again in a moment."); return; }
    const limited = rateLimitMessage();
    if (limited) { showStatus("error", limited); return; }
    // ----------------------------------------------------------------

    if (!isConfigured()) {
      console.warn("[contact] EmailJS is not configured. Add your Service ID, Template ID and Public Key at the top of assets/js/contact.js");
      showStatus("error", "The contact form isn't set up yet. Please email me directly at", true);
      return;
    }
    if (typeof window.emailjs === "undefined" || typeof window.emailjs.send !== "function") {
      showStatus("error", "The email service couldn't be loaded. Check your connection and try again, or email me at", true);
      return;
    }

    const name = fields.name.value.trim(), email = fields.email.value.trim(), message = fields.message.value.trim();
    setSending(true);
    try {
      await withTimeout(
        window.emailjs.send(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.templateId,
          {
            from_name: name,
            from_email: email,
            reply_to: email,
            message: message,
            sent_at: new Date().toLocaleString(),
            page_url: location.href
          },
          { publicKey: EMAILJS_CONFIG.publicKey }
        ),
        SEND_TIMEOUT_MS
      );
      writeLog([...readLog(), Date.now()]);
      form.reset();                              // clear all fields
      ["name", "email", "message"].forEach((k) => setFieldError(k, ""));
      updateCount();
      showStatus("success", `Thanks ${name.split(" ")[0]}! Your message has been sent — I'll get back to you soon.`);
    } catch (err) {
      console.error("[contact] send failed:", err);
      showStatus("error", friendlyError(err), true);   // fields are kept so nothing is lost
    } finally {
      setSending(false);
    }
  });

  updateCount();
})();
