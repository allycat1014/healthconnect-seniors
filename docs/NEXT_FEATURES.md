# HealthConnect Seniors — Next Features

This is the living product roadmap. Update it during planning conversations so the next development session can resume from any machine.

For beta launch gates and collaboration flow, also read:

- `docs/BETA_READINESS.md`
- `docs/COLLABORATION_WORKFLOW.md`
- `docs/ENVIRONMENT_STRATEGY.md`

## Now

- [ ] Verify Firebase environment separation
  - Create or confirm a local/test Firebase project.
  - Keep production Firebase separate from local and hosted testing.
  - Confirm the non-production banner appears outside production.
- [ ] Enable GitHub Pages with GitHub Actions and verify the public URL.
- [ ] Add beta consent/privacy notice before real users enter the dashboard.
- [ ] Document account/data deletion request process.
- [ ] Document manual volunteer/admin setup process.

## Next

- [ ] Password recovery
  - Add an accessible “Forgot password?” flow using Firebase password-reset email.
- [ ] Profile and account settings
  - Let seniors update their display name and accessibility preferences.
- [ ] Contact sharing safeguards
  - Review volunteer-assisted contact setup permissions and add an audit-friendly confirmation flow.
- [ ] Wellness history
  - Add month navigation and an accessible history table alongside the weekly chart.
- [ ] Reminder reliability
  - Explore email/SMS reminder services while keeping medication content non-clinical.

## Later

- [ ] Multilingual interface, starting with Spanish.
- [ ] Workshop calendar and capacity management.
- [ ] Volunteer scheduling and senior-to-volunteer matching improvements.
- [ ] Admin reporting exports for attendance, confidence surveys, and community impact.
- [ ] Technology-help assistant with strict non-medical boundaries.

## In progress

Move actively implemented work here with an owner and start date.

## Completed

- [x] 2026-08-16 — Added explicit local/test/production environment strategy and visible non-production banner.
- [x] 2026-08-16 — Restored GitHub collaboration flow and pushed account-creation work to `main`.
- [x] 2026-08-15 — Added controlled beta readiness checklist and collaboration workflow docs.
- [x] 2026-08-11 — Production-ready senior account creation with accessibility preferences, email verification send, privacy confirmation, enriched Firestore profiles, and first-run setup checklist.
- [x] 2026-08-11 — Firebase production setup verified locally with Node 22, Firebase config values, Firestore, and deployed app-specific security rules.
- [x] 2026-08-06 — Added accessible creation actions for custom wellness tasks, reminders, and appointments.
- [x] 2026-07-27 — Accessible Firebase email/password sign-up with Firestore senior profiles.
- [x] 2026-07-27 — Per-user trusted contacts and wellness entry storage paths.
- [x] 2026-07-27 — GitHub Pages build workflow and portable project-context documentation.

## Feature discussion template

Copy this section for each newly discussed feature:

```text
Feature:
Problem it solves:
Primary user:
Proposed experience:
Data or privacy considerations:
Accessibility requirements:
Dependencies:
Open questions:
Priority:
Status:
```
