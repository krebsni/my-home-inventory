# AGENTS.md - Agentic Engineering Workshop

# Agentic Workflow Protocols (IMPORTANT)

## 1. The "Plan-First" Mandate

- **NEVER** modify code or create files without an approved plan.
- For every task, first analyze the codebase and create/update:
  - `SPEC.md`: The technical source of truth (Architecture, Data Models, Logic).
  - `PLAN.md`: A step-by-step implementation checklist.
- Ask for user confirmation after presenting the plan.

## 2. Language & Artifacts

- **Input**: You may receive prompts in German or English.
- **Output**: All technical artifacts (code, comments, `SPEC.md`, `PLAN.md`, commit messages) MUST be in **English**.
- **Communication**: Respond to the user in the language they used.

## 3. Context & Precision

- If you are unsure about a file's content, ask the user to add it to the context (e.g., via `@` or `/add`).
- Be "terse" (kurzgefasst) in chat, but "verbose" (ausführlich) in documentation.
- If a task fails 3 times, stop and ask for a new strategy or more context.

## 4. Post-Implementation Sync

- After every feature, verify the implementation against the `SPEC.md`.
- Update the `SPEC.md` to reflect any "on-the-fly" changes made during coding.
- Summarize what was done and suggest the next logical step.

## Project Overview

- **Type**: Next.js 16 web application
- **Framework**: React 19 with App Router
- **Language**: TypeScript (strict mode enabled)
- **Styling**: Tailwind CSS v4
- **Linting**: ESLint 9 with next/core-web-vitals and next/typescript

---

## Build, Lint, and Test Commands

### Development

```bash
npm run dev       # Start development server at http://localhost:3000
npm run build     # Build production bundle
npm run start     # Start production server
```

### Linting

```bash
npm run lint      # Run ESLint on entire codebase
```

To lint specific files:

```bash
npx eslint app/page.tsx
npx eslint --fix app/**/*.tsx
```

### Testing

> **Note**: No test framework is currently configured. When adding tests, prefer Vitest for this project.

To run a single test (once configured):

```bash
npx vitest run src/path/to/test.spec.ts
```

---

## Code Style Guidelines

### TypeScript

- Use **strict TypeScript** - avoid `any`, use explicit types
- Prefer **type imports** for Next.js types: `import type { Metadata } from "next"`
- Use **interface** for object shapes, **type** for unions/intersections
- Avoid non-null assertions (`!`) - handle null explicitly

```typescript
// Good
export default function Home() { ... }
export const metadata: Metadata = { ... }

// Avoid
const value: any = getValue();
```

### Imports

- **Absolute imports** via `@/*` alias (e.g., `@/components/Header`)
- Group imports: external packages → internal modules → relative imports
- Use ES modules with `import`/`export`

```typescript
import Image from "next/image";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `UserProfile.tsx`)
- Utilities/hooks: `camelCase.ts` (e.g., `useAuth.ts`)
- Config files: `kebab-case.*` (e.g., `next.config.ts`)
- App Router files: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`

### Component Structure

- Use **default exports** for page components
- Prefer **Server Components** (no "use client" unless necessary)
- Extract client components to separate files with `"use client"` directive

```typescript
// Server Component (default)
export default function Home() { ... }

// Client Component
"use client";
export function Counter() { ... }
```

### Styling (Tailwind CSS v4)

- Use Tailwind utility classes in JSX
- Dark mode via `dark:` prefix
- Use `@import "tailwindcss"` in CSS files
- Define theme variables in `:root` and `@theme inline`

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

Use `@/` to reference from root:

```typescript
import { Button } from "@/components/Button";
import styles from "@/styles/globals.css";
```

---

## Code Review Checklist

Before submitting changes:

- [ ] Run `npm run lint` - no ESLint errors
- [ ] Run `npm run build` - production build succeeds
- [ ] TypeScript compiles without errors (`npx tsc --noEmit`)
- [ ] Components are properly typed
- [ ] No commented-out code or TODO comments (unless addressing a TODO)
- [ ] Dark mode styling works if applicable

---

## Architecture Notes

### App Router Conventions

| File              | Purpose                   |
| ----------------- | ------------------------- |
| `app/layout.tsx`  | Root layout with metadata |
| `app/page.tsx`    | Home page                 |
| `app/globals.css` | Global styles             |
| `app/error.tsx`   | Error boundary            |
| `app/loading.tsx` | Loading state             |

### Font Loading

Use `next/font/google` for optimized fonts:

```typescript
import { Geist } from "next/font/google";
const geistSans = Geist({ subsets: ["latin"] });
```

### Image Optimization

Use `next/image` for automatic optimization:

```typescript
import Image from "next/image";
<Image src="/logo.svg" alt="Logo" width={100} height={20} />
```
