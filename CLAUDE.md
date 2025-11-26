# CLAUDE.md - AI Assistant Guide for Menusys

This document provides essential context for AI assistants working with the Menusys codebase.

## Project Overview

**Menusys** is a digital menu generator for restaurants built with the T3 stack. It allows restaurant owners to create, manage, and share digital menus with QR codes.

- **Website**: https://menusys.com
- **Stack**: Next.js 13 + TypeScript + tRPC + Prisma + Mantine UI
- **License**: MIT

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 13.1.2 (Pages Router) |
| Language | TypeScript 4.9.4 (strict mode) |
| API | tRPC 10.8.1 (type-safe RPC) |
| Database | PostgreSQL via Prisma 5.1.1 |
| Auth | NextAuth.js 4.18.7 (Google, GitHub) |
| UI | Mantine 5.10.0 + Emotion |
| 3D Graphics | Three.js + React Three Fiber |
| Image Storage | ImageKit (CDN + optimization) |
| Testing | Playwright (E2E) |

## Project Structure

```
/src
├── /components        # React components (40+ files in 19 directories)
│   ├── /AnimatedBackground   # 3D hero background
│   ├── /AppShell             # Main layout wrapper
│   ├── /EditMenu             # Menu editing (Categories, Menus, MenuItems)
│   ├── /Forms                # Form components (Restaurant, Menu, Category, MenuItem, Banner)
│   ├── /LandingSections      # Hero, Features, Steps, Pricing, ContactUs
│   └── /RestaurantMenu       # Public menu viewing
├── /pages             # Next.js pages (file-based routing)
│   ├── /api           # API routes (health, trpc, auth)
│   ├── /auth          # Auth pages (signin)
│   └── /restaurant    # Restaurant management pages
├── /server            # Backend logic
│   ├── /api/routers   # tRPC routers (restaurant, menu, category, menuItem)
│   ├── auth.ts        # NextAuth configuration
│   ├── db.ts          # Prisma client singleton
│   └── imageUtil.ts   # Image processing (blurhash, color extraction)
├── /utils             # Client utilities
│   ├── api.ts         # tRPC client hooks
│   ├── helpers.tsx    # Helper functions, toast notifications
│   └── validators.ts  # Zod validation schemas
├── /styles            # Mantine theme + global styles
├── /types             # TypeScript type definitions
├── /env               # Environment variable validation (Zod)
└── /lang              # i18n (en.json)
```

## Key Commands

```bash
# Development
npm run dev           # Start dev server with HMR
npm run build         # Production build
npm run start         # Start production server

# Database
npx prisma db push    # Sync schema to database
npx prisma studio     # Open Prisma GUI

# Code Quality
npm run lint          # Run ESLint
npm run lint:fix      # Fix linting issues
npm run tsc           # TypeScript type checking
npm run format-rest   # Format JSON, MD, CSS, YML files

# Testing
npm run test:e2e      # Run Playwright E2E tests
```

## Code Style & Conventions

### ESLint Configuration
- **Config**: Airbnb + TypeScript + Prettier
- **Max lines per file**: 300
- **Print width**: 120 characters
- **Tab width**: 4 spaces
- **Import sorting**: Alphabetical, grouped by type

### Component Conventions
- Use **arrow functions** for all components
- Use **TypeScript interfaces** for props (sorted keys)
- Place component files in appropriate subdirectory under `/components`
- Keep components under 300 lines; split if larger

### Naming Conventions
- **Components**: PascalCase (`RestaurantForm.tsx`)
- **Utilities**: camelCase (`helpers.tsx`)
- **Types**: PascalCase with descriptive names
- **API Routers**: `[entity].router.ts`

### Import Order
1. External packages (React first)
2. Type imports
3. Internal modules (`@src/**`)
4. Parent/sibling/index imports

### TypeScript Rules
- No `any` types
- Use `_` prefix for intentionally unused variables
- Prefer `type` imports for type-only imports
- All exports should have proper typing

## Architecture Patterns

### tRPC API Structure
Routes are defined in `/src/server/api/routers/`:
- `restaurant.router.ts` - CRUD for restaurants, banners
- `menu.router.ts` - CRUD for menus, reordering
- `category.router.ts` - CRUD for categories, reordering
- `menuItem.router.ts` - CRUD for menu items, reordering

All routers use Zod for input validation and are aggregated in `/src/server/api/root.ts`.

### Database Schema (Prisma)
```
Restaurant (1) ─── (N) Menu (1) ─── (N) Category (1) ─── (N) MenuItem
     │                                                         │
     └── Image (1:1)                                          └── Image (1:1)
     └── Banners (1:N)
```

Key patterns:
- Multi-tenant: `userId` in all models for isolation
- Soft positioning: `position` field for ordering
- Image metadata: `blurHash`, `color` for placeholders

### Authentication
- NextAuth.js with Google and GitHub providers
- Session-based authentication
- User ID stored in session token
- Test user login available for E2E testing

### Image Processing Pipeline
1. Client-side compression (`browser-image-compression`)
2. Upload to ImageKit (CDN)
3. Generate blurhash placeholder
4. Extract dominant color
5. Store metadata in database

## Environment Variables

Required variables (see `.env.example`):
```
DATABASE_URL              # PostgreSQL connection string
NEXTAUTH_URL              # App URL for auth callbacks
NEXTAUTH_SECRET           # Auth encryption secret
GOOGLE_CLIENT_ID          # Google OAuth
GOOGLE_CLIENT_SECRET
GITHUB_CLIENT_ID          # GitHub OAuth
GITHUB_CLIENT_SECRET
IMAGEKIT_PUBLIC_KEY       # ImageKit credentials
IMAGEKIT_PRIVATE_KEY
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
```

Optional limits:
```
NEXT_PUBLIC_MAX_RESTAURANTS_PER_USER  # Default: unlimited
NEXT_PUBLIC_MAX_MENUS_PER_USER
NEXT_PUBLIC_MAX_CATEGORIES_PER_USER
NEXT_PUBLIC_MAX_MENUITEMS_PER_USER
NEXT_PUBLIC_MAX_BANNERS_PER_USER
```

## Testing

### Playwright E2E Tests
Location: `/tests/`
- `health-check.spec.ts` - API health verification
- `dashboard.spec.ts` - Full user workflow (restaurant, menu, category, item CRUD)
- `static-pages.spec.ts` - Landing page visual regression

Run tests:
```bash
# Requires TEST_MENUSYS_USER_LOGIN_KEY and TEST_MENUSYS_BASE_URL in .env
npm run test:e2e
```

Test images are in `/tests/sample-images/`.

## Common Development Tasks

### Adding a New API Endpoint
1. Create/modify router in `/src/server/api/routers/`
2. Add Zod schema in `/src/utils/validators.ts`
3. Export from `/src/server/api/root.ts`
4. Use via `api.[router].[procedure].useQuery/useMutation()` in components

### Adding a New Page
1. Create file in `/src/pages/`
2. Use `AppShell` component for layout
3. Add SEO with `next-seo`
4. Implement data fetching with tRPC hooks

### Adding a New Component
1. Create directory in `/src/components/[ComponentName]/`
2. Create `[ComponentName].tsx` with arrow function
3. Export from `index.ts` if needed
4. Keep under 300 lines

### Modifying Database Schema
1. Edit `/prisma/schema.prisma`
2. Run `npx prisma db push` (dev) or create migration
3. Run `npx prisma generate` to update client

## Important Files

| File | Purpose |
|------|---------|
| `/src/server/api/root.ts` | tRPC router aggregation |
| `/src/server/api/trpc.ts` | tRPC context and procedures |
| `/src/utils/api.ts` | tRPC client setup |
| `/src/utils/validators.ts` | Zod validation schemas |
| `/src/styles/theme.ts` | Mantine theme configuration |
| `/prisma/schema.prisma` | Database schema |
| `/src/env/schema.mjs` | Environment variable validation |
| `/src/pages/_app.tsx` | App root with providers |

## Docker Deployment

```bash
# Quick start
cp .env.example .env
# Edit .env with your values
docker compose up

# Build locally
docker build -t menusys .
```

The app runs on `http://127.0.0.1:3000`.

## CI/CD Workflows

- **checks.yml** - Lint and TypeScript checks on push
- **tests.yml** - Playwright E2E tests on main/PRs
- **docker-image.yml** - Docker image builds
- **dependency-review.yml** - Dependency security review

## Tips for AI Assistants

1. **Always read files before editing** - Understand existing patterns first
2. **Follow existing code style** - Match import order, component structure, naming
3. **Use tRPC for all API calls** - Never create raw API routes
4. **Validate with Zod** - Add schemas in `validators.ts` for new inputs
5. **Keep files under 300 lines** - Split components if they grow too large
6. **Test changes** - Run `npm run lint` and `npm run tsc` before committing
7. **Check multi-tenant isolation** - Always include `userId` in queries
8. **Image uploads go through ImageKit** - Use existing `imageUtil.ts` patterns
9. **Use Mantine components** - Leverage existing UI component library
10. **Sort imports and object keys** - ESLint enforces alphabetical ordering
