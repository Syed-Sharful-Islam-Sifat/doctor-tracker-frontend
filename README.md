# Doctor Tracker

Admin portal for managing doctors, patients and practice analytics.

## Description

Doctor Tracker is the back office for a medical practice. It gives an administrator one
place to manage the doctors on staff, the patients assigned to each of them, and the
numbers that come out of both. Every list supports search, filtering, sorting and
pagination, and that state is held in the URL, so any view can be bookmarked or shared as
a link. The dashboard reads the API's aggregate endpoint and presents it as five charts
covering registrations over the last month, patient load per doctor, case mix,
specialisation coverage and the gender split. It is a standalone Next.js application
consuming an existing REST API over cookie based authentication, written in TypeScript
with TanStack Query, Tailwind CSS and Recharts.

## Setup Guide

### Requirements

- Node.js 20 or newer
- The Doctor Tracker REST API, running and reachable

The frontend holds no data of its own. Every screen is served by the API.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

```bash
cp .env.example .env.local
```

`.env.example` is committed to the repository and declares a single variable:

```env
# Base URL of the Doctor Tracker REST API (no trailing slash, no /api/v1 suffix).
# The API client appends /api/v1 itself.
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Set it to the API origin. The client appends the `/api/v1` prefix.

### 3. Start the application

```bash
npm run dev
```

The app runs on http://localhost:3000 and opens on the login screen.

### 4. Sign in

Authenticate with the superadmin account seeded by the API, using the `ADMIN_EMAIL` and
`ADMIN_PASSWORD` values from the API's environment.

All other accounts are created by invitation from Team, then Invite member. The response
includes the invitation link alongside a copy action, so an invitation can be delivered
manually when the mail service is unavailable.

To populate the app with representative data, run `npm run seed:sample` against the API.
It creates 25 doctors and 140 patients.

### API requirements

Requests are sent with `credentials: 'include'`. The API must therefore return
`Access-Control-Allow-Origin` set to this application's origin, together with
`Access-Control-Allow-Credentials: true`. A wildcard origin is not valid for credentialed
requests.

### Available commands

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

Build, lint and typecheck all pass with no errors and no warnings.

## System Architecture

### Data flow

```
┌─────────────────────────────────────┐
│  Browser                            │
│    React client components          │
│    TanStack Query   (server cache)  │
│    URL search params  (list state)  │
└──────────────────┬──────────────────┘
                   │  fetch(), credentials: 'include'
                   ▼
┌─────────────────────────────────────┐
│  src/lib/api-client.ts              │
│  the single API boundary            │
└──────────────────┬──────────────────┘
                   │  HTTPS + httpOnly cookies
                   ▼
┌─────────────────────────────────────┐
│  Doctor Tracker REST API  (/api/v1) │
│  authorization enforced here        │
└──────────────────┬──────────────────┘
                   ▼
             ┌───────────┐
             │  MongoDB  │
             └───────────┘
```

Data is fetched from the browser rather than on the Next.js server. That follows from the
authentication model, covered in the second technical decision below.

### The API boundary

All knowledge of the API is contained in `src/lib/api-client.ts`. It composes URLs,
attaches credentials to every request, unwraps the `{ success, data, meta }` envelope so
callers receive domain objects, converts `{ success: false, error }` into a typed
`ApiError` carrying the code, status and field level details, and handles `204 No Content`
responses on deletes. No component calls `fetch` directly or handles the envelope.

Token refresh is also handled there, and is deduplicated. Several dashboard queries run
concurrently, so an expired access token produces simultaneous 401 responses. Independent
refresh calls would rotate the refresh token out from under one another, failing every
request but the first and ending a valid session. The refresh is therefore single flight:
the first caller initiates it, subsequent callers await the same promise, and the slot is
released once it settles.

### Authentication flow

```
POST /auth/login   ──►  API sets httpOnly access + refresh cookies, returns { user }
                          │
     setQueryData(['auth','me'], user)     the cache holds the session
                          │
                    push /dashboard

any request  ──►  401 TOKEN_EXPIRED
                          │
              POST /auth/refresh    (single in-flight promise)
                ├─ ok     → retry the original request once
                └─ fails  → hard redirect to /login
```

The login and refresh endpoints are excluded from that retry path. A 401 from login
indicates invalid credentials rather than an expired session, so refreshing there would
convert a clear error into a loop.

### Project structure

```
src/
├── app/          routes only, thin server components
├── sections/     composed UI, one folder per domain, the client boundary
├── features/     data layer: api.ts, hooks.ts, schemas.ts per domain
├── components/   ui/ primitives and shared/ domain agnostic pieces
└── lib/          api client, query keys, invalidation, constants, hooks
```

Dependencies run in one direction, `app → sections → features → lib`, with `components`
available to the layers above it. A feature never imports a section and has no knowledge of
rendering. Shared components never import a feature. That constraint is what allows a
single `DataTable` to serve the doctors list, the patients list, a doctor's own patients
and the team page.

Every `page.tsx` is a server component that exports `metadata` and renders its section
inside `<Suspense>`. Three properties follow from this: `metadata` is available only on the
server, `"use client"` applies to an entire subtree and would otherwise pull the whole
route across the boundary, and `useSearchParams` requires the Suspense boundary this
structure already provides.

## Technical Decisions

### 1. TanStack Query and URL state, rather than Redux

This project uses no Redux, no Zustand and no context holding application data. Classified
by what it actually is, the application's state leaves nothing for a global store to own.

There are three categories, each with a single home.

**Server data belongs to TanStack Query.** Doctors, patients, users, statistics and the
current user are a client side copy of records held in MongoDB. A store would have to
reproduce by hand what a query cache already provides: request deduplication, background
refetching, staleness tracking, retry policy, per request loading and error state, and a
coherent account of what else becomes outdated when a record changes.

**List state belongs to the URL.** Page, search term, every filter, sort column and
direction:

```
/patients?condition=Diabetes&gender=female&sortBy=age&order=desc&page=2
```

That address can be bookmarked, shared or revisited, and the back button traverses filter
changes because they are genuine navigation. Two implementation details support this.
Writes use `router.replace` rather than `push`, so a debounced search does not add a
history entry per keystroke. Changing any filter clears the `page` parameter, since
filtering from page 4 would otherwise render an empty page 4 of a single page result.

**Ephemeral state stays local.** Dialog visibility, uncommitted input. State that should
not survive closing the tab never leaves the component.

The two are joined by deriving query keys from the same parsed parameters that produce the
query string:

```ts
queryKeys.doctors.list(params)  // ['doctors','list',{ page, search, specialization, … }]
```

Cache identity, URL and rendered view are consequently the same value and cannot diverge.
A filtered URL opened in a new tab produces a cache miss on the correct key, a single
request, and an identical screen.

**Against Redux.** Everything Redux would contribute here is already present: storage for
fetched records with staleness handled, loading and error state as `isPending` and
`isError`, predictable updates through `invalidateQueries` declared beside the mutation
that causes them, and devtools. What it adds is actions, reducers, thunks, selectors and a
normalisation layer for data whose authoritative copy is in a database, producing a second
source of truth to reconcile with the first. It also cannot make a filtered view
shareable, which the URL does by default. Context API is a weaker option again, since every
consumer re-renders on any change and the caching layer would still have to be written by
hand.

The decision pays off in invalidation, where one rule is easy to overlook:

| Mutation | Invalidates |
|---|---|
| create, update or delete a doctor | `doctors.*`, `stats.overview` |
| create a patient under a doctor | `patients.*`, **`doctors.*`**, `stats.overview` |
| update a patient (may reassign) | `patients.*`, **`doctors.*`**, `stats.overview` |
| delete a patient | `patients.*`, **`doctors.*`**, `stats.overview` |

Every patient write invalidates the doctors cache, because each doctor record carries a
`patientCount`. Reassignment is the significant case, since moving one patient alters the
count on two doctors simultaneously. Omitting this leaves the doctors table displaying
incorrect totals while appearing entirely normal.

The position would be worth revisiting if genuinely global, client owned state appeared,
such as an offline queue or a workflow spanning several routes. No such requirement exists
here, and introducing the abstraction in advance carries a present cost against a
speculative benefit.

### 2. A client side authentication guard

The conventional approach in Next.js is to gate routes in `middleware.ts` by reading the
authentication cookie. That is not viable here, and its failure mode is deferred: it works
in local development and breaks once deployed.

Authentication uses httpOnly cookies issued by the API's origin. In production the
application and the API are served from different origins, so a cookie scoped to the API
host is never transmitted to the application host, and neither middleware nor server
components can read it. In local development both run on `localhost`, the cookie appears
readable, and a middleware guard behaves correctly, up to the point of deployment where
every authenticated user is redirected to the login page.

The guard therefore runs on the client. `AuthGuard` wraps the portal layout, runs the
`['auth','me']` query, renders a full page skeleton matching the real layout while it
resolves, and redirects on failure. The returned user is stored in the query cache, and
that entry constitutes the session. `useCurrentUser()` wraps it, so no context holds a
duplicate copy and the two cannot disagree. Login writes to the cache directly with
`setQueryData`, allowing the dashboard to render without a second request. Logout clears
the cache in `onSettled` rather than `onSuccess`, so cached records do not outlive the
session if the request fails.

Security is enforced by the API; this guard exists for the user experience. It ensures an
unauthenticated visitor sees the login form rather than a series of failed requests. The
same reasoning makes it sufficient to hide the superadmin only Team page from
administrators through the navigation: the API returns 403 regardless of what the client
renders.

The trade off is a brief skeleton on first paint that server side gating would avoid, and
protected routes that cannot be personalised at build time. For an administrative portal
where no page is public and every screen is specific to the user, neither has practical
cost. The alternative exchanges them for a defect that appears only in production.

## Visual Evidence

Captured against the running API with seeded data, 27 doctors and 142 patients.

### Desktop

Dashboard, showing the stat cards, a 30 day registration trend, patient load by doctor,
case mix, specialisation coverage and the gender split. The API omits days with no
registrations, so the trend series is expanded to a continuous 30 days before rendering,
which prevents the line from interpolating across inactive periods.

![Dashboard](screenshots/desktop-dashboard.png)

Doctors, the primary table view. Debounced search, specialisation and hospital filters
sourced from the API's meta endpoint, a date range, sortable columns, patient counts
linking through to each profile, and a paginated footer.

![Doctors](screenshots/desktop-doctors.png)

| Patients | Doctor profile |
|---|---|
| ![Patients](screenshots/desktop-patients.png) | ![Doctor profile](screenshots/desktop-doctor-detail.png) |

| Team (superadmin only) | Sign in |
|---|---|
| ![Team](screenshots/desktop-users.png) | ![Login](screenshots/desktop-login.png) |

Dark mode. The chart palette is a second set of steps selected for the dark surface rather
than an inversion of the light palette. Both sets were validated for colour vision
deficiency separation and contrast against the actual card surface.

![Dashboard in dark mode](screenshots/desktop-dashboard-dark.png)

### Mobile

Designed for small screens rather than adapted to them. The sidebar collapses to a drawer,
tables scroll horizontally within their own container so the page body does not, and
dialogs occupy the full height and scroll internally.

| Dashboard | Doctors |
|---|---|
| ![Dashboard on mobile](screenshots/mobile-dashboard.png) | ![Doctors on mobile](screenshots/mobile-doctors.png) |

| Patients | Navigation drawer |
|---|---|
| ![Patients on mobile](screenshots/mobile-patients.png) | ![Navigation drawer](screenshots/mobile-nav.png) |
