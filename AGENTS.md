# AGENTS.md - Agentic Engineering Workshop

# Agentic Workflow Protocols
# 0. from time to time give me suggestions of how to improve AGENTS.md and the overall agentic workflow. I want to make this a living document that evolves with our needs.

## 1. Plan-First Mandate

- **NEVER** modify code or create files without an approved plan.
- For every task, first analyze the codebase and create/update:
  - `./specs/<timestamp>-<current-topic>`: Technical source of truth (architecture, data models, logic).
  - `./plans/<timestamp>-<current-topic>`: Step-by-step implementation checklist.
- Ask for user confirmation after presenting the plan.
- If a task fails 3 times, stop and ask for a new strategy or more context.

## 2. Language & Artifacts

- **Input**: You may receive prompts in German or English.
- **Output**: All technical artifacts (code, comments, specs, plans, commits) MUST be in **English**.
- **Communication**: Respond to the user in the language they used.

## 3. Post-Implementation Sync

- After every feature, verify implementation against `./specs/<timestamp>-<current-topic>`.
- Update `./specs/<timestamp>-<current-topic>` to reflect any "on-the-fly" changes.
- Summarize what was done and suggest the next logical step.

---

## Project Overview

- **Type**: Next.js 16 web application
- **Framework**: React 19 with App Router
- **Language**: TypeScript (strict mode enabled)
- **Styling**: Tailwind CSS v4
- **Linting**: ESLint 9 (flat config)
- **Package Manager**: npm

---

## Build, Lint, and Test Commands

### Development

```bash
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Build production bundle
npm run start     # Start production server
```

### Linting & Type Checking

```bash
npm run lint              # Run ESLint on entire codebase
npx eslint file.ts        # Lint specific file
npx eslint --fix .        # Auto-fix ESLint issues
npx tsc --noEmit          # TypeScript type checking
```

### Testing

> **Note**: No test framework is configured. When adding tests, use **Vitest**.

```bash
npx vitest run path/to/test.spec.ts   # Run single test file
npx vitest run                        # Run all tests
npx vitest --watch                    # Watch mode
```

---

## Code Style Guidelines

### TypeScript

- Use **strict TypeScript** - avoid `any`, use explicit types
- Prefer **type imports** for Next.js types:
  ```typescript
  import type { Metadata } from "next";
  import type { ReactNode } from "react";
  ```
- Use **interface** for object shapes, **type** for unions/intersections
- Avoid non-null assertions (`!`) - handle null/undefined explicitly
- Enable strict null checks behavior

```typescript
// Good
interface User {
  id: string;
  name: string;
  email?: string;
}

// Avoid
const value: any = getValue();
```

### Imports

- Use **absolute imports** via `@/*` alias (e.g., `@/components/Header`)
- Group imports in order:
  1. Node.js built-ins
  2. External packages (next, react)
  3. Internal modules (`@/*` aliases)
  4. Relative imports

```typescript
import Image from "next/image";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Button } from "@/components/Button";
import "./globals.css";
```

### File Naming

| Type                | Convention         | Example                    |
| ------------------- | ------------------ | -------------------------- |
| Components          | PascalCase.tsx     | `UserProfile.tsx`          |
| Utilities/hooks     | camelCase.ts       | `useAuth.ts`, `format.ts`  |
| Config files        | kebab-case.*       | `next.config.ts`           |
| App Router pages    | page.tsx           | `app/page.tsx`             |
| App Router layouts  | layout.tsx         | `app/layout.tsx`           |
| App Router errors   | error.tsx          | `app/error.tsx`            |

### Component Structure

- Use **default exports** for page components
- Prefer **Server Components** by default (no "use client" unless necessary)
- Extract client components to separate files

```typescript
// Server Component (default - preferred)
export default function Home() {
  return <h1>Hello</h1>;
}

// Client Component (when hooks/interactivity needed)
"use client";
export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

### Styling (Tailwind CSS v4)

- Use Tailwind utility classes in JSX
- Dark mode via `dark:` prefix
- CSS imports use `@import "tailwindcss"`:
  ```css
  @import "tailwindcss";
  ```
- Theme variables in `:root` and `@theme inline`

```tsx
<div className="flex items-center justify-center dark:bg-black">
  <h1 className="text-2xl font-semibold">Title</h1>
</div>
```

### Error Handling

- Use try/catch for async operations
- Return fallback UI for error states
- Use Next.js error.tsx conventions

```typescript
try {
  const data = await fetchData();
  return <Content data={data} />;
} catch (error) {
  console.error("Fetch failed:", error);
  return <ErrorFallback error={error} />;
}
```

### Path Aliases

Configured in `tsconfig.json`:

```json
"paths": {
  "@/*": ["./*"]
}
```

Usage:

```typescript
import { Button } from "@/components/Button";
import styles from "@/styles/globals.css";
```

---

## Code Review Checklist

Before marking work complete:

- [ ] `npm run lint` - no ESLint errors
- [ ] `npm run build` - production build succeeds
- [ ] `npx tsc --noEmit` - TypeScript compiles without errors
- [ ] Components are properly typed (no implicit `any`)
- [ ] No commented-out code or leftover debug statements
- [ ] Dark mode styling works if applicable
- [ ] Server/Client component boundaries are correct

---

## UI Development Workflow

### Mock-First Strategy

For all UI features, **create mockups/screenshot previews before implementation**:

1. **Create Mock** → Build interactive HTML/CSS mockup of the UI
2. **Save Screenshot** → Take screenshot, save to `./screenshots/<feature>-<variant>.png`
3. **User Review** → Show screenshots, get user approval
4. **Implement** → Only after approval, implement the actual component

### Screenshot Storage

- Location: `./screenshots/`
- Naming: `<feature>-<variant>.png` (e.g., `inventory-list.png`, `add-item-modal.png`)
- Format: PNG screenshots of UI mockups or implemented features

### Mock Tools

Use static HTML/CSS or simple React for mocks:
```bash
# Start local server for mock viewing
npx serve ./screenshots
# Or use Python
python3 -m http.server 8000 -d ./screenshots
```

---

## Architecture Notes

### App Router Conventions

| File           | Purpose                    |
| -------------- | -------------------------- |
| layout.tsx     | Root layout with fonts/metadata |
| page.tsx       | Route page                 |
| error.tsx      | Error boundary             |
| loading.tsx    | Loading state (Suspense)   |
| not-found.tsx  | 404 page                   |

### Font Loading

```typescript
import { Geist } from "next/font/google";
const geistSans = Geist({ subsets: ["latin"] });
```

### Image Optimization

```typescript
import Image from "next/image";
<Image src="/logo.svg" alt="Logo" width={100} height={20} />
```
