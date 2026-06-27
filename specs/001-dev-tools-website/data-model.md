# Data Model: Developer Tools Website

**Date**: 2026-06-27
**Feature**: Developer Tools Website (001-dev-tools-website)

## Overview

This is a purely client-side application with no persistent data. The "data model" describes the in-memory structures used by each tool's composable logic.

## Entities

### Tool (Navigation)

Represents a tool available in the navigation menu.

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique identifier (e.g., `json-formatter`) |
| name | string | Display name (e.g., "JSON 格式化") |
| route | string | Route path (e.g., `/json-formatter`) |
| icon | string | Icon identifier or emoji |

**Instances**:
- `json-formatter` — JSON 格式化
- `json-validator` — JSON 检查
- `text-diff` — 文本对照
- `timestamp` — 时间戳

### FormatResult (JSON Formatter)

Output of the JSON formatting composable.

| Field | Type | Description |
|-------|------|-------------|
| formatted | string | Formatted JSON string |
| lines | string[] | Formatted string split into lines |
| lineCount | number | Number of lines |
| isValid | boolean | Whether the input was valid JSON |
| error | string \| null | Error message if parsing failed (best-effort applied) |

### ValidationResult (JSON Validator)

Output of the JSON validation composable.

| Field | Type | Description |
|-------|------|-------------|
| isValid | boolean | Whether the JSON is syntactically valid |
| errors | ValidationError[] | List of detected errors (empty if valid) |

### ValidationError

| Field | Type | Description |
|-------|------|-------------|
| line | number | 1-based line number where error occurred |
| column | number | 1-based column number |
| message | string | Human-readable error description |

### DiffResult (Text Diff)

Output of the text diff composable.

| Field | Type | Description |
|-------|------|-------------|
| lines | DiffLine[] | Array of diff results, one per output line |
| hasChanges | boolean | Whether any differences exist |

### DiffLine

| Field | Type | Description |
|-------|------|-------------|
| content | string | The text content of the line |
| status | `'equal' \| 'added' \| 'removed'` | Whether this line is unchanged, added, or removed |
| leftLineNum | number \| null | Line number in left panel (null if added) |
| rightLineNum | number \| null | Line number in right panel (null if removed) |

### TimestampResult (Timestamp Converter)

Output of the timestamp conversion composable.

| Field | Type | Description |
|-------|------|-------------|
| timestamp | number | Unix timestamp in seconds |
| dateString | string | Formatted date string (YYYY-MM-DD HH:mm:ss) |
| isValid | boolean | Whether the conversion succeeded |
| error | string \| null | Error message if conversion failed |

## Relationships

No entity relationships exist. Each tool operates independently with its own isolated data structures. There is no shared state between tools.
