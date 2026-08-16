# HealthConnect Seniors

HealthConnect Seniors is an accessible digital health literacy platform for older adults. It offers technology education, wellness check-ins, reminders, workshops, trusted help contacts, and volunteer support. It does not provide medical advice or replace healthcare professionals.

## Local development

Requirements: Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by the development server.

## Firebase configuration

Create `.env.local` with these public Firebase web-app values:

```text
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_APP_ENV_LABEL=Local Test
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Enable Email/Password Authentication, create Firestore, and deploy `firestore.rules`. Never commit `.env.local`.

Use a development or test Firebase project locally. Non-production environments show a visible banner, controlled by `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_APP_ENV_LABEL`.

## Validation

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run build:pages
```

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds and publishes the static site. In the GitHub repository:

1. Open **Settings → Pages** and select **GitHub Actions** as the source.
2. Add the six Firebase values above as repository secrets under **Settings → Secrets and variables → Actions**.
3. In Firebase Authentication, add `allycat1014.github.io` as an authorized domain.
4. Push to `main`, or run the workflow manually from the Actions tab.

The Pages URL will be:

`https://allycat1014.github.io/healthconnect-seniors/`

## Project continuity

- `AGENTS.md` contains the durable project context and working conventions for future coding agents.
- `docs/NEXT_FEATURES.md` is the living roadmap. Update it whenever features are proposed, prioritized, started, or completed.
- `docs/BETA_READINESS.md` contains the controlled beta launch gates, smoke test, and remaining blockers.
- `docs/COLLABORATION_WORKFLOW.md` explains how collaborators should plan, commit, review, and deploy together.
- `docs/ENVIRONMENT_STRATEGY.md` explains how local, test, and production Firebase environments should stay separated.

## Important privacy boundary

Store only general learning, scheduling, reminder, and support information. Do not collect diagnoses, medical records, test results, insurance numbers, medication doses, or other sensitive medical information.
