# HackGallery - Code Architecture

A full-stack TypeScript web application for submitting and browsing hackathon projects.

---

## High-Level Architecture

```
+-----------------------------------------------------+
|                     CLIENT (React)                   |
|  +-----------+  +------------+  +-----------------+  |
|  |   Pages   |  | Components |  |  Hooks (React   |  |
|  | (wouter)  |  | (shadcn/ui)|  |  Query + Zod)   |  |
|  +-----------+  +------------+  +-----------------+  |
|        |              |                |              |
|        +--------------+----------------+              |
|                       |                               |
+-----------------------------------------------------+
                        | HTTP (fetch)
                        v
+-----------------------------------------------------+
|                 SHARED LAYER                         |
|  +------------------+  +-------------------------+  |
|  | schema.ts        |  | routes.ts               |  |
|  | (Drizzle + Zod)  |  | (API contracts + types) |  |
|  +------------------+  +-------------------------+  |
+-----------------------------------------------------+
                        |
                        v
+-----------------------------------------------------+
|                   SERVER (Express)                   |
|  +-----------+  +------------+  +-----------------+  |
|  | index.ts  |  | routes.ts  |  |  storage.ts     |  |
|  | (entry +  |  | (API       |  |  (IStorage      |  |
|  | middleware)|  |  handlers) |  |   interface)    |  |
|  +-----------+  +------------+  +-----------------+  |
|                                        |             |
+-----------------------------------------------------+
                                         |
                                         v
                              +--------------------+
                              |   PostgreSQL       |
                              |   (Drizzle ORM)    |
                              +--------------------+
```

---

## Directory Structure

```
Hackathon-Hub/
|-- client/                    # Frontend application
|   |-- src/
|   |   |-- pages/             # Route-level page components
|   |   |   |-- Home.tsx       # Gallery view (project grid)
|   |   |   |-- SubmitProject.tsx  # Project submission form
|   |   |   |-- ProjectDetails.tsx # Single project view
|   |   |   +-- not-found.tsx  # 404 page
|   |   |-- components/        # Reusable UI components
|   |   |   |-- Hero.tsx       # Landing hero section
|   |   |   |-- Navbar.tsx     # Navigation bar
|   |   |   |-- ProjectCard.tsx # Project card for grid
|   |   |   +-- ui/            # shadcn/ui primitives (50+ components)
|   |   |-- hooks/
|   |   |   +-- use-projects.ts # React Query hooks for project API
|   |   |-- lib/
|   |   |   |-- queryClient.ts # React Query client config
|   |   |   +-- utils.ts       # Utility functions (cn helper)
|   |   |-- App.tsx            # Root component + router
|   |   |-- main.tsx           # React DOM entry point
|   |   +-- index.css          # Global styles + Tailwind
|   +-- index.html             # HTML shell
|
|-- server/                    # Backend application
|   |-- index.ts               # Express app setup, middleware, server start
|   |-- routes.ts              # API route handlers + seed data
|   |-- storage.ts             # Database access layer (IStorage interface)
|   |-- db.ts                  # PostgreSQL connection (Drizzle + pg Pool)
|   |-- vite.ts                # Vite dev server integration
|   +-- static.ts              # Static file serving (production)
|
|-- shared/                    # Code shared between client and server
|   |-- schema.ts              # Database schema (Drizzle) + validation (Zod)
|   +-- routes.ts              # API contract definitions + type exports
|
|-- migrations/                # Drizzle database migrations
|-- script/
|   +-- build.ts               # Production build script (esbuild + Vite)
|
|-- package.json               # Dependencies and scripts
|-- tsconfig.json              # TypeScript config (path aliases)
|-- vite.config.ts             # Vite build config
|-- tailwind.config.ts         # Tailwind CSS theme config
|-- drizzle.config.ts          # Drizzle ORM config
+-- components.json            # shadcn/ui config
```

---

## Layer Responsibilities

### 1. Shared Layer (`shared/`)

The shared layer is the **single source of truth** for types and validation, imported by both client and server.

| File | Purpose |
|------|---------|
| `schema.ts` | Defines the `projects` database table via Drizzle ORM. Generates Zod validation schemas (`insertProjectSchema`) and TypeScript types (`Project`, `InsertProject`). |
| `routes.ts` | Declares the API contract: method, path, input schema, and response schemas for each endpoint. Exports helper types (`ProjectInput`, `ProjectResponse`) and `buildUrl()` for URL parameter interpolation. |

**Key pattern:** The API contract in `shared/routes.ts` is referenced by both the server (to register handlers) and the client (to make type-safe requests). This ensures request/response shapes stay in sync without code generation.

### 2. Server Layer (`server/`)

| File | Purpose |
|------|---------|
| `index.ts` | Creates the Express app and HTTP server. Configures middleware (JSON body parsing, URL encoding, request logging). Starts the server on `PORT` (default 5000). Delegates to Vite dev server or static file serving based on `NODE_ENV`. |
| `routes.ts` | Registers API route handlers using paths from the shared API contract. Validates input with Zod, delegates to `storage`, and returns typed responses. Contains a `seedDatabase()` function that populates sample data on first run. |
| `storage.ts` | Defines the `IStorage` interface and its `DatabaseStorage` implementation. Provides `getProjects()`, `getProject(id)`, and `createProject(data)` methods. Abstracts all database access behind the interface. |
| `db.ts` | Creates a PostgreSQL connection pool and Drizzle ORM instance. Requires `DATABASE_URL` environment variable. |
| `vite.ts` | Sets up Vite as middleware for hot module replacement during development. |
| `static.ts` | Serves the pre-built client bundle in production. |

### 3. Client Layer (`client/`)

| File | Purpose |
|------|---------|
| `App.tsx` | Root component. Wraps the app in `QueryClientProvider` and `TooltipProvider`. Defines routes via wouter's `Switch`/`Route`. |
| `pages/Home.tsx` | Displays a hero section and a responsive grid of project cards. Uses `useProjects()` hook. |
| `pages/SubmitProject.tsx` | Multi-field form for project submission. Uses React Hook Form with Zod resolver for validation. Calls `useCreateProject()` mutation on submit. |
| `pages/ProjectDetails.tsx` | Displays a single project's full details. Uses `useProject(id)` hook. |
| `hooks/use-projects.ts` | Three React Query hooks: `useProjects()` (list), `useProject(id)` (detail), `useCreateProject()` (mutation). All hooks reference the shared API contract for paths, methods, and response parsing. |
| `lib/queryClient.ts` | Configures the React Query client with default options. |
| `components/` | Reusable UI: `Navbar`, `Hero`, `ProjectCard`, plus 50+ shadcn/ui primitives in `ui/`. |

---

## Data Flow

### Read Flow (GET /api/projects)

```
User visits "/"
      |
      v
Home.tsx renders
      |
      v
useProjects() hook fires
      |
      v
fetch(api.projects.list.path)  -->  GET /api/projects
                                          |
                                          v
                                    routes.ts handler
                                          |
                                          v
                                    storage.getProjects()
                                          |
                                          v
                                    Drizzle: db.select().from(projects)
                                          |
                                          v
                                    PostgreSQL returns rows
                                          |
                                          v
                                    JSON response <-- validated by Zod on client
                                          |
                                          v
                                    React Query caches data
                                          |
                                          v
                                    ProjectCard grid renders
```

### Write Flow (POST /api/projects)

```
User fills form on "/submit"
      |
      v
React Hook Form validates via Zod (insertProjectSchema)
      |
      v
useCreateProject() mutation fires
      |
      v
fetch(api.projects.create.path, { method: "POST", body })
      |                                      |
      v                                      v
Client-side Zod validation          Server routes.ts handler
                                          |
                                          v
                                    api.projects.create.input.parse(req.body)
                                          |
                                          v
                                    storage.createProject(validatedInput)
                                          |
                                          v
                                    Drizzle: db.insert(projects).values().returning()
                                          |
                                          v
                                    201 response with created project
                                          |
                                          v
                                    Client invalidates project list cache
                                          |
                                          v
                                    Auto-redirect to "/" with toast notification
```

---

## Database Schema

```
+------------------------------------------+
|               projects                    |
+------------------------------------------+
| id           | SERIAL PRIMARY KEY        |
| title        | TEXT NOT NULL              |
| description  | TEXT NOT NULL              |
| team_name    | TEXT NOT NULL              |
| repository_url | TEXT (nullable)         |
| demo_url     | TEXT (nullable)           |
| image_url    | TEXT (nullable)           |
| created_at   | TIMESTAMP DEFAULT now()   |
+------------------------------------------+
```

---

## API Endpoints

| Method | Path | Input | Success | Error |
|--------|------|-------|---------|-------|
| `GET` | `/api/projects` | -- | `200`: `Project[]` | -- |
| `GET` | `/api/projects/:id` | Path: `id` (number) | `200`: `Project` | `404`: `{ message }` |
| `POST` | `/api/projects` | Body: `InsertProject` (Zod-validated) | `201`: `Project` | `400`: `{ message, field? }` |

---

## Key Design Patterns

### Type-Safe API Contract
The `shared/routes.ts` file acts as a contract between client and server. Both sides reference the same route definitions, ensuring paths, HTTP methods, input schemas, and response shapes are always consistent.

### Storage Interface Abstraction
`server/storage.ts` defines an `IStorage` interface. The concrete `DatabaseStorage` class implements it with Drizzle ORM. This separation allows swapping the storage backend (e.g., in-memory for testing) without changing route handlers.

### Validation at Every Boundary
- **Client form:** React Hook Form + Zod resolver validates before submission
- **Client hook:** Zod parses API responses before they enter React Query cache
- **Server handler:** Zod parses request body before database write

### Shared Schema as Single Source of Truth
The Drizzle table definition in `shared/schema.ts` generates both the database schema and Zod validation schemas (via `drizzle-zod`). TypeScript types (`Project`, `InsertProject`) are inferred from these schemas. No manual type duplication.

---

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + TypeScript | UI framework |
| Routing | wouter | Client-side routing |
| Styling | Tailwind CSS + shadcn/ui | Utility-first CSS + component library |
| Forms | React Hook Form + Zod | Form state + validation |
| Data Fetching | React Query | Server state management + caching |
| Animation | Framer Motion | Page transitions + UI animations |
| Backend | Express 5 | HTTP server |
| ORM | Drizzle ORM | Type-safe database queries |
| Database | PostgreSQL | Persistent storage |
| Validation | Zod | Runtime type checking (shared) |
| Build | Vite (client) + esbuild (server) | Bundling + HMR |
| Language | TypeScript 5.6 | End-to-end type safety |

---

## Build & Run

```bash
# Development (HMR enabled)
npm run dev

# Production build
npm run build      # Outputs: dist/public (client) + dist/index.cjs (server)
npm start          # Runs production server

# Type checking
npm run check

# Database schema push
npm run db:push
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `PORT` | No | Server port (default: 5000) |
| `NODE_ENV` | No | `development` or `production` |
