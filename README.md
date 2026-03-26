# Presserbox

A multilingual archive of European football press conference quotes. Transcribed, translated, and searchable.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Backend/DB:** Convex (real-time database, file storage, server functions)
- **Transcription:** Mistral Voxtral API
- **Quote Extraction:** Anthropic Claude (claude-sonnet-4-6)
- **Auth:** Convex Auth (email/password, admin-only)
- **Styling:** Tailwind CSS with a sports broadcast aesthetic

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
CONVEX_DEPLOYMENT=           # Your Convex deployment URL (set automatically by `npx convex dev`)
NEXT_PUBLIC_CONVEX_URL=      # Your Convex public URL (set automatically by `npx convex dev`)
VOXTRAL_API_KEY=             # Mistral Voxtral API key for audio transcription
ANTHROPIC_API_KEY=           # Anthropic API key for quote extraction with Claude
```

### Running Locally

1. Start the Convex development server:

```bash
npx convex dev
```

2. In a separate terminal, start the Next.js dev server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

### Seeding Data

Navigate to `/admin/roster` and click "Seed Barcelona" to populate the database with FC Barcelona's squad, coaching staff, and sporting director — including nicknames for accurate quote attribution.

## Processing Pipeline

When an admin submits a YouTube URL from the admin panel, the system runs a four-step pipeline:

### Step A — Audio Extraction
- Downloads audio from the YouTube URL using `@distube/ytdl-core`
- Stores the audio file in Convex file storage
- Updates the press conference status to `"transcribing"`

### Step B — Voxtral Transcription
- Sends the audio to the Mistral Voxtral API
- Receives segment-level timestamps: each segment includes `start`, `end`, and `text`
- Detects the spoken language (English, Spanish, Catalan, German, or French)
- Stores the transcript segments and detected language on the press conference record
- Updates status to `"extracting"`

### Step C — Claude Quote Extraction
- Sends the full transcript (with timestamps) and the club roster to Claude Sonnet
- Claude extracts all notable quotes, resolves speaker names from the roster, and translates each quote to English
- Each quote includes: speaker name, English translation, original verbatim text, language, context, tags, and timestamp range
- Quotes are stored as individual documents in the `quotes` table

### Step D — Completion
- On success: status → `"done"`
- On failure: status → `"error"` with an error message

## Project Structure

```
presserbox/
├── convex/                 # Convex backend
│   ├── schema.ts           # Database schema (clubs, rosterEntries, pressConferences, quotes)
│   ├── auth.ts             # Convex Auth configuration
│   ├── auth.config.ts      # Auth provider config
│   ├── http.ts             # HTTP routes for auth
│   ├── clubs.ts            # Club queries and mutations
│   ├── roster.ts           # Roster CRUD operations
│   ├── pressConferences.ts # Press conference management
│   ├── quotes.ts           # Quote queries, search, and mutations
│   ├── pipeline.ts         # Processing pipeline (download → transcribe → extract)
│   └── seed.ts             # Barcelona roster seed data
├── src/
│   ├── app/
│   │   ├── page.tsx              # Homepage (hero, search, latest quotes)
│   │   ├── layout.tsx            # Root layout (fonts, providers)
│   │   ├── globals.css           # Global styles (dark theme)
│   │   ├── quotes/page.tsx       # Quote archive (search, filters)
│   │   ├── clubs/[slug]/page.tsx # Club page (quotes, roster)
│   │   ├── conferences/[id]/page.tsx # Conference detail
│   │   └── admin/
│   │       ├── layout.tsx        # Admin layout (auth gate)
│   │       ├── page.tsx          # Admin dashboard
│   │       ├── submit/page.tsx   # Submit press conference
│   │       ├── conferences/page.tsx # Conference list
│   │       └── roster/page.tsx   # Roster manager
│   └── components/
│       ├── ConvexClientProvider.tsx
│       ├── Navbar.tsx
│       ├── QuoteCard.tsx
│       ├── SearchBar.tsx
│       └── LoginForm.tsx
└── package.json
```

## Supported Languages

The pipeline handles press conferences in:
- English (en)
- Spanish (es)
- Catalan (ca)
- German (de)
- French (fr)

All quotes are translated to English for display, with the original text preserved and accessible via a "Show original" toggle.
