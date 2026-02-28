# Test Commands

## Installation
```bash
npm install
```

## Type Checking
```bash
npx tsc --noEmit
```

## Build
```bash
npm run build
```

## Development Server
```bash
npm run dev
```

## Preview Production Build
```bash
npm run preview
```

## Verify Environment Variables
```bash
cat .env
```

## Check Database Connection
```bash
# Run in Supabase SQL Editor:
SELECT COUNT(*) FROM user_tiers;
SELECT COUNT(*) FROM documents;
SELECT COUNT(*) FROM response_cache;
```

## Test Edge Functions
```bash
# Test process_document (replace with your values):
curl -X POST https://your-project.supabase.co/functions/v1/process_document \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"documentId": "uuid-here"}'

# Test ai_pipeline:
curl -X POST https://your-project.supabase.co/functions/v1/ai_pipeline \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"documentId": "uuid-here", "question": "What is this document about?"}'
```
