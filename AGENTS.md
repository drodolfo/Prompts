# AGENTS.md

Single-page prompt builder for Microsoft Copilot. Everything lives in `index.html`
(HTML + CSS + JS, no build step, no dependencies, no tests).

## Run / verify

- No package manager, bundler, or dev server. Open `index.html` directly, or serve it
  statically when testing clipboard behavior: `python3 -m http.server 8000`.
- Verification is manual: fill the four required fields, click "Generar prompt",
  click "Copiar prompt".

## Editing

- UI copy and the generated prompt are Spanish (Rioplatense voseo: "Completá",
  "querés", "tenés"). Keep new text in Spanish and consistent with that voice.
- Required fields are `goal`, `context`, `source`, `expect`. `role` is a fixed
  `<select>`; `rules` is optional and falls back to a default restrictions paragraph.
  Keep the validation list, the form fields, and the template sections in sync.
- The generated prompt is written with `textContent`. Do not switch to `innerHTML`:
  user input is interpolated into the template and would become an XSS vector.
- `generate()` and `copyPrompt()` are global functions called from inline `onclick`
  attributes. Renaming them or moving the script to a module breaks the buttons.

## Git

This folder is its own repository (branch `main`). Note that `/Users/diego` is also
initialized as an unrelated git repo with no commits; run git commands from this folder
so they resolve here. `origin` is `github.com/drodolfo/Prompts`, branch `main`.
