# Lyftlogg Web

Den nya mobilappen byggs parallellt med Streamlit-versionen. Den gamla appen
och produktionsdatabasen ska inte andras under prototypfasen.

## Lokalt

```bash
npm install
npm run dev
```

Oppna `http://localhost:3000`.

## Planerad drift

- Next.js pa Railway
- `lowkick.se` via Simply DNS
- Supabase via server-side API
- Supabase Auth innan publik lansering

Anvand aldrig `SUPABASE_SERVICE_ROLE_KEY` i en variabel som borjar med
`NEXT_PUBLIC_`.
