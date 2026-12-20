# Vansh Kumar — Dynamic Portfolio (Stage 3 — upgraded UI/UX)

A responsive portfolio built with **HTML, CSS and vanilla JavaScript**. No frontend framework is used.

## Colours
All colours live in `assets/css/theme.css`. Change `--a1` and `--a1-rgb` there to re-colour the whole site (light and dark have separate values).

## What's dynamic
- Intro loader (once per session), custom cursor ring, side section dots, grain texture
- Quick menu: press Ctrl/⌘ + K (or /) to jump to sections, toggle theme, copy email or open any project
- Journey timeline that fills as you scroll, status-coloured project cards, copy-email button
- Accessibility: skip link, visible keyboard focus, reduced-motion support
- 3D tilt cards, magnetic buttons, skills marquee
- Active-section nav highlight, back-to-top button, dark/light theme without flash
- Animated role text, reveal-on-scroll sections and count-up stats
- Light/dark theme toggle (preference saved in localStorage)
- Project category filters, live search and project detail dialogs
- Skills and project cards rendered from a single data model
- Project popups with key features, GitHub and live links
- Local portfolio admin page at `admin.html`
- Add/edit/delete projects and skill groups
- Import/export portfolio data as JSON
- Responsive mobile navigation and scroll progress indicator
- Local content-completeness checks in the evaluator panel
- Working contact form: validation, loading/success/error states and spam protection, sending real email via EmailJS (see setup below)

## Run locally
For best results, serve the folder using a local static server. For example:
```bash
python -m http.server 5500
```
Then open `http://localhost:5500`.

## Contact form setup (EmailJS)
The form is already wired up. It stays in "not set up yet" mode (showing your email address as a fallback) until you add three values.

1. Create a free account at https://www.emailjs.com and sign in.
2. **Email Services → Add New Service** → pick Gmail (or another provider) and connect your mailbox. Copy the **Service ID** (`service_xxxxxxx`).
3. **Email Templates → Create New Template**, then set:
   - **To Email:** your personal email address (this is where messages arrive)
   - **Reply To:** `{{reply_to}}`
   - **From Name:** `{{from_name}}`
   - **Subject:** `New portfolio message from {{from_name}}`
   - **Content:**
     ```
     Name: {{from_name}}
     Email: {{from_email}}
     Sent: {{sent_at}}
     Page: {{page_url}}

     {{message}}
     ```
   Save it and copy the **Template ID** (`template_xxxxxxx`).
4. **Account → General** → copy your **Public Key**.
5. Open `assets/js/contact.js` and paste the three values at the top:
   ```js
   const EMAILJS_CONFIG = {
     serviceId: "service_xxxxxxx",
     templateId: "template_xxxxxxx",
     publicKey: "your_public_key"
   };
   ```
6. Recommended: in the EmailJS dashboard (Account → Security) restrict **allowed origins** to your real domain so nobody else can use your keys. The public key is designed to be visible in front-end code.

Spam protection included: hidden honeypot field, minimum fill time, one message per minute and five per hour per browser, link-stuffing check, length limits, and a double-submit lock. Test it from a local server (`python -m http.server 5500`) or your deployed site.

## Editing content
1. Open `admin.html`.
2. Add or edit projects and skill groups.
3. Changes are saved in the current browser's localStorage.
4. Export JSON regularly as a backup. Import it in another browser to restore the content.

Starter data is in `assets/js/data.js`. If no saved browser data exists, that file supplies the default portfolio content.

## Important limitations
- The admin page is a local prototype, **not secure authentication**. Anyone who can open it can edit browser-local data.
- localStorage does not sync across devices and is not a production database.
- The evaluator performs simple local completeness checks. It does not generate an AI score.
- The AI evaluator endpoint `/api/portfolio/evaluate` is only called if a backend is available.
- The contact form sends through EmailJS. Anti-spam checks run in the browser, so they reduce spam but are not a security boundary; restrict allowed domains in your EmailJS dashboard.
- Project status, metrics, publication metadata and claims are starter placeholders. Verify every detail before publishing. In particular, confirm the Springer citation/DOI/authors and whether each listed project is a concept, prototype or completed build.

## Next production stage
For genuine AI evaluation, an AI assistant grounded in portfolio data, secure admin access and cross-device persistence, add a backend:
- Node.js + Express API
- Database such as PostgreSQL
- Authentication and authorization for admin routes
- Server-side LLM API calls; never expose API keys in browser JavaScript
- Rate limiting, input validation, logging and HTTPS
- Configure frontend API base URL and CORS for the deployed frontend domain

Suggested production split: static frontend hosting plus a separately deployed Node.js API. GitHub Pages can host a frontend preview but cannot run the Node/Express AI backend.
