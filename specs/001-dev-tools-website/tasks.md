# Tasks: Developer Tools Website

**Input**: Design documents from `specs/001-dev-tools-website/`
**Prerequisites**: plan.md (required), spec.md (required), data-model.md, contracts/, research.md

**Tests**: Not explicitly requested. Omitting test tasks.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize Vue 3 + TypeScript project with Vite and configure routing

- [x] T001 Initialize Vue 3 + TypeScript project with Vite using `npm create vue@latest azz-dev-tools` (select TypeScript, Vue Router; deselect Pinia, Vitest, ESLint for now)
- [x] T002 Install project dependencies with `npm install` in project root
- [x] T003 Configure Vue Router with hash mode (`createWebHashHistory`) and 4 routes in `src/router/index.ts`: `/json-formatter` (default redirect from `/`), `/json-validator`, `/text-diff`, `/timestamp`
- [x] T004 Create global CSS variables file at `src/assets/styles/main.css` with color palette, spacing scale, typography, and sidebar width (220px)
- [x] T005 Create shared TypeScript interfaces in `src/types/index.ts` defining `Tool`, `FormatResult`, `ValidationResult`, `ValidationError`, `DiffResult`, `DiffLine`, and `TimestampResult` types

---

## Phase 2: Foundational (Shared Components)

**Purpose**: Build reusable layout and UI components that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Build `AppLayout.vue` at `src/components/AppLayout.vue` with fixed left sidebar (220px) and fluid content area using `<router-view>`
- [x] T007 Build `NavMenu.vue` at `src/components/NavMenu.vue` listing 4 tools (JSON 格式化, JSON 检查, 文本对照, 时间戳转换), highlighting the active route, with click-to-navigate behavior
- [x] T008 Build `LineNumbers.vue` at `src/components/LineNumbers.vue` accepting a `lineCount` prop, rendering 1-based line numbers in a right-aligned gutter that syncs scroll position via a `scrollTop` prop
- [x] T009 Build `CodePanel.vue` at `src/components/CodePanel.vue` combining a `<textarea>` with a `LineNumbers` gutter; accepts `modelValue` (v-model), `readonly`, `placeholder`, `highlightLines` (array of line numbers to highlight in red) props; emits scroll position for panel sync
- [x] T010 Wire `App.vue` at `src/App.vue` to use `AppLayout` as root component and import `main.css`

**Checkpoint**: Layout shell complete — sidebar visible, routes switch content area, all shared components render

---

## Phase 3: User Story 1 — JSON Formatting (Priority: P1) 🎯 MVP

**Goal**: Developer pastes raw JSON on the left, sees formatted JSON with line numbers on the right

**Independent Test**: Paste valid JSON in left panel → formatted output appears on right with line numbers on both sides. Paste malformed JSON → best-effort formatted output appears. Empty input → empty output.

### Implementation for User Story 1

- [x] T011 [US1] Create `useJsonFormat.ts` composable at `src/composables/useJsonFormat.ts` implementing `formatJson(input: string): FormatResult`: parse with `JSON.parse`, format with `JSON.stringify(obj, null, 2)`, split into lines, return `FormatResult`; for parse errors, apply best-effort repair (fix trailing commas, close open brackets) then re-attempt format
- [x] T012 [US1] Build `JsonFormatter.vue` at `src/views/JsonFormatter.vue` with two `CodePanel` instances side by side (50/50 split): left panel (editable, v-model bound), right panel (readonly, bound to `formatJson` output); import and use `useJsonFormat` composable
- [x] T013 [US1] Handle edge cases in `useJsonFormat.ts`: empty input returns empty `FormatResult`, large inputs (>1MB) show a warning, deeply nested JSON (>100 levels) handled without stack overflow

**Checkpoint**: JSON Formatter fully functional — valid JSON formats correctly, malformed JSON gets best-effort repair, line numbers display on both panels

---

## Phase 4: User Story 2 — JSON Validation (Priority: P2)

**Goal**: Developer pastes JSON, sees syntax errors highlighted in red with descriptive messages

**Independent Test**: Paste valid JSON → green success indicator. Paste JSON with syntax errors → error lines highlighted in red, error messages displayed below input. Edit input → validation re-runs in real time.

### Implementation for User Story 2

- [x] T014 [US2] Create `useJsonValidate.ts` composable at `src/composables/useJsonValidate.ts` implementing `validateJson(input: string): ValidationResult`: use `JSON.parse` in try/catch, extract line/column from error message via regex, return `ValidationResult` with error list; debounce wrapper (300ms) for real-time validation
- [x] T015 [US2] Build `JsonValidator.vue` at `src/views/JsonValidator.vue` with a single `CodePanel` (editable, `highlightLines` bound to error line numbers from validation result); success indicator (green checkmark) when valid; error summary list below panel showing each error's line, column, and message
- [x] T016 [US2] Wire real-time validation in `JsonValidator.vue`: on every input change, run debounced `validateJson` and update `highlightLines` and error list reactively

**Checkpoint**: JSON Validator fully functional — valid JSON shows green indicator, errors highlighted in red with messages, re-validates on edit

---

## Phase 5: User Story 3 — Text Diff Comparison (Priority: P3)

**Goal**: Developer enters two text blocks, sees differing lines underlined

**Independent Test**: Enter identical text in both panels → no markers. Enter text with differences → differing lines underlined. One panel empty → all lines in other panel underlined.

### Implementation for User Story 3

- [x] T017 [US3] Create `useTextDiff.ts` composable at `src/composables/useTextDiff.ts` implementing `computeDiff(left: string, right: string): DiffResult`: normalize CRLF to LF, split into lines, implement LCS-based line diff, return `DiffResult` with per-line status (`equal`, `added`, `removed`) and line numbers
- [x] T018 [US3] Build `TextDiff.vue` at `src/views/TextDiff.vue` with two `CodePanel` instances side by side (50/50 split): both editable; use `useTextDiff` composable to compute diff; underline differing lines via CSS (`text-decoration: underline`); synchronize scroll positions between panels

**Checkpoint**: Text Diff fully functional — identical text shows no markers, differences underlined, scroll synchronized

---

## Phase 6: User Story 4 — Timestamp Conversion (Priority: P4)

**Goal**: Developer converts between dates and Unix timestamps, sees live current timestamp

**Independent Test**: Enter date → see timestamp. Enter timestamp → see date. Current timestamp updates every second. Invalid input → error message.

### Implementation for User Story 4

- [x] T019 [US4] Create `useTimestamp.ts` composable at `src/composables/useTimestamp.ts` implementing: `toDate(timestamp: number): TimestampResult` (Unix seconds → YYYY-MM-DD HH:mm:ss), `toTimestamp(dateStr: string): TimestampResult` (parse date → Unix seconds), `useCurrentTimestamp()` (reactive ref updating every 1000ms via `setInterval`, cleaned up on unmount)
- [x] T020 [US4] Build `TimestampConverter.vue` at `src/views/TimestampConverter.vue` with three sections: (1) date input field + "转换" button → displays Unix timestamp result, (2) timestamp number input + "转换" button → displays formatted date result, (3) live current timestamp display showing both timestamp and formatted date, updating every second

**Checkpoint**: Timestamp Converter fully functional — bidirectional conversion works, live clock updates, invalid input shows clear error

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Docker deployment and final polish

- [x] T021 Create `nginx.conf` at project root with SPA fallback (`try_files $uri $uri/ /index.html`), gzip compression, and cache headers for static assets
- [x] T022 Create `Dockerfile` at project root with multi-stage build: stage 1 (node:18-alpine) runs `npm ci && npm run build`, stage 2 (nginx:alpine) copies built `dist/` to nginx html directory and copies `nginx.conf`
- [x] T023 Add app title and favicon: update `index.html` title to "开发工具箱", add favicon placeholder in `public/favicon.ico`
- [x] T024 Run quickstart.md validation: verify `npm run dev`, `npm run build`, and `docker build && docker run` all succeed

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (T001-T005) — BLOCKS all user stories
- **User Stories (Phase 3–6)**: All depend on Foundational phase (T006-T010) completion
  - US1 (T011-T013), US2 (T014-T016), US3 (T017-T018), US4 (T019-T020) are fully independent of each other
  - All four can proceed in parallel after Phase 2
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (JSON Formatter)**: Depends only on Phase 2. No dependency on US2/US3/US4.
- **US2 (JSON Validator)**: Depends only on Phase 2. No dependency on US1/US3/US4.
- **US3 (Text Diff)**: Depends only on Phase 2. No dependency on US1/US2/US4.
- **US4 (Timestamp)**: Depends only on Phase 2. No dependency on US1/US2/US3.

### Within Each User Story

- Composable (business logic) before view component
- View component integrates composable + shared components
- Edge case handling last

### Parallel Opportunities

- T004 and T005 can run in parallel (different files)
- T008 and T009 can run in parallel after T007 (different files)
- All four user stories (Phase 3–6) can run in parallel after Phase 2
- T021, T022, T023 can run in parallel (different files)

---

## Parallel Example: User Story 1

```bash
# Phase 3 tasks are sequential (composable → view → edge cases):
# T011 must complete before T012 (view imports composable)
# T012 must complete before T013 (edge cases refine composable used by view)
```

## Parallel Example: All User Stories After Phase 2

```bash
# Once Phase 2 is done (T006-T010), launch all stories in parallel:
Agent 1: T011 → T012 → T013   # US1: JSON Formatter
Agent 2: T014 → T015 → T016   # US2: JSON Validator
Agent 3: T017 → T018           # US3: Text Diff
Agent 4: T019 → T020           # US4: Timestamp
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T005)
2. Complete Phase 2: Foundational (T006-T010)
3. Complete Phase 3: User Story 1 (T011-T013)
4. **STOP and VALIDATE**: Paste JSON → see formatted output with line numbers
5. Deploy demo if ready

### Incremental Delivery

1. Setup + Foundational → Layout shell with navigation working
2. Add US1 (JSON Formatter) → **MVP!** Core value delivered
3. Add US2 (JSON Validator) → Two JSON tools working
4. Add US3 (Text Diff) → Diff tool working
5. Add US4 (Timestamp) → All 4 tools complete
6. Polish + Docker → Production ready

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T010)
2. Once Foundational is done:
   - Developer A: US1 JSON Formatter (T011-T013)
   - Developer B: US2 JSON Validator (T014-T016)
   - Developer C: US3 Text Diff (T017-T018)
   - Developer D: US4 Timestamp (T019-T020)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- No external libraries beyond Vue 3, Vue Router 4, and Vite — all logic is hand-written
