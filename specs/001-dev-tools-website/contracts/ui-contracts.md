# UI Contracts: Developer Tools Website

**Date**: 2026-06-27
**Feature**: Developer Tools Website (001-dev-tools-website)

## Navigation Contract

The application provides a persistent left sidebar (220px width) with the following navigation items:

| Route | Label | Default |
|-------|-------|---------|
| `/json-formatter` | JSON 格式化 | Yes (landing page) |
| `/json-validator` | JSON 检查 | No |
| `/text-diff` | 文本对照 | No |
| `/timestamp` | 时间戳转换 | No |

**Behavior**: Clicking a nav item switches the content area without page reload. The active item is visually highlighted. The sidebar remains fixed while the content area scrolls.

## Tool: JSON Formatter (`/json-formatter`)

**Layout**: Two-column split (50/50)

| Panel | Role | Features |
|-------|------|----------|
| Left | Input | Textarea, line numbers, placeholder text |
| Right | Output | Read-only display, line numbers, auto-scroll |

**Interaction**:
- User pastes/types JSON in left panel
- Right panel updates in real-time with formatted output
- Both panels display synchronized 1-based line numbers
- Empty input → empty output
- Malformed JSON → best-effort formatted output (no error blocking)

## Tool: JSON Validator (`/json-validator`)

**Layout**: Single column with error summary below

| Area | Role | Features |
|------|------|----------|
| Input | Textarea | Line numbers, real-time validation |
| Status | Indicator | Green checkmark (valid) or red X (invalid) |
| Errors | List | Error messages with line:column references |

**Interaction**:
- User pastes/types JSON
- Validation runs on input change (debounced 300ms)
- Valid JSON: green success indicator
- Invalid JSON: error lines highlighted in red, error messages listed below
- Each error shows: line number, column number, descriptive message

## Tool: Text Diff (`/text-diff`)

**Layout**: Two-column split (50/50)

| Panel | Role | Features |
|-------|------|----------|
| Left | Original text | Textarea, line numbers |
| Right | Modified text | Textarea, line numbers |

**Interaction**:
- User enters text in both panels
- Differing lines are highlighted with underline styling
- Identical lines display normally (no markers)
- Scroll positions synchronized between panels
- Line endings normalized (CRLF → LF) before comparison

## Tool: Timestamp Converter (`/timestamp`)

**Layout**: Two conversion sections + live clock section

| Section | Input | Output |
|---------|-------|--------|
| Date → Timestamp | Date/time input (YYYY-MM-DD HH:mm:ss) | Unix timestamp (seconds) |
| Timestamp → Date | Numeric input (Unix seconds) | Formatted date string |
| Current Time | — | Live-updating timestamp + date (updates every second) |

**Interaction**:
- Enter a date → see corresponding timestamp
- Enter a timestamp → see corresponding date
- Invalid input → clear error message
- Current timestamp updates automatically every second
