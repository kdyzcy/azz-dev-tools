# Quickstart: Developer Tools Website

**Date**: 2026-06-27
**Feature**: Developer Tools Website (001-dev-tools-website)

## Prerequisites

- Node.js 18+ and npm 9+
- Docker (for deployment build)

## Development Setup

```bash
# Install dependencies
npm install

# Start dev server (hot reload at http://localhost:5173)
npm run dev

# Run unit tests
npm run test

# Type check
npm run type-check

# Lint
npm run lint
```

## Build

```bash
# Production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

## Docker Deployment

```bash
# Build image
docker build -t azz-dev-tools .

# Run container
docker run -p 8080:80 azz-dev-tools

# Access at http://localhost:8080
```

## Project Structure

```
src/
├── main.ts              # Entry point
├── App.vue              # Root component (layout shell)
├── router/index.ts      # Route definitions
├── components/          # Reusable UI components
│   ├── AppLayout.vue    # Sidebar + content layout
│   ├── NavMenu.vue      # Navigation menu
│   ├── LineNumbers.vue  # Line number gutter
│   └── CodePanel.vue    # Text area with line numbers
├── views/               # Tool page components
│   ├── JsonFormatter.vue
│   ├── JsonValidator.vue
│   ├── TextDiff.vue
│   └── TimestampConverter.vue
├── composables/         # Business logic
│   ├── useJsonFormat.ts
│   ├── useJsonValidate.ts
│   ├── useTextDiff.ts
│   └── useTimestamp.ts
└── types/index.ts       # TypeScript interfaces
```

## Routes

| Path | Tool |
|------|------|
| `/json-formatter` | JSON 格式化 (default) |
| `/json-validator` | JSON 检查 |
| `/text-diff` | 文本对照 |
| `/timestamp` | 时间戳转换 |
