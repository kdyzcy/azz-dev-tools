# Implementation Plan: Developer Tools Website

**Branch**: `001-dev-tools-website` | **Date**: 2026-06-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-dev-tools-website/spec.md`

## Summary

Build a pure frontend developer tools website using Vue 3 + TypeScript, providing four utility tools: JSON Formatter, JSON Validator, Text Diff Comparison, and Timestamp Converter. The application uses a left-side navigation menu to switch between tools. All processing is client-side. Deployment via Docker with Nginx serving the static build.

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.4+
**Primary Dependencies**: Vue 3, Vue Router 4, Vite 5 (build tool)
**Storage**: N/A (all client-side, no persistence)
**Testing**: Vitest (unit), Playwright (E2E, optional for v1)
**Target Platform**: Desktop browsers (Chrome, Firefox, Safari, Edge latest 2 versions)
**Project Type**: Single-page web application (static site)
**Performance Goals**: JSON formatting < 1s for inputs under 1MB; tool switching < 100ms
**Constraints**: No server-side logic; all computation in browser; no external API calls
**Scale/Scope**: Single developer tool site, 4 tool pages, no user accounts

## Constitution Check

No active constitution gates. The constitution file contains only template placeholders.

## Project Structure

### Documentation (this feature)

```text
specs/001-dev-tools-website/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── checklists/
```

### Source Code (repository root)

```text
src/
├── main.ts                    # App entry point
├── App.vue                    # Root component with layout
├── router/
│   └── index.ts               # Vue Router configuration
├── components/
│   ├── AppLayout.vue          # Navigation + content layout shell
│   ├── NavMenu.vue            # Left-side navigation menu
│   ├── LineNumbers.vue        # Reusable line number gutter
│   └── CodePanel.vue          # Text area with line numbers
├── views/
│   ├── JsonFormatter.vue      # JSON formatting tool page
│   ├── JsonValidator.vue      # JSON validation tool page
│   ├── TextDiff.vue           # Text diff comparison tool page
│   └── TimestampConverter.vue # Timestamp conversion tool page
├── composables/
│   ├── useJsonFormat.ts       # JSON formatting logic
│   ├── useJsonValidate.ts     # JSON validation logic
│   ├── useTextDiff.ts         # Text diff algorithm
│   └── useTimestamp.ts        # Timestamp conversion + live clock
├── types/
│   └── index.ts               # Shared TypeScript interfaces
└── assets/
    └── styles/
        └── main.css            # Global styles + CSS variables

public/
└── favicon.ico

Dockerfile                     # Multi-stage: build + Nginx serve
nginx.conf                     # Nginx config for SPA
index.html                     # Vite HTML entry
vite.config.ts                 # Vite configuration
tsconfig.json                  # TypeScript configuration
package.json                   # Dependencies and scripts
```

**Structure Decision**: Standard Vue 3 + Vite single-project structure. Each tool is a Vue view component with its own composable for business logic. Shared UI pieces (line numbers, panels) are extracted as reusable components. Vue Router handles tool switching without page reload (FR-001, FR-006, FR-014).

## Implementation Phases

### Phase 1: Project Scaffold & Layout

Create the Vue 3 + TypeScript project with Vite, configure Vue Router, and build the AppLayout shell with NavMenu.

**Tasks**:
1. Initialize Vite project with Vue 3 + TypeScript template
2. Install dependencies: `vue-router@4`
3. Configure Vue Router with routes for each tool (default route → JSON Formatter)
4. Build `AppLayout.vue`: fixed left sidebar (220px) + fluid content area
5. Build `NavMenu.vue`: list of 4 tools, highlight active tool, click to navigate
6. Add global CSS with variables for colors, spacing, typography

### Phase 2: JSON Formatter (P1)

Build the JSON formatting tool with dual-panel layout and line numbers.

**Tasks**:
1. Create `CodePanel.vue`: textarea/input area with synchronized `LineNumbers.vue` gutter
2. Create `useJsonFormat.ts` composable:
   - Parse input with `JSON.parse()` for valid JSON
   - For malformed JSON: apply best-effort repair (close open brackets, fix trailing commas) before formatting
   - Return formatted string with 2-space indentation
3. Build `JsonFormatter.vue`: two `CodePanel` instances side by side, input triggers formatting
4. Handle edge cases: empty input, very large input, deeply nested structures

### Phase 3: JSON Validator (P2)

Build the JSON validation tool with real-time error highlighting.

**Tasks**:
1. Create `useJsonValidate.ts` composable:
   - Use `JSON.parse()` in try/catch; parse error message for position info
   - Extract line/column from error message (native `JSON.parse` errors include position)
   - Return error list with line, column, and message
2. Build `JsonValidator.vue`: single input panel with error overlay
   - Highlight error lines in red
   - Display error message below input area
   - Re-validate on every input change (debounced ~300ms)
   - Show green success indicator when valid

### Phase 4: Text Diff (P3)

Build the text diff comparison tool.

**Tasks**:
1. Create `useTextDiff.ts` composable:
   - Split both inputs into lines
   - Implement LCS (Longest Common Subsequence) based diff algorithm
   - Return per-line status: `equal`, `added`, `removed`
   - Normalize CRLF to LF before comparison
2. Build `TextDiff.vue`: two side-by-side `CodePanel` instances
   - Render diff result with underline styling on differing lines
   - Synchronize scroll positions between panels

### Phase 5: Timestamp Converter (P4)

Build the timestamp conversion tool with live clock.

**Tasks**:
1. Create `useTimestamp.ts` composable:
   - `toDate(timestamp: number)`: convert Unix seconds → formatted date string (YYYY-MM-DD HH:mm:ss)
   - `toTimestamp(dateStr: string)`: parse date string → Unix seconds
   - `useCurrentTimestamp()`: reactive ref updating every second via `setInterval`
   - Validate inputs and return clear error messages for invalid values
2. Build `TimestampConverter.vue`:
   - Date input (text field or datetime-local input) → display timestamp result
   - Timestamp input (number field) → display formatted date result
   - Live current timestamp display with real-time updates

### Phase 6: Docker Deployment

Create Dockerfile and Nginx configuration for production deployment.

**Tasks**:
1. Create `nginx.conf`: SPA fallback (`try_files $uri $uri/ /index.html`), gzip, cache headers
2. Create `Dockerfile`: multi-stage build (node build → nginx serve)
3. Verify `docker build` and `docker run` work correctly

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | None (local component state) | No cross-tool state sharing needed; each tool is independent |
| Diff algorithm | Custom LCS-based line diff | No external dependency needed; line-level diff is sufficient per spec |
| JSON repair | Best-effort regex + bracket balancing | Lightweight approach without heavy libraries; covers common malformations |
| Routing | Vue Router with hash mode | Simple static deployment; no server-side routing config needed |
| CSS approach | Global CSS variables + scoped component styles | Simple, no preprocessor dependency, easy theming |
