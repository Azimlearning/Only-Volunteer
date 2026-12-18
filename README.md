<div align="center">

<img src="docs/readme/logo.png" width="160" alt="OnlyVolunteer logo">

# OnlyVolunteer

**The one-stop center for community aid.**<br>
An AI-powered platform that connects volunteers, donors, NGOs and people in need, so help goes where it is needed and asking for it stays private and dignified.

<p>
  <a href="https://only-volunteer.vercel.app"><img src="https://img.shields.io/badge/Live_demo-only--volunteer.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo: only-volunteer.vercel.app"></a>
  <img src="https://img.shields.io/badge/KitaHack-2026-f4511e?style=for-the-badge" alt="KitaHack 2026">
  <img src="https://img.shields.io/badge/Team-DANG_WANGI-5b0a8c?style=for-the-badge" alt="Team DANG WANGI">
  <img src="https://img.shields.io/badge/AI_features-5-4285f4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="5 AI features">
  <img src="https://img.shields.io/badge/SDGs-1%C2%B72%C2%B73%C2%B710%C2%B717-2ea44f?style=for-the-badge" alt="SDGs 1, 2, 3, 10 and 17">
</p>

<sub>built with</sub>

<p>
  <img src="https://img.shields.io/badge/Flutter_Web-02569b?style=flat&logo=flutter&logoColor=white" alt="Flutter Web">
  <img src="https://img.shields.io/badge/Dart-0175c2?style=flat&logo=dart&logoColor=white" alt="Dart">
  <img src="https://img.shields.io/badge/Provider-5b0a8c?style=flat" alt="Provider">
  <img src="https://img.shields.io/badge/go__router-5b0a8c?style=flat" alt="go_router">
  <img src="https://img.shields.io/badge/fl__chart-f4511e?style=flat" alt="fl_chart">
</p>

<p>
  <img src="https://img.shields.io/badge/Firebase_Auth-ffca28?style=flat&logo=firebase&logoColor=black" alt="Firebase Auth">
  <img src="https://img.shields.io/badge/Cloud_Firestore-ffca28?style=flat&logo=firebase&logoColor=black" alt="Cloud Firestore">
  <img src="https://img.shields.io/badge/Cloud_Storage-ffca28?style=flat&logo=firebase&logoColor=black" alt="Cloud Storage">
  <img src="https://img.shields.io/badge/Cloud_Functions-Node_20-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Cloud Functions on Node 20">
  <img src="https://img.shields.io/badge/TypeScript-3178c6?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
</p>

<p>
  <img src="https://img.shields.io/badge/Gemini_2.5_Flash-4285f4?style=flat&logo=googlegemini&logoColor=white" alt="Gemini 2.5 Flash">
  <img src="https://img.shields.io/badge/Vertex_AI_embeddings-4285f4?style=flat&logo=googlecloud&logoColor=white" alt="Vertex AI embeddings">
  <img src="https://img.shields.io/badge/Google_Maps-34a853?style=flat&logo=googlemaps&logoColor=white" alt="Google Maps">
  <img src="https://img.shields.io/badge/GNews_API-000000?style=flat" alt="GNews API">
</p>

<sub>KitaHack 2026 · Google Developer Group on Campus Malaysia · Team DANG WANGI</sub>

</div>

---

People want to help but do not know where or how to start. Students and families in need stay silent to avoid the shame of asking. Aid is uncoordinated, so one area gets too much and another gets none. That hits the student missing meals, the family after a house fire, and the NGO with no volunteers.

OnlyVolunteer puts volunteering, donation drives, aid lookup and emergency alerts in one place, and uses Gemini to do the routing: finding the right aid, scoring the right volunteer for the right task, summarising what the data means, and watching the news for emergencies. A chatbot sits on top and can call those features for you.

Built by Team DANG WANGI for **KitaHack 2026** (Google Developer Group on Campus Malaysia). Repository: [github.com/Azimlearning/Only-Volunteer](https://github.com/Azimlearning/Only-Volunteer)

**Try it: [only-volunteer.vercel.app](https://only-volunteer.vercel.app)**. Press "Continue as demo visitor" and a short tour shows you around. It is the real Flutter app with live, read-only data; the AI answers are replayed from recordings of the real Gemini-backed functions, and nothing you do is saved. How the demo works: [demo/README.md](demo/README.md).

The code as submitted at the event is tagged [`hackathon-submission`](https://github.com/Azimlearning/Only-Volunteer/tree/hackathon-submission).

## What it does

| | |
|---|---|
| **AI Aid Finder** | Describe what you need in plain words ("I need blankets for a flood victim") and get nearby aid resources on a list and a Google Map, with category filters and an eligibility check. |
| **AI Volunteer Matchmaking** | A short conversation about your skills and interests, then ranked opportunities with a match score and a written explanation of why each one fits. |
| **AI Analytics** | Organisers get descriptive insight (what happened) and prescriptive advice (what to do next) generated from platform data, next to charts. |
| **AI News Emergency Alerts** | A scheduled job reads Malaysian news every 15 minutes, has Gemini pick out real emergencies, and publishes alerts with severity and location. |
| **AI Chatbot with tool calling** | Ask anything about the platform. The chatbot routes your message to the other AI features (alerts, analytics, Match Me, donation drives, Aid Finder), runs them on live data and summarises the result in the chat. |
| **Donation drives and opportunities** | NGOs create drives and volunteer opportunities; people browse, apply, donate and track their own requests. |
| **Verified hours and a "Social CV"** | Attendance is verified, hours earn leaderboard points, and e-certificates record what you did. |
| **Private requests for help** | Asking for support is a quick, private digital request, aimed at people who would not ask out loud. |

## Architecture

```mermaid
flowchart LR
    subgraph web["Browser · Flutter Web"]
        ui["lib/features/<br/>screens + go_router"]
        svc["lib/services/<br/>Firestore, Gemini, auth, location"]
    end
    subgraph fn["Firebase Cloud Functions · Node 20 / TypeScript"]
        orch["functions/src/orchestrator/<br/>handleAIRequest · router · 5 tools"]
        feat["functions/src/<br/>matching · analytics · RAG chat · aid generation"]
        news["news-alerts.ts<br/>every 15 min"]
    end
    db[("Cloud Firestore")]
    gem["Gemini 2.5 Flash"]
    vtx["Vertex AI<br/>embeddings"]
    gnews["GNews API"]
    maps["Google Maps"]
    ui --> svc
    svc -- "CRUD, realtime" --> db
    svc -- "callable / HTTP" --> orch
    orch --> feat
    feat --> gem
    feat --> vtx
    feat --> db
    news --> gnews
    news --> gem
    news --> db
    ui --> maps
```

Heavy AI work and API keys stay in Cloud Functions, so the Flutter app stays light and holds no secret for the main AI paths. In the chatbot, a deterministic router (`orchestrator/router.ts`, no LLM call) picks one of five tools from the page you are on and the intent keywords in your message, the function runs that tool against live Firestore data, and Gemini then writes a short reply from the result. If the functions are unreachable, the app falls back to a RAG chat or a direct Gemini call, which needs `GEMINI_API_KEY` at build time.

More detail: [docs/project_documentation.md](docs/project_documentation.md) and [docs/techstack.md](docs/techstack.md).

## Honest limits

- The live demo's Aid Finder map does not render yet: the Google Cloud project behind the Maps key has billing disabled. Its screenshot is from the event build.
- The news monitor no longer runs, so the live Alerts page lists the latest alerts it stored (May 2026) under a note that they have expired.
- In the live demo, Match Me, AI Analytics, AI News Alerts and the chatbot replay recorded answers; a question that was not recorded gets a message saying so. The Aid Finder "generate" button is not replayed, because Gemini refused that request when the demo was recorded. Sign-in is replaced by an invented demo profile.
- This was built for a hackathon. The repo has **no automated test suite** yet, and no figure in this README comes from a test run.
- All numbers in the screenshots come from seeded demo data or the invented demo visitor, not from real users.
- The success metrics in [docs/hackathon_submission.md](docs/hackathon_submission.md) (matchmaking time saved, aid response rate, volunteer retention) are targets the team set, not measured results.
- BigQuery and Looker export, multi-language support and native mobile builds are plans, not built features.
- The current Firestore rules in [firestore.rules](firestore.rules) are permissive for several collections: any signed-in user can edit most volunteer and feed data. Tighten them before real use.

## Run it locally

Requirements: [Flutter](https://docs.flutter.dev/get-started/install) (Dart `>=3.0.0 <4.0.0`), Node 20 for the functions, and a Firebase project. The app runs without a Gemini key, but AI features will be limited.

```bash
git clone https://github.com/Azimlearning/Only-Volunteer && cd Only-Volunteer
flutter pub get
dart pub global activate flutterfire_cli
flutterfire configure        # generates lib/firebase_options.dart (git-ignored)
# put your own Google Maps key in the script tag in web/index.html
flutter run -d chrome --dart-define=GEMINI_API_KEY=your_key
```

Cloud Functions (AI orchestration, news alerts, RAG), set keys as described in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md):

```bash
cd functions && npm install && npm run build
firebase deploy --only functions
```

On Windows, [run_setup.ps1](run_setup.ps1) and [run_test.ps1](run_test.ps1) wrap the same steps. Step-by-step guides: [SETUP.md](SETUP.md) and [FIREBASE_SETUP.md](FIREBASE_SETUP.md).

## Deployment

**Live demo (Vercel):** `python demo/build_demo.py` builds the Flutter app with `--dart-define=DEMO=1` into `demo-site/public` and adds the onboarding tour; `demo-site/` is then deployed with `vercel deploy --prod`. A Vercel Function in `demo-site/api/demo.ts` serves the recorded AI answers. Full steps and the re-recording process: [demo/README.md](demo/README.md).

**Full app (Firebase):** the web app is built for Firebase Hosting (`build/web`, see [firebase.json](firebase.json)); Firestore rules, indexes and the Cloud Functions deploy from the same config. Never commit API keys: pass the Gemini key with `--dart-define`, store function keys with `firebase functions:config:set`, and restrict the browser Maps key to your site's domain.

## Repository layout

```text
lib/
  app/          app shell and navigation
  core/         router, theme, config
  features/     aid, ai, analytics, auth, common, gamification, home,
                opportunities, social, support, volunteer, admin
  models/       Firestore data models
  providers/    auth state (Provider)
  services/     Firestore, Gemini, auth, location, seed data
functions/src/ Cloud Functions: orchestrator and tools, matching, analytics,
                RAG chat, news alerts, aid generation, prompts
docs/           project docs, submission answers, UI notes
demo/           hosted-demo build script, onboarding tour, recording plan
demo-site/      Vercel project: replay function and recorded AI answers
docs/readme/    logo and pictures for this README
firestore.rules, firestore.indexes.json, firebase.json
```

## Documentation

| Doc | What's in it |
|---|---|
| [docs/project_documentation.md](docs/project_documentation.md) | Overview, the five AI features, architecture, challenges, roadmap |
| [docs/techstack.md](docs/techstack.md) | Frameworks, libraries and external APIs |
| [docs/hackathon_submission.md](docs/hackathon_submission.md) | KitaHack submission answers |
| [docs/card_ui_recommendations.md](docs/card_ui_recommendations.md) | Shared card design tokens and patterns |
| [demo/README.md](demo/README.md) | How the hosted demo works: what is real, what is replayed, build and re-record |
| [functions/README.md](functions/README.md) | What each Cloud Function does and how to set it up |
| [SETUP.md](SETUP.md), [FIREBASE_SETUP.md](FIREBASE_SETUP.md), [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) | Setup and deployment steps |

## Impact

| Who | What changes |
|---|---|
| **People in need** | Dignified access: help is a private, fast and respectful digital request away. |
| **Volunteers** | Purpose-driven living: every hour is verified, rewarded and built into a "Social CV". |
| **NGOs** | Focused mission: logistics and reporting are handled by AI, so time goes to the cause. |
| **Society** | From fragmented charity to unified resilience: a high-trust, AI-powered ecosystem that makes helping a habit. |

Aligned with the UN Sustainable Development Goals **1** No Poverty, **2** Zero Hunger, **3** Good Health and Well-Being, **10** Reduced Inequalities and **17** Partnerships for the Goals.

## Screens

Captured from the [live demo](https://only-volunteer.vercel.app) signed in as the demo visitor, except Aid Finder, which is from the event build because the live map needs Google Maps billing (see [Honest limits](#honest-limits)).

<table>
  <tr>
    <td width="50%"><img src="docs/readme/home.jpg" alt="Home page with the four pillars: Aid Finder, Donation Drive, Opportunities, Match Me"><br><sub><b>Home.</b> Aid, donate, volunteer and match, all in one place.</sub></td>
    <td width="50%"><img src="docs/readme/analytics.jpg" alt="Analytics with 14 hours and RM150 tiles and a Gemini summary with three suggestions"><br><sub><b>AI analytics.</b> Your numbers plus a Gemini summary and next steps (replayed).</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/match.jpg" alt="Match Me conversation with the visitor's answer and the next question"><br><sub><b>Match Me.</b> A short chat that profiles your causes and skills before matching (replayed).</sub></td>
    <td width="50%"><img src="docs/readme/chatbot.jpg" alt="AI Chatbot answering with a list of donation drives and suggested prompts"><br><sub><b>AI Chatbot.</b> Asked for donation drives, it runs the drives tool and lists them (replayed).</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/drives.jpg" alt="Donation drives with amounts raised against targets"><br><sub><b>Donation drives.</b> Live campaigns from Firestore with progress.</sub></td>
    <td width="50%"><img src="docs/readme/opportunities.jpg" alt="Volunteer opportunities with organisers, slots left and skill tags"><br><sub><b>Opportunities.</b> Volunteer roles and micro-donation requests.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/aid-finder.jpg" alt="Aid Finder with a list of aid resources and a map of Kuala Lumpur"><br><sub><b>Aid Finder</b> (event build). Search, category filter, results and a map.</sub></td>
    <td width="50%"><img src="docs/readme/alerts.jpg" alt="Emergency Alerts with a demo note and alerts for Ipoh, Sabah and Kelantan"><br><sub><b>Emergency alerts.</b> The latest alerts the AI news monitor stored, marked as expired.</sub></td>
  </tr>
</table>

## Team: DANG WANGI

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/readme/farah.png" width="140" alt="Farah"><br><b>Farah</b><br><sub>UI/UX Designer</sub></td>
    <td align="center" width="25%"><img src="docs/readme/khaidhir.png" width="140" alt="Khaidhir"><br><b>Khaidhir</b><br><sub>Flutter Developer</sub></td>
    <td align="center" width="25%"><img src="docs/readme/harry.png" width="140" alt="Harry"><br><b>Harry</b><br><sub>Data Engineer</sub></td>
    <td align="center" width="25%"><img src="docs/readme/azim.png" width="140" alt="Azim"><br><b><a href="https://github.com/Azimlearning">Azim</a></b><br><sub>AI Engineer</sub></td>
  </tr>
</table>

Participants in KitaHack 2026, organised by Google Developer Group on Campus Malaysia.

## Licence

No open-source licence has been chosen, so all rights are reserved: © 2026 Team DANG WANGI. Built for KitaHack 2026.
