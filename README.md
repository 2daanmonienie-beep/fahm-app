# FAHM AI - Document Q&A System

AI-powered document question answering with intelligent caching and tier-based access.

## Features

- Document upload and text extraction (PDF, TXT)
- AI-powered Q&A using OpenAI GPT-4 Turbo (Premium) / GPT-3.5 (Free)
- SHA256-based response caching (95% similarity threshold)
- Tier system: Free (50 req/month) / Premium (unlimited)
- 4-stage validation pipeline (Premium tier)
- Cost tracking and cache metrics dashboard
- RTL support for Arabic/Darija

## Tech Stack

- Frontend: React + TypeScript + Vite + Zustand
- Backend: Supabase (PostgreSQL + Edge Functions)
- AI: OpenAI GPT-4 Turbo / GPT-3.5
- Storage: Supabase Storage
- Authentication: Supabase Auth

## Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key

## Installation

1. Clone the repository

2. Install dependencies:
```bash
npm install
```

3. Copy .env.example to .env and fill in your credentials:
```bash
cp .env.example .env
```

4. Apply database migrations (see docs/migrations/)

5. Deploy edge functions (see docs/edge-functions/)

## Database Setup

Run migrations in order:
1. `01_initial_schema_setup.sql`
2. `02_auth_policies_and_utilities.sql`

## Edge Functions Setup

Deploy both functions:
- `process_document` - Document text extraction
- `ai_pipeline` - AI Q&A with caching

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Test Commands

```bash
# Install dependencies
npm install

# Type check
npx tsc --noEmit

# Build
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── lib/
│   ├── supabase.ts          # Supabase client
│   └── hash.ts              # SHA256 hashing
├── types/
│   ├── database.types.ts    # DB schema types
│   └── app.types.ts         # Application types
├── store/                   # Zustand stores
│   ├── authStore.ts
│   ├── documentStore.ts
│   ├── aiStore.ts
│   └── metricsStore.ts
├── components/
│   ├── Auth.tsx
│   ├── Header.tsx
│   ├── DocumentUpload.tsx
│   ├── DocumentList.tsx
│   ├── AIChat.tsx
│   └── MetricsDashboard.tsx
├── App.tsx
└── main.tsx

docs/
├── migrations/              # SQL migration files
└── edge-functions/          # Deno edge functions
    ├── process_document/
    └── ai_pipeline/
```

## Environment Variables

### Frontend (.env)
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

### Edge Functions (Auto-populated)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY` - Your OpenAI API key

## License

MIT
