# Athlete Performance App

Athlete Performance App is a production-style full-stack platform for young athletes who need more structure around training, recovery, motivation, discipline, and schedule management. It combines onboarding, daily tracking, planner tooling, analytics, admin controls, and a clean AI service layer for personalized performance guidance.

## Stack

- Next.js 14 with App Router and TypeScript
- Tailwind CSS with a shadcn-style component foundation
- Prisma ORM with PostgreSQL
- NextAuth credentials auth with secure password hashing
- React Hook Form + Zod validation
- Zustand-ready architecture and clean client/server separation
- Recharts for analytics
- Framer Motion for premium motion on the landing experience
- OpenAI service wrapper with a fallback local recommendation engine

## Main Features

- Premium landing page with athlete-focused visuals and motion
- Email/password registration and login
- Multi-step athlete onboarding saved to PostgreSQL
- AI-backed athlete recommendations and weekly schedule generation
- Athlete dashboard with goals, trends, planner preview, motivation, and recovery context
- Daily tracking logs with edit flow and history
- Weekly planner with AI blocks and manual schedule editing
- Analytics page with consistency, sleep, recovery, and insight views
- Protected admin dashboard for users, onboarding copy, frontend content, images, toggles, and AI prompt template control
- Seeded demo accounts and demo athlete data

## Project Structure

```text
app/
  (marketing)/       public landing page
  (auth)/            login + registration
  (platform)/        athlete product pages
  (admin)/           protected admin control center
  api/               route handlers for auth, onboarding, tracking, planner, admin, AI
components/          app shell, charts, forms, admin editor, UI primitives
lib/                 auth, db, validators, defaults, AI service, data access
prisma/              schema and seed script
public/              local athlete visuals and placeholder assets
```

## Local Setup

### 1. Install prerequisites

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 15 or newer

This workspace was scaffolded in `C:\Users\Melos Lutolli\OneDrive - British Gymnasium of Technology\Desktop\Athlete Performance App`.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and update values:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/athlete_performance_app?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4.1-mini"
```

Notes:

- `NEXTAUTH_SECRET` should be a long random string in development and production.
- Leave `OPENAI_API_KEY` empty to use the built-in fallback recommendation generator.
- Add your OpenAI key later and the AI service layer will start calling the API automatically.

### 4. Generate Prisma client and run migrations

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Seed demo data

```bash
npm run db:seed
```

### 6. Start the app

```bash
npm run dev
```

Open:

- App: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`

## Seeded Accounts

- Admin: `admin@athleteapp.dev` / `Admin1234!`
- Athlete: `athlete@athleteapp.dev` / `Athlete1234!`

## Core Flows

### Authentication

- Registration writes name, email, phone, and hashed password to PostgreSQL
- Login uses NextAuth credentials-based authentication
- Middleware protects athlete and admin routes
- Admin access is role-restricted

### Onboarding

- Multi-step onboarding collects sport, position, school routine, training volume, recovery habits, stress, and goals
- Responses are saved in `AthleteProfile`
- On successful onboarding, the app generates AI recommendations and AI schedule blocks

### Daily Tracking

- Athletes log training, intensity, mood, energy, motivation, sleep, hydration, soreness, nutrition, and school stress
- Entries are upserted by date
- Weekly progress summaries are recalculated automatically

### Planner

- AI-generated schedule items are stored separately from manual schedule items
- Manual planner blocks can be added and removed without wiping AI suggestions
- AI recommendations can be regenerated from the planner page

### Admin Dashboard

- Search users and inspect recent tracking activity
- Edit frontend content blocks such as hero copy, testimonials, motivation tips, and prompt templates
- Edit onboarding question text, step order, visibility, and options

## AI Integration

The AI service lives in `lib/ai.ts`.

- If `OPENAI_API_KEY` is present, the app calls the OpenAI API and requests structured JSON recommendations.
- If no key is present, the app uses a deterministic local fallback generator so the product remains fully testable.
- The AI is positioned as planning and performance support only, not medical advice or diagnosis.

## Recommended First Test

1. Start PostgreSQL.
2. Run the Prisma commands and seed script.
3. Log in with the demo athlete account.
4. Open `/dashboard`, `/tracking`, `/planner`, `/analytics`, and `/admin`.
5. Edit a content block in admin, then refresh the landing page or dashboard to confirm the update path.

## Notes

- This machine did not have `node`/`npm` available on `PATH` during generation, so I could not run install, migrations, seed, or typecheck locally from this environment.
- The codebase is ready for local setup once Node.js and PostgreSQL are available.
