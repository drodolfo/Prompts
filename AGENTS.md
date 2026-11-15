# AGENTS.md

Prompt builder for Microsoft Copilot: a static, dependency-free page.

## Files

- `index.html` — markup and form.
- `styles.css` — all styles (no inline style attributes).
- `app.js` — all behavior, wrapped in an IIFE and loaded with `defer`.
- `netlify.toml` — deploy config and security headers.
- No build step, package manager, or test suite.

## Run / verify

- Open `index.html` directly (works over `file://`) or serve with
  `python3 -m http.server 8000`.
- Manual check: fill the four required fields, "Generar prompt", "Copiar prompt",
  "Descargar .txt", reload to confirm the draft is restored, then "Limpiar".
- `node --check app.js` catches syntax errors.
- CSP and security headers come from Netlify; local `file://` or
  `python3 -m http.server` will not send them.

## Editing

- UI copy and the generated prompt are Spanish Rioplatense voseo ("Completá",
  "querés"). Keep it.
- Required fields are the elements with `required` in the form; error labels are
  derived from `label[for=...]`. To add a required field, add `id`/`name`,
  `required`, `aria-required`, and a matching `<label for>`. Character counters
  are optional (`<id>-count`).
- Register events with `addEventListener` in `app.js`; do not reintroduce inline
  `onclick` or global functions.
- Write generated and user text with `textContent`. Never `innerHTML`: user input
  is interpolated into the prompt and would become an XSS vector.
- The draft persists in `localStorage` under `prompt-builder:draft:v1`. Keep
  values as JSON strings and handle storage failures (private mode).
- Clipboard: `navigator.clipboard` works on the HTTPS deploy. Keep the
  `execCommand` fallback and the manual-selection path for local `file://` use.
- CSP is enforced in `netlify.toml` with `script-src`/`style-src 'self'`: no
  inline `<script>`, `<style>`, `style="..."`, or `onclick`. Add new code in
  `app.js`/`styles.css`; update the header only for genuinely external resources.

## Deploy

- Netlify publishes the repo root (`publish = "."`) with no build command;
  pushing `main` triggers a deploy when the site is linked.
- `netlify.toml` sets CSP, HSTS, `nosniff`, `DENY` framing, `no-referrer`,
  a restrictive `Permissions-Policy`, and `must-revalidate` caching.

## Git

This folder is its own repository (`main`); `origin` is
`github.com/drodolfo/Prompts`. `/Users/diego` is also initialized as an unrelated
repo with no commits, so run git commands from this folder.
