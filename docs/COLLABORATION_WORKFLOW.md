# HealthConnect Seniors — Collaboration Workflow

Use this workflow so both collaborators know what is planned, what is in progress, and what is safe to ship.

## Source of Truth

GitHub repository:

`https://github.com/allycat1014/healthconnect-seniors`

Primary branch:

`main`

Primary plan:

- `docs/BETA_READINESS.md`
- `docs/NEXT_FEATURES.md`
- `docs/ENVIRONMENT_STRATEGY.md`

`main` should always be buildable and safe to deploy.

## Daily Working Loop

Before starting work:

```bash
cd /Users/hiren/healthconnect-seniors
git pull
npm install
```

Pick one checklist item from `docs/BETA_READINESS.md` or `docs/NEXT_FEATURES.md`.

While working:

- Keep changes focused on one feature or fix.
- Do not commit `.env.local`.
- Do not collect or add medical/sensitive health information.
- Preserve demo mode unless the task explicitly changes it.
- Update the relevant checklist when the work changes beta readiness.

Before committing:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

For deployment-related changes, also run:

```bash
npm run build:pages
```

Commit:

```bash
git add <changed files>
git commit -m "Short description"
git push
```

## Branch Strategy

For small docs or low-risk fixes, committing to `main` is acceptable while the project is small.

For product features, use a short feature branch:

```bash
git checkout -b feature/password-recovery
```

Then open a pull request into `main` so the other collaborator can review it.

Recommended branch names:

- `feature/password-recovery`
- `feature/profile-settings`
- `feature/beta-consent`
- `fix/firestore-rules`
- `docs/beta-readiness`

## Work Board

Use this lightweight status model in `docs/NEXT_FEATURES.md`:

- Now: work needed before beta or current deployment.
- Next: near-term product features.
- Later: useful but not beta-blocking.
- In progress: one active item per collaborator.
- Completed: dated outcomes, not just task names.

When starting work, move the item into **In progress** with owner and date.

Example:

```text
- [ ] 2026-08-15 — Hiren — Password recovery flow
```

When finished, move it to **Completed** with a short result.

## Current Priority Order

1. Decide whether day-to-day work stays on `main` or moves to feature branches.
2. Verify local/test and production Firebase environments are separated.
3. Verify public GitHub Pages deployment.
4. Add beta consent/privacy notice.
5. Add password recovery.
6. Add profile/account settings.
7. Document manual volunteer setup.
8. Replace stale starter tests with app smoke tests.

## Review Checklist

Before merging or deploying a feature, confirm:

- [ ] It respects the no-medical-advice boundary.
- [ ] It does not ask for diagnoses, doses, medical records, insurance numbers, symptoms, or test results.
- [ ] It has clear loading, success, error, and empty states.
- [ ] It works with keyboard navigation.
- [ ] It works with large text and simple navigation.
- [ ] It keeps demo mode working.
- [ ] It does not require switching Firebase projects from hidden UI.
- [ ] Any non-production environment is visibly labeled.
- [ ] It passes TypeScript and build checks.
- [ ] It updates roadmap/docs when beta readiness changes.

## Deployment Routes

GitHub Pages should be the long-term shared deployment path because both collaborators can see the source, history, and Actions runs.

Current GitHub Pages URL:

`https://allycat1014.github.io/healthconnect-seniors/`

Sites can be used for quick previews:

`https://healthconnect-seniors.realhrk1.chatgpt.site`

Avoid treating Sites as the source of truth. If Sites has a newer version, push the matching code to GitHub as soon as possible.
