# FAHM AI - Local Setup Guide

## Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Environment Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Fill in your Supabase credentials in `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 3: Database Setup

Apply migrations in this order:

1. `docs/migrations/01_initial_schema_setup.sql`
2. `docs/migrations/02_auth_policies_and_utilities.sql`

Run in Supabase SQL Editor or using the apply_migration tool.

## Step 4: Deploy Edge Functions

### Function 1: process_document

```bash
# Deploy using Supabase dashboard or CLI
# Source: docs/edge-functions/process_document/index.ts
```

### Function 2: ai_pipeline

```bash
# Deploy using Supabase dashboard or CLI
# Source: docs/edge-functions/ai_pipeline/index.ts
# Requires OPENAI_API_KEY environment variable
```

## Step 5: Configure OpenAI API Key

In Supabase Dashboard:
1. Go to Edge Functions settings
2. Add secret: `OPENAI_API_KEY` = your OpenAI key

## Step 6: Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Step 7: Build for Production

```bash
npm run build
```

## Test Commands

```bash
# Type check
npx tsc --noEmit

# Build
npm run build

# Preview production build
npm run preview
```

## Troubleshooting

### Database Connection Issues
- Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
- Check Supabase project status

### Edge Function Errors
- Ensure OPENAI_API_KEY is set in Supabase secrets
- Check Edge Function logs in Supabase dashboard

### Authentication Issues
- Verify user_tiers trigger is created
- Check RLS policies are enabled

## Project Structure

```
project/
├── src/
│   ├── lib/                 # Utilities
│   ├── types/               # TypeScript types
│   ├── store/               # Zustand state
│   ├── components/          # React components
│   ├── App.tsx
│   └── main.tsx
├── docs/
│   ├── migrations/          # SQL migrations
│   └── edge-functions/      # Deno functions
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```
