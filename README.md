# React Supabase Boilerplate

A comprehensive full-stack React boilerplate with Supabase, featuring 4 fully implemented demo applications: Tasks, Prompts, Projects, and Content management.

## ✨ Features

- ⚡️ **TanStack Start** - SSR-first React framework
- 🗄️ **Supabase** - PostgreSQL database with real-time subscriptions
- 🔐 **Supabase Auth** - Complete authentication system
- 🎨 **Tailwind CSS v4** - Modern utility-first CSS
- 🧩 **Radix UI** - Headless UI components
- 📦 **Git Submodules** - Shared UI component library
- 🔥 **Hot Toast** - Beautiful toast notifications
- 🔍 **TypeScript** - Full type safety
- 🎯 **React Query** - Server state management

## 🚀 4 Demo Applications

### 1. Tasks (Fully Functional)
Complete task management with CRUD, priorities, statuses, due dates, and comments

### 2. Prompts (Minimal Implementation)
AI prompt library with favorites and usage tracking

### 3. Projects (Minimal Implementation)
Development project tracking with types, statuses, and priorities

### 4. Content (Minimal Implementation)
Social media content planning for multiple platforms

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase account

### Installation

```bash
# Clone with submodules
git clone --recurse-submodules [your-repo-url]
cd react-supabase

# Install dependencies
pnpm install
```

### Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Copy `.env.example` to `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SITE_URL=http://localhost:3000
```

3. Run the migration in Supabase SQL Editor:
   - Copy content from `supabase/migrations/20260107000000_initial_schema.sql`
   - Paste and run in Supabase dashboard → SQL Editor

### Start Development

```bash
pnpm dev
```

Visit `http://localhost:3000`

## 📁 Project Structure

```
react-supabase/
├── src/
│   ├── components/         # React components
│   ├── context/           # AuthContext, WorkspaceContext
│   ├── lib/
│   │   ├── api/           # API functions for each app
│   │   ├── supabase-client.ts
│   │   └── database.types.ts
│   └── routes/            # File-based routing
│       ├── _authed/       # Protected routes
│       │   ├── index.tsx  # Dashboard
│       │   ├── tasks/
│       │   ├── prompts/
│       │   ├── projects/
│       │   └── content/
│       ├── login.tsx
│       └── signup.tsx
├── supabase/
│   └── migrations/        # SQL migrations
└── packages/
    └── ui/                # Shared UI components (submodule)
```

## 🛠️ Available Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build
pnpm lint             # Check formatting
pnpm format           # Format code
pnpm typecheck        # Type check
```

## 🔐 Authentication

- Email/Password authentication via Supabase Auth
- Protected routes with automatic redirects
- SSR-compatible auth flow
- Session management

## 🗄️ Database

Complete schema with:
- Row Level Security (RLS) on all tables
- Proper indexes for performance
- Auto-updating timestamps
- Type-safe API functions

## 📚 Documentation

- [TanStack Router](https://tanstack.com/router)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com)

## 🚀 Deployment

### Vercel
1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Netlify
1. Build: `pnpm build`
2. Publish: `dist`
3. Add environment variables

## 📄 License

MIT
