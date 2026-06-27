# Research: Developer Tools Website

**Date**: 2026-06-27
**Feature**: Developer Tools Website (001-dev-tools-website)

## Research Topics

### 1. Vue 3 Project Scaffolding

**Decision**: Use `npm create vue@latest` (create-vue) with Vite
**Rationale**: Official Vue project scaffolding tool, TypeScript support out of the box, Vite for fast dev server and optimized builds
**Alternatives considered**:
- Vue CLI (deprecated in favor of create-vue)
- Manual Vite + Vue setup (more boilerplate, no benefit)

### 2. JSON Formatting Strategy

**Decision**: Native `JSON.parse()` + `JSON.stringify(obj, null, 2)` for valid JSON; regex-based repair for malformed JSON
**Rationale**: Zero dependencies; handles 99% of use cases; best-effort repair covers common malformations (trailing commas, missing closing brackets, single quotes)
**Alternatives considered**:
- `json5` library (handles more malformations but adds dependency)
- `prettier` standalone (overkill for JSON-only formatting)

### 3. JSON Validation Error Reporting

**Decision**: Catch `JSON.parse()` errors and extract position from native error message
**Rationale**: Modern browsers report line/column in JSON parse errors (e.g., "Unexpected token } in JSON at position 42"); no extra library needed
**Alternatives considered**:
- Custom tokenizer (complex, error-prone, no benefit over native parser)
- `ajv` (schema validation, not syntax validation - wrong tool)

### 4. Text Diff Algorithm

**Decision**: Implement LCS (Longest Common Subsequence) based line-level diff
**Rationale**: Line-level diff matches spec requirements; LCS is well-understood, correct, and performant for typical text sizes; no external dependency
**Alternatives considered**:
- `diff` npm package (adds dependency for a feature implementable in ~80 lines)
- Character-level diff (spec says underline entire lines; line-level is simpler and matches)
- Myers diff algorithm (correct but more complex; LCS sufficient for this scale)

### 5. Timestamp Handling

**Decision**: Native `Date` object for conversions; `setInterval` for live clock
**Rationale**: Built-in Date API handles Unix timestamp ↔ date string conversion perfectly; `setInterval` with 1000ms is the standard approach for live clocks
**Alternatives considered**:
- `dayjs` or `date-fns` (adds dependency for simple conversions; not needed)
- `requestAnimationFrame` for clock (overkill; 1-second precision is sufficient)

### 6. Routing Strategy

**Decision**: Vue Router 4 with hash-based routing (`createWebHashHistory`)
**Rationale**: Hash routing works with any static file server without configuration; no server-side rewrite rules needed; simpler Docker/Nginx setup
**Alternatives considered**:
- History mode routing (requires Nginx `try_files` config; slightly cleaner URLs but adds deployment complexity)
- Component-based switching without router (loses URL state, can't bookmark tools)

### 7. Deployment Strategy

**Decision**: Multi-stage Docker build: Node.js stage for `npm run build`, Nginx stage for serving static files
**Rationale**: Standard pattern for Vue SPA deployment; small final image (~25MB); Nginx provides gzip, caching, and SPA fallback
**Alternatives considered**:
- Single-stage Node.js serve with `serve` or `http-server` (larger image, worse performance)
- CDN deployment (out of scope; Docker was explicitly requested)

### 8. Line Number Display

**Decision**: Custom `LineNumbers.vue` component that reads line count from content and renders a gutter
**Rationale**: Lightweight, fully controllable styling, syncs with textarea scroll position
**Alternatives considered**:
- CodeMirror 6 (overkill for display-only line numbers; adds significant bundle size)
- Monaco Editor (designed for code editing, massive dependency for simple line display)
