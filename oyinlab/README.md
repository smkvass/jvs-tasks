# OyinLab

OyinLab is a game studio workspace for exploring games, organizing a development team, assigning work, and forecasting launch readiness.

## Features

- RAWG game catalog with debounced API search, genre/platform/store/tag/date filters, sorting, configurable page size, pagination, and URL-synced search state.
- Separate RAWG game detail requests with ratings, release date, playtime, description, genres, platforms, Metacritic score, and official website.
- Firebase Authentication with protected routes and per-user Firestore records.
- Team member and task management with persistent create, read, update, and delete operations.
- Saved games linked to each signed-in user.
- Dashboard statistics, project progress, and developer workload.
- **Release Radar:** save a target launch date for a game, estimate work in hours, see animated weighted readiness, and forecast schedule risk from remaining effort, weekdays to launch, and assigned team capacity (5 focused hours per developer per weekday).
- Installable PWA with a manifest, service worker, cached application shell and static assets, offline route fallback, and online/offline indicator.

## Local setup

1. Install Node.js 20.19+ or 22.12+.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and enter the API/Firebase configuration values.
4. Start the development server with `npm run dev`.
5. Create a production build with `npm run build`.

## Environment variables

```text
VITE_RAWG_API_KEY=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Vite embeds `VITE_*` values in browser code. Restrict the RAWG key and Firebase API key in their provider settings; never put server secrets in these variables.

## Data model and API

### RAWG

`src/services/rawg.js` calls `https://api.rawg.io/api`:

- `GET /games`: `search`, `genres`, `platforms`, `stores`, `tags`, `dates`, `ordering`, `page`, and `page_size` query parameters.
- `GET /games/{id}`: separately fetched detail record.
- `GET /genres`, `/platforms`, `/stores`, and `/tags`: filter options.

The catalog is server-filtered and paginated by RAWG. The app offers 12, 24, or 40 records per page.

### Firestore

- `developers`: `{ userId, name, role, email, createdAt }`
- `tasks`: `{ userId, title, game, gameId, developerId, developerName, status, estimateHours, createdAt }`
- `favorites`: `{ userId, gameId, name, backgroundImage, rating, createdAt }`
- `releasePlans`: `{ userId, gameKey, gameId, gameName, targetDate, createdAt, updatedAt }`

`firestore.rules` restricts each record to its owner. `firestore.indexes.json` defines the compound indexes used by per-user lists and duplicate favorite checks. Keep these rules enabled in the Firebase project.

## Architecture

- `src/pages`: route-level screens.
- `src/components`: shared UI components, including Release Radar.
- `src/services`: RAWG and Firebase data access.
- `src/hooks`: debounced search, game state access, and task operations.
- `src/redux`: shared game, task, and developer state.
- `src/context/AuthContext.jsx`: reactive Firebase authentication state.
- `src/layouts`: authenticated application shell.

## Firebase deployment

Select the Firebase project first (`firebase use --add`), then build and deploy:

```sh
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

`firebase.json` publishes `dist/`, rewrites client-side routes to `index.html`, and deploys the Firestore rules/indexes. Set the same environment variables in the build environment used by Firebase Hosting. Verify the resulting HTTPS URL, sign-up, CRUD, browser refresh on nested routes, PWA installation, and offline navigation before submission.

## Individual defense walkthrough

1. Sign up and show password validation and a protected page.
2. Search and filter RAWG games, change page size, reload, and use browser back/forward to show URL state.
3. Create a developer and game task, change its status, then show the dashboard workload.
4. Save a game to Favorites and show it remains after sign-out/sign-in.
5. Set a Release Radar date, explain hour-weighted readiness and weekday capacity (5 focused hours per assigned developer), then complete a task and show the forecast update.
6. Install the PWA, open a cached route offline, and reconnect.

## Project originality

The connected studio workflow and Release Radar are the project's core differentiators. Confirm that the project description and planned functionality are registered in the course project list, and be prepared to explain the data model, forecast formula, Firebase security rules, service worker cache strategy, and trade-offs during the individual defense.
