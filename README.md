# Atod Posts Dashboard

A responsive, accessible Next.js (App Router + TypeScript) dashboard built with Tailwind CSS, TanStack Query, Axios, Formik, and Yup for managing posts against the JSONPlaceholder API.

## Tech Stack

- **Framework:** Next.js 16 (App Router) with React 19 & TypeScript (`strict: true`, zero `any`)
- **Styling:** Tailwind CSS v4 with light/dark theme toggle
- **Data Fetching & Cache:** TanStack React Query v5 + shared Axios instance
- **Forms & Validation:** Formik + Yup
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library + jsdom

## Getting Started

### Prerequisites

- Node.js 20+
- `pnpm` (recommended) or `npm`

### Local Setup

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start local development server |
| `pnpm build` | Build production Next.js bundle |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint checks |
| `pnpm typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `pnpm test` | Run Vitest unit and component tests |

### Optional Environment Variable

By default, the app connects to `https://jsonplaceholder.typicode.com`. You can override this with:

```env
NEXT_PUBLIC_API_BASE_URL=https://jsonplaceholder.typicode.com
```

Only `https://` URLs are accepted by `resolveSafeApiBaseUrl`; non-HTTPS or malformed values fall back to the default origin.

## Features Implemented

### Core Requirements
- **Responsive Dashboard Layout:** Persistent desktop sidebar (`lg+`) with a collapsible mobile navigation drawer, keyboard `Escape` handling, and skip-to-content link.
- **Posts Table & Mobile Cards:** Fetches `GET /posts` via Axios and React Query. Renders ID, User ID, Title, and truncated Body preview in a semantic `<table>` on tablet/desktop and a dedicated card list on mobile (`< md`).
- **Loading, Error & Empty States:** Animated skeleton placeholders while loading, error alert with a Retry button on failure, and contextual empty states.
- **Client-Side Pagination:** Displays 10 posts per page with smart page controls and item range indicators.
- **Create Post Modal:** Accessible modal (`role="dialog"`, `aria-modal`, focus trap, `Escape` close, and focus restoration) powered by Formik + Yup:
  - **Title:** Required, 3–100 trimmed characters
  - **Body:** Required, minimum 10 trimmed characters
  - **User ID:** Required, whole number from 1 to 10
  - Disables submit button during in-flight requests, clears/closes on success, resets to page 1, and prepends the new post to the React Query cache.

### Bonus Features
- **Search & Filter:** Real-time title search and User ID (`1–10`) filter with instant pagination reset.
- **Post Details, Edit & Delete (`/posts/[id]`):** Dynamic route using `GET /posts/:id`, `PATCH /posts/:id` (reusing `PostFormModal`), and `DELETE /posts/:id` with delete confirmation modal.
- **Skeleton Loaders & Dark Mode:** Responsive table/card skeletons and persisted light/dark mode toggle.
- **Automated Test Suite:** Unit and integration tests covering Yup/Formik validation, API URL sanitization, pagination, loading/error/empty states, and React Query cache updates.

## Key Engineering & Security Decisions

1. **Preserving Client-Created Posts Across Tab Switches**
   - JSONPlaceholder does not persist `POST`, `PATCH`, or `DELETE` writes. By default, React Query refetches on window focus (`refetchOnWindowFocus: true`), which would overwrite the local cache and discard newly created posts when switching tabs. `QueryProvider` and the post queries configure `refetchOnWindowFocus: false` and a 5-minute `staleTime` to preserve session mutations cleanly.
2. **Preventing `id: 101` Collisions on Multiple Creations**
   - `POST /posts` on JSONPlaceholder always returns `id: 101`. `resolveUniquePostId` checks the cached post list and increments past the highest existing ID (`101`, `102`, ...) so creating multiple posts in one session never causes duplicate React keys or colliding `/posts/[id]` routes.
   - Similarly, `/posts/[id]` serves locally created posts (`id > 100`) from the React Query cache instead of failing with a 404 from JSONPlaceholder.
3. **Defense-in-Depth Security Controls**
   - `next.config.ts` disables `X-Powered-By` and configures `Content-Security-Policy` (restricting `connect-src` to `'self'` and the HTTPS API origin, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and `Strict-Transport-Security`.
   - External API payloads are validated at runtime (`isPost` / `assertPostArray`) in `src/lib/api/posts.ts` before entering React state or cache, and user-visible errors are normalized in `getApiErrorMessage` without exposing raw internal error objects.
4. **Reusable Formik Modal**
   - `PostFormModal` is parameterized (`mode="create" | "edit"`) to avoid duplicating Formik/Yup configuration between post creation and editing.

## Project Structure

```text
src/
├── app/
│   ├── layout.tsx              # Root layout + QueryProvider
│   ├── page.tsx                # Main dashboard route
│   └── posts/[id]/page.tsx     # Post detail, edit, and delete route
├── components/
│   ├── layout/DashboardShell.tsx
│   ├── posts/
│   │   ├── Pagination.tsx
│   │   ├── PostDetailView.tsx
│   │   ├── PostFormModal.tsx
│   │   ├── PostsDashboard.tsx
│   │   ├── PostsStats.tsx
│   │   ├── PostsTable.tsx
│   │   ├── PostsTableSkeleton.tsx
│   │   └── PostsToolbar.tsx
│   ├── providers/QueryProvider.tsx
│   └── ui/                     # Reusable Button, Input, Textarea, Select, Modal, StatusBanner, ThemeToggle
├── hooks/usePosts.ts           # React Query hooks & cache mutation logic
├── lib/
│   ├── api/client.ts           # Shared Axios instance + error normalization
│   ├── api/posts.ts            # Typed & runtime-validated API functions
│   ├── utils/cn.ts             # Class name & text truncation helpers
│   └── validation/post.ts      # Shared Yup validation schema & payload mapper
└── types/post.ts               # Strict TypeScript interfaces
```

## What I Would Improve With More Time

- **End-to-End Tests (Playwright):** Add full browser E2E tests covering keyboard-only navigation, mobile drawer behavior, and live route transitions.
- **Nonce-Based Strict CSP:** Generate per-request CSP nonces via Next.js proxy/middleware to remove `'unsafe-inline'` from `script-src` in production.
- **Optimistic Updates with Rollback:** Add optimistic cache updates (`onMutate` / `onError` rollback) for edits and deletes when backed by a persistent API.
- **Server-Driven Pagination & Sorting:** Move filtering, sorting, and pagination to query parameters backed by server endpoints when working with larger datasets.
