# Palmarès

A personal catalog of winning films from five major film awards, across their
full history:

- Academy Award for Best Picture (Oscars)
- Academy Award for Best International Feature Film, formerly Best Foreign
  Language Film (Oscars)
- Palme d'Or (Cannes Film Festival)
- Golden Lion (Venice Film Festival)
- Golden Bear (Berlin International Film Festival / Berlinale)

For each film: director(s), studio(s), main cast, Wikipedia link, and a
best-effort Letterboxd link — plus a personal "watched" and "owned"
(DVD / Blu-ray / Digital, with quality) tracking, scoped per logged-in user.

Anyone can browse the whole catalog without logging in. Watched/owned status
is only visible and editable once logged in, and is private to that account.
There's no self-service registration — new accounts are created manually (see
"Adding users" below) for friends the admin invites.

## Tech stack

- Next.js 14 (App Router, TypeScript) — Server Components for reads, a Route
  Handler for the one write endpoint (film status updates)
- Drizzle ORM + `pg` — works identically against local Docker Postgres and a
  Neon connection string
- Tailwind CSS
- Postgres 16 (Docker locally, Neon in the cloud)

## Running locally (Docker Compose + Colima)

Make sure Colima is running (`colima start` if it isn't) and that
`DOCKER_HOST` points at its socket — `docker info` should succeed.

```bash
docker-compose up --build
```

This starts three services:
1. `db` — Postgres 16
2. `migrate` — runs once: applies the schema (`drizzle-kit` migrations) then
   seeds all award/film data from `src/db/seed/*.json`
3. `app` — the Next.js app, served at http://localhost:3000

Re-running `docker-compose up` is safe — both the migration and the seed
script are idempotent.

To stop and remove containers (keeping the DB volume, i.e. your watched/owned
data): `docker-compose down`. To also wipe the database: `docker-compose down -v`.

### Developing without Docker

```bash
npm install
docker-compose up db -d          # just the database
cp .env.example .env             # DATABASE_URL already points at localhost:5432
npm run db:migrate
npm run seed
npm run dev
```

Never put the production `DATABASE_URL` in `.env` — Next.js auto-loads `.env`
for `npm run dev`, so a prod URL there means local dev silently talks to
production. If you want it on disk for convenience when running the admin
scripts below, put it in `.env.production.local` instead (gitignored, and
never auto-loaded by `npm run dev`) and export it explicitly, e.g.:
```bash
export DATABASE_URL=$(grep -E '^DATABASE_URL=' .env.production.local | cut -d= -f2-)
npm run create-user -- <username>
```

## Data seeding

Award data lives in `src/db/seed/*.json`, one or more files per award (a
single award can be split across multiple files covering different year
ranges — `scripts/seed.ts` upserts by award slug and by film
`(title, releaseYear)`, so this is safe). Each file has the shape:

```json
{
  "slug": "oscar-best-picture",
  "organization": "Academy Awards",
  "name": "Academy Award for Best Picture",
  "wins": [
    {
      "year": 1976,
      "editionLabel": "48th Academy Awards",
      "title": "One Flew Over the Cuckoo's Nest",
      "releaseYear": 1975,
      "directors": ["Milos Forman"],
      "studios": ["Fantasy Films"],
      "mainCast": ["Jack Nicholson", "Louise Fletcher"],
      "wikiUrl": "https://en.wikipedia.org/wiki/...",
      "letterboxdUrl": "https://letterboxd.com/film/...",
      "letterboxdUnverified": true
    }
  ]
}
```

Data was compiled from Wikipedia's "List of winners" pages plus each film's
own infobox. Letterboxd doesn't have a public API and its URL slugs aren't
always predictable, so `letterboxdUrl` is a best-effort guess whenever
`letterboxdUnverified` is `true` — check those links and correct them in the
JSON (then re-run `npm run seed`) as you notice wrong ones.

Re-run `npm run seed` any time after editing/adding seed JSON files to apply
the changes.

### Lists

Lists (the "Lists" menu) are defined in `src/db/seed/lists/lists.json`, which
`npm run seed` treats as the source of truth — lists removed from the file are
deleted. A list's `kind` is either `films` (a list of movies) or `lists` (a
list of sublists, nested under its `lists` key, in display order):

```json
[
  { "slug": "owned", "title": "Movies I Own", "kind": "films", "rule": "owned" },
  { "slug": "critics", "title": "Critics' Picks", "kind": "lists", "lists": [] }
]
```

A films list with `"rule": "owned"` is computed per logged-in user: every film
they've marked as owned in any format.

A list's optional `icon` replaces the default icon on its card; the names are
`listIconValues` in `src/db/schema.ts`, drawn in `src/components/ui/icons.tsx`.

A films list without a rule holds a fixed set of films, read from the file its
`films` key names in `src/db/seed/lists/` (e.g. `bbc-21st-century-100.json`).
That file is an array of films in display order, each with an optional `rank`
(tied films share one) and an optional `section`, the heading the film is
listed under (e.g. the actors' periods in `james-bond.json`). An entry with
only `title`, `releaseYear`, `rank` and `section` refers to a film in an award
file; any other entry carries the film's full data, like an award winner, and
adds a list-only film to the catalog. The seed refuses a film that's listed
twice, an entry with some film data but no `directors`, and full data for a
film that's in an award file (its data lives there).

List-only films get a detail page and watched/owned status and appear on the
Movies page under their release year, but have no award wins, so they don't
appear on the Awards tab or count toward award progress. A film dropped from
every list keeps its row (and users' status); the seed warns about it.

### Posters and photos

Posters (`posterUrl`) and director photos (`photoUrl`) are linked from
Wikipedia, a few from TMDB; the CSP allows only those two image hosts. To
keep requests to Wikipedia low (it rate-limits bursts with HTTP 429), posters
only appear on the Awards year view, the Pinned tab and film pages. Movies,
list pages and search results are text-only.

Moving everything to TMDB, whose API terms allow non-commercial apps to
display its images with attribution, is planned. `scripts/tmdb-images.ts`
does the data side: it matches each film or director by its TMDB id on
Wikidata (from `wikiUrl`), falling back to a title + year search, and rewrites
only the `posterUrl`/`photoUrl` lines in the seed JSON. Its Wikidata lookup
has been tried (596 of 604 images matched); the TMDB API half hasn't been run
yet, so preview with `--dry-run` first:

```bash
TMDB_API_KEY="<v3 api key>" npx tsx scripts/tmdb-images.ts --dry-run   # preview
TMDB_API_KEY="<v3 api key>" npx tsx scripts/tmdb-images.ts && npm run seed
```

The app would then need TMDB's attribution notice displayed.

## Adding users

There's no registration UI. To add a friend, pick a username and either give
them an initial password or let the script generate a strong one:

```bash
DATABASE_URL="..." npm run create-user -- <username> [password]
```

The account is created with `must_change_password` set, so they're forced to
pick their own (strong) password on first login. Password requirements: at
least 8 characters, with an uppercase letter, a lowercase letter, a number,
and a symbol — enforced both here and in the change-password form.

### Migrating existing single-user watched/owned data

Migration `drizzle/0005_bouncy_patriot.sql` (the single-user → multi-user
schema change) attributes every pre-existing `film_status` row to a
placeholder account, `__pending_owner__`, since every row now requires an
owning user. After running that migration, claim the placeholder as a real
account:

```bash
DATABASE_URL="..." npm run claim-owner -- <username> [password]
```

This renames `__pending_owner__` to `<username>` and sets its password (again
forcing a change on first login) — so all the pre-existing watched/owned data
ends up owned by that account. Run once per database (local, then Neon).

## Deploying to Vercel + Neon

1. Create a Neon project (https://neon.tech) and copy its **pooled**
   connection string (the one with `-pooler` in the hostname).
2. In your Vercel project settings, add an environment variable
   `DATABASE_URL` with that connection string (include `?sslmode=require`).
3. Run the schema migration and seed against Neon from your machine:
   ```bash
   DATABASE_URL="<neon-pooled-connection-string>" npm run db:migrate
   DATABASE_URL="<neon-pooled-connection-string>" npm run seed
   ```
   The first time you run the migration that adds multi-user support, also
   claim the pre-existing watched/owned data as a real account (see
   "Migrating existing single-user watched/owned data" above):
   ```bash
   DATABASE_URL="<neon-pooled-connection-string>" npm run claim-owner -- <username>
   ```
4. Deploy the repo to Vercel as normal (`vercel --prod`, or connect the Git
   repo in the Vercel dashboard). No other config is needed — this is a
   standard Next.js App Router project.

### Shipping a schema change

The build doesn't run migrations, and merging to `main` deploys to
production straight away — so run new migrations against Neon **before**
merging code that depends on them, or production pages will query tables or
columns that don't exist yet. Migrations here only add things, so the code
already in production keeps working on the migrated schema. Then merge, and
run `npm run seed` if the seed data changed.

## Project layout

```
src/app/                    pages + the film-status/auth Route Handlers
src/lib/auth.ts              sessions, cookies, getCurrentUser()
src/lib/password.ts          password hashing/verification/policy (no Next.js deps)
src/proxy.ts                 redirect to /change-password while pending
src/db/schema.ts             Drizzle schema (users, sessions, awards, films, award_wins, film_status, lists, list_films)
src/db/client.ts             pg Pool + drizzle()
src/db/queries.ts            read queries used by Server Components
src/db/seed/*.json            per-award seed data
src/db/seed/lists/lists.json  list definitions (see "Lists")
src/db/seed/lists/*.json      films of fixed lists
scripts/migrate.ts            applies drizzle/ migrations
scripts/seed.ts               loads src/db/seed/*.json into the database
scripts/tmdb-images.ts        points seed posters/photos at TMDB (see "Posters and photos")
scripts/create-user.ts        adds a new user (see "Adding users")
scripts/claim-owner.ts        one-time: attach pre-existing watched/owned data to a real user
drizzle/                      generated SQL migrations
docker-compose.yml
Dockerfile
```
