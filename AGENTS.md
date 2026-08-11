# HealthConnect Seniors — Agent Context

Read this file before making changes. Keep it current when architecture, deployment, data paths, or project decisions change.

## Product

HealthConnect Seniors helps adults aged 60+ confidently use digital health technology. It is a community technology education platform, not a medical app. Never add medical advice, diagnoses, dosage recommendations, treatment guidance, or language that replaces healthcare professionals.

## Experience principles

- Preserve the calm white, soft-blue, navy, and muted-teal design.
- Use simple language, large type, large touch targets, high contrast, clear labels, keyboard support, and screen-reader-friendly markup.
- Avoid clutter and unnecessary navigation depth.
- Keep demo mode working unless a task explicitly changes it.
- Provide visible loading, success, error, and empty states.

## Architecture

- Next.js 16, React 19, TypeScript, Tailwind CSS, Lucide React, Recharts.
- The main client interface is `app/components/HealthConnectApp.tsx`.
- Authentication state and Firebase sign-in/sign-up live in `app/providers/AuthProvider.tsx`.
- Firebase initialization is centralized in `app/lib/firebase.ts`.
- Firestore/local demo collection behavior is centralized in `app/hooks/useCloudCollection.ts`.
- Shared interfaces are in `app/types/platform.ts`.
- Firestore security rules are in `firestore.rules`.
- The catch-all route renders the same client application for named product routes.

## Firebase data model

- User profile: `users/{uid}` with `name`, `email`, `role`, `accessibility`, `profileSetupStarted`, `createdAt`, and `updatedAt`.
- Trusted contacts: `users/{uid}/contacts`
- Wellness check-ins: `users/{uid}/wellness_entries`
- Other existing user collections include reminders, appointments, and saved resources.
- User profiles default to role `senior`; volunteer/admin access must be intentional and protected by rules.
- Senior signup sends Firebase email verification when available, but the dashboard remains usable while verification is pending.

## Demo accounts

- Senior: `senior@healthconnect.demo` / `Senior123!`
- Volunteer: `volunteer@healthconnect.demo` / `Volunteer123!`

Demo data stays in browser storage. Real signed-in user data uses Firestore.

## Commands

```bash
npm install
npm run dev
npx tsc --noEmit
npm run lint
npm run build
npm run build:pages
```

## Deployment

- GitHub repository: `https://github.com/allycat1014/healthconnect-seniors`
- GitHub Pages: `https://allycat1014.github.io/healthconnect-seniors/`
- Pages is built by `.github/workflows/deploy-pages.yml`.
- The existing Sites deployment metadata in `.openai/hosting.json` must be preserved.
- GitHub Pages uses the `GITHUB_PAGES=true` static-export configuration and repository base path.
- Firebase browser configuration is supplied through environment variables/secrets. Never commit Firebase values or `.env.local`.

## Working agreement

1. Read `docs/NEXT_FEATURES.md` before starting feature work.
2. Move the selected feature into **In progress** before implementation.
3. Preserve unrelated user changes.
4. Run TypeScript, lint, the normal production build, and the Pages build when deployment-related code changes.
5. Update this file when durable project context changes.
6. Move finished roadmap items to **Completed** with the date and a short outcome.
