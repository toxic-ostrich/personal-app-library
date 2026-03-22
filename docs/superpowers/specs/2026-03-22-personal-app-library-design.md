# Personal App Library — Design Spec

## Overview

A personal web application for cataloging and showcasing apps, CLI tools, and developer libraries. Intended for personal use and sharing with colleagues/friends — not a public portfolio. Includes a simple admin panel for managing entries without touching code.

## Goals

- Browse a clean, modern catalog of personal projects
- Add, edit, and delete entries through an admin UI
- Filter by type and tags
- Keep the stack simple and deployment-flexible
- Auth-ready architecture (auth deferred to a future version)

## Tech Stack

- **Framework:** Next.js (App Router)
- **Database:** SQLite via Drizzle ORM
- **Styling:** Tailwind CSS
- **Testing:** Vitest
- **Language:** TypeScript

## Architecture

A single Next.js application with two concerns:

- **Public site** — a read-only page listing apps in a filterable grid. Server components query the database directly.
- **Admin section** — `/admin` pages for CRUD operations. Calls API routes to mutate data. No auth for v1; route structure supports adding NextAuth.js later.

API routes (Next.js Route Handlers) serve as the backend. The SQLite database file lives alongside the app — no external database server required.

## Data Model

### `apps` table

| Column      | Type      | Notes                                |
|-------------|-----------|--------------------------------------|
| id          | text      | Primary key, generated via `crypto.randomUUID()` in app code |
| name        | string    | Required                             |
| description | text      | Required                             |
| type        | enum      | `web_app`, `cli_tool`, `library`     |
| link        | string    | Optional URL                         |
| imageUrl    | string    | Optional, path to uploaded screenshot|
| tags        | string    | JSON array stored as text             |
| status      | enum      | `active`, `archived`, `wip`          |
| createdAt   | timestamp | Auto-set on creation                 |
| updatedAt   | timestamp | Auto-updated on modification         |

### Image handling

Screenshots are uploaded to `public/uploads/` so Next.js serves them as static files at `/uploads/<filename>`. Accepted formats: PNG, JPEG, WebP. Maximum file size: 5 MB. When an app entry is deleted, its associated image file is also deleted. Can be swapped for S3/Cloudflare R2 in a future version.

### Tags

Tags are freeform text strings. The FilterBar dynamically discovers all existing tags by querying the database. Display labels for the `type` enum: `web_app` → "Web App", `cli_tool` → "CLI Tool", `library` → "Library".

### Default sort order

Apps are sorted by `createdAt` descending (newest first) on both the public page and admin list.

### Schema management

Use `drizzle-kit push` for schema syncing during development. Migrations can be adopted later if needed.

### Empty state

When no apps exist, the public page shows a simple "No apps yet" message. No seed data is included.

## Pages & Routes

### Public

- **`/`** — Home page. Grid of app cards (name, type badge, image thumbnail, status indicator, tags). Filterable by type and tags.

### Admin

- **`/admin`** — List view of all apps with edit/delete actions
- **`/admin/new`** — Form to create a new app entry (with image upload)
- **`/admin/[id]/edit`** — Form to edit an existing entry

### API Routes

- `GET /api/apps` — List all apps. Optional query params: `type` (single value), `tags` (comma-separated, OR logic), `status` (single value). Example: `/api/apps?type=cli_tool&tags=rust,go`
- `GET /api/apps/[id]` — Get a single app by ID
- `POST /api/apps` — Create a new app
- `PUT /api/apps/[id]` — Update an app
- `DELETE /api/apps/[id]` — Delete an app (also deletes associated image)
- `POST /api/upload` — Handle image upload (PNG/JPEG/WebP, max 5 MB)

## Components

- **AppCard** — Card component for the public grid
- **AppForm** — Reusable form for create/edit
- **FilterBar** — Type and tag filter controls
- **Layout / Navigation** — Shell with minimal nav (home, admin link)

## Styling & Look

- Tailwind CSS utility-first approach, no component library
- Dark/light mode via Tailwind `dark:` variant (respects system preference)
- Card-based grid layout with subtle shadows, rounded corners
- Monospace accents for CLI tool/library entries
- Responsive design (desktop and mobile)

## Error Handling

- API routes return standard HTTP status codes with JSON error messages
- Form validation on both client (immediate feedback) and server (API) side: name required (max 100 chars), description required (max 2000 chars), link must be a valid URL if provided
- Image upload validates file type (PNG/JPEG/WebP) and size (max 5 MB) before accepting
- Graceful fallback placeholder for missing images

## Testing

- Unit tests for API routes using Vitest
- Basic integration test for the CRUD flow
- No E2E tests for v1

## Future Considerations (out of scope for v1)

- Authentication via NextAuth.js for the admin section
- External image storage (S3/Cloudflare R2)
- Migration from SQLite to PostgreSQL if needed
- Blog or notes section
