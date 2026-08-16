# HealthConnect Seniors - Environment Strategy

Use separate environments instead of a hidden production/test toggle in the app.

## Decision

Do not add a hidden UI control that switches Firebase projects. The safer collaboration model is:

- Local development uses a development or test Firebase project.
- Preview or test deployments use a clearly labeled test Firebase project.
- Production uses the production Firebase project.
- Any non-production environment shows a visible banner at the top of every page.

This prevents accidental production writes during testing and keeps beta data easier to clean up.

## Environment Variables

Set these in `.env.local` for local development:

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

For a hosted test deployment, use:

```text
NEXT_PUBLIC_APP_ENV=test
NEXT_PUBLIC_APP_ENV_LABEL=Hosted Test
```

For production, use:

```text
NEXT_PUBLIC_APP_ENV=production
NEXT_PUBLIC_APP_ENV_LABEL=Production
```

If `NEXT_PUBLIC_APP_ENV` is not set, local development defaults to `development` and production builds default to `production`.

## Firebase Project Plan

Recommended projects:

- `healthconnect-seniors-dev` or similar for local testing.
- `healthconnect-seniors` for production beta data.

Both projects should have:

- Email/Password Authentication enabled.
- Firestore created.
- App-specific `firestore.rules` deployed.
- The correct authorized domains configured.

## Testing Rules

- Use test accounts for local and hosted test environments.
- Use obvious account names such as `hiren-test+senior1@...` if your email provider supports aliases.
- Do not enter real senior participant data in development or test projects.
- Before inviting real beta users, verify production signup and Firestore writes with one clearly labeled production test account.
- Delete production test data before onboarding real users.

## Quality Gate

Before beta use:

- [ ] Local app shows the `Local Test` banner.
- [ ] Hosted test app shows a non-production banner.
- [ ] Production app does not show a test banner.
- [ ] Local/test accounts write only to the test Firebase project.
- [ ] Production test account writes only to the production Firebase project.
- [ ] Firestore rules are deployed in both Firebase projects.
