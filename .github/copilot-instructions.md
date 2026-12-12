# Copilot instructions

Project context Copilot should apply to every session in this repository.

## Stack

- Framework: Astro (static output).
- Language: TypeScript.
- Styling: plain CSS in the base layout.

## Conventions

- Keep components small and focused.
- Prefer semantic HTML and accessible markup.
- Do not close, or add closing keywords for, the exercise walkthrough issue (issue #1) in any pull request. The exercise's GitHub Actions workflows manage that issue. When you open a pull request for app work, link only the specific app work-item issue you are implementing.

## Persistence and hydration rules

1. **Persistence:** Persist bookmarks in the browser with `localStorage` under a single key (a JSON array of `{ url, slug }`). There is no backend or account.
2. **Hydration boundary:** Browser-only code (`localStorage`, `document`, `window`, `navigator.clipboard`) may run only inside the client-side `<script>` in `src/components/Bookmarks.astro`. The `client:load` hydration directive applies to supported framework components, not `.astro` components. Never use browser-only code in Astro frontmatter or at module top level elsewhere, so the static build never touches browser APIs.
