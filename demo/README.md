# OnlyVolunteer hosted demo

**Live demo:** https://only-volunteer.vercel.app

A public demo of the OnlyVolunteer app submitted to KitaHack 2026 by team DANG WANGI (submitted state: git tag
`hackathon-submission`). It runs the real Flutter web app; nothing a visitor does is saved, and the demo costs nothing to run.

## What is real and what is replayed

| Part | In the hosted demo |
|---|---|
| The Flutter web app (every screen, navigation, maps, charts) | Real, built from this branch with `--dart-define=DEMO=1` |
| Opportunities, donation drives, aid resources, micro-donation requests, alerts | Real: read live from the project's Firestore (public, read-only collections) |
| Alerts page | Every alert the AI news monitor stored has expired (the last run was in May 2026), so the demo build lists the latest stored alerts under a note saying they have expired. Refresh replays the recorded `triggerNewsAlerts` run, which only returns a count ("created 5 alerts") and cannot save anything, so the list does not change and a message says so |
| Match Me, AI Analytics, AI News Alerts, the chatbot with tool calling | **Replayed**: answers recorded from the real Gemini-backed Cloud Functions, served by `demo-site/api/demo.ts` |
| Aid Finder | The list is real (the AI function's earlier output, read live from Firestore, marked `source: ai`). The "generate" button is **not replayed**: in Dec 2026 Gemini refused that long request with an instant 503 on every model tried, so the demo says so instead of showing an error |
| Sign-in | Replaced by "Continue as demo visitor": an invented volunteer profile (Kuala Lumpur, 14 hours, RM 150, 120 points); no Firebase Auth account |
| Anything that writes (create, apply, donate, edit profile) | Refused with a message; nothing reaches Firestore |

A question that was not recorded gets a message saying so, never an invented answer. The recorded chatbot questions appear as
"Try one" chips; Match Me shows the recorded answer for each step.

Why replay: the Cloud Functions are no longer deployed (the Firebase project is on the free plan), and a public endpoint
that calls Gemini would spend money for every visitor.

## How it fits together

```
lib/core/demo.dart          demo switches (compile-time): DEMO, API_BASE; demo visitor; recorded questions
demo/plan.json              the requests that were recorded (record.py plan)
demo/onboarding/            first-run intro, spotlight tour and demo badge (dependency-free JS/CSS), injected at build
demo/build_demo.py          flutter build web (demo defines) -> demo-site/public, then injects the onboarding
demo-site/                  the Vercel project root
  api/demo.ts               Vercel Function: answers /demo-api/* from demo-data (rewrite in vercel.json)
  demo-server/              replay core + guard (rate limit, body size, safe headers)
  demo-data/                the recordings (routes.json index + r/*.json)
  vercel.json               static output = public/, /demo-api rewrite, security headers
```

Without the dart-defines (a normal `flutter run`), the app behaves exactly as it did at the event; the replay function
answers 404 unless the Vercel project has `DEMO=1`.

## Build and deploy

```bash
python demo/build_demo.py                 # Flutter 3.50 at C:\flutter (set FLUTTER=... otherwise)
cd demo-site
vercel deploy                             # preview
vercel deploy --prod                      # production (project only-volunteer, env DEMO=1)
```

Flutter is not available in Vercel's build image, so the site is built locally and the folder is uploaded.

## Re-recording

The recordings come from the real functions running in the Firebase emulator on a **copy** of the public Firestore data
(the generators write, so production is never touched):

1. `cd functions && npm ci && npm run build`; put `GEMINI_API_KEY` and `GNEWS_API_KEY` in `functions/.env` (never committed).
2. Start the emulators with Java 21: `firebase emulators:start --only functions,firestore --project onlyvolunteer-e3066`.
3. Copy the public collections into the emulator and create the invented `users/demo-visitor` profile and its activity
   (3 attendances totalling 14 h, 2 donations totalling RM 150): `python -I demo/scripts/seed_emulator.py <firebase web api key>`.
4. `generateAnalyticalInsight` needs a signed-in caller; the functions emulator accepts an unsigned ID token, so set
   `DEMO_TOKEN` to an unsigned JWT with `sub`/`user_id` = `demo-visitor` (`alg: none`).
5. `python <livehostdemo skill>/scripts/record.py demo/plan.json --out demo-site/demo-data` (add `--force --only <path>` to
   redo one route). Match Me is recorded step by step with
   `python -I demo/scripts/record_match_chain.py <repo> <record.py>`, so each step's history holds the exact question the
   replay shows; its answers must equal `Demo.matchAnswers` in `lib/core/demo.dart`.
6. Read the recordings before committing: an error (Gemini "503 high demand" happened often) would be replayed to every visitor.

## Decisions

- Mode: static Flutter build + replay for every Cloud Function + live read-only Firestore reads.
- Visitors: one invented profile per browser; the intro is shown once per browser and can be replayed from the demo badge.
- Phone layout (demo build only): the header's nav row ran off a 390 px screen with no way to open the drawer, so the demo
  shows a menu button under 900 px and the drawer gained AI Chatbot and Profile entries. The onboarding tour points at it.
- Phone home page (demo build only): under 700 px the hero stacks its copy above the four feature tiles, which had been
  squeezed into one-letter-wide columns.
- Tour targets: Flutter draws to a canvas and its semantics tree left out the app header, so in the demo build each nav
  control is wrapped in `TourAnchor` (`lib/core/tour_bridge.dart`), which reports its on-screen rectangle to
  `window.obTourTarget`; the onboarding script keeps an invisible `data-tour` div over it for the spotlight. Started on
  the sign-in screen, the tour waits until the visitor continues as demo visitor.
- Who sees the intro and tour: every new browser, once (`localStorage`, id `visitor`); anyone can replay it from the
  "Hosted demo" badge ("Show the intro again").
- `GEMINI_MODEL` can now override the functions' model (default unchanged, `gemini-2.5-flash`), for when a retired model
  starts refusing requests.
- Fixes made while recording (they also apply to a normal deployment): the analytics "prescriptive" prompt now receives the
  metrics (it asked Gemini for advice with no data), and `Timestamp`/`FieldValue` are imported from
  `firebase-admin/firestore` (the `admin.firestore.*` statics are undefined in the functions emulator).
