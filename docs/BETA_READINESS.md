# HealthConnect Seniors — Controlled Beta Readiness

This is the shared launch plan for moving HealthConnect Seniors from prototype to a small, controlled beta with real users.

## Current Readiness

Status: Not ready for real senior beta users yet.

Estimated distance to controlled beta: about 72 percent complete.

The core product exists, Firebase is connected, Firestore rules are deployed, and the app has been published through Sites. The remaining work is mostly operational hardening, privacy, support, and quality gates.

## Beta Goal

Run a small, closely supported pilot with 3-5 trusted senior users and 1-2 volunteer/admin helpers. The pilot should validate whether seniors can create accounts, understand the privacy boundary, save basic information, and ask for help without confusion.

This beta is for technology education only. It must not collect diagnoses, medication doses, test results, insurance numbers, medical records, symptoms, treatment questions, or emergency requests.

## Critical Path Checklist

### 1. Source Control and Collaboration

- [x] Add `rhiren` as a collaborator with Write access on `allycat1014/healthconnect-seniors`.
- [x] Push the account-creation and beta-planning commits to GitHub.
- [x] Confirm both collaborators can run `git pull` and see the latest code.
- [ ] Decide whether day-to-day work goes directly to `main` or through feature branches.
- [ ] Keep `main` deployable at all times.

Exit gate: Both collaborators can pull, commit, and push without permission errors.

### 2. Hosted Firebase Configuration

- [ ] Create or confirm a separate development/test Firebase project.
- [ ] Keep local `.env.local` pointed at the development/test Firebase project.
- [ ] Set `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_APP_ENV_LABEL` for each environment.
- [ ] Confirm non-production environments show the visible test banner.
- [ ] Confirm production does not show the test banner.
- [ ] Confirm GitHub Actions has all six `NEXT_PUBLIC_FIREBASE_*` secrets.
- [ ] Confirm Firebase Authentication has Email/Password enabled.
- [ ] Confirm Firestore exists in the `healthconnect-seniors` Firebase project.
- [ ] Confirm app-specific Firestore rules are deployed, not temporary open rules.
- [ ] Add deployed domains as Firebase authorized domains:
  - `allycat1014.github.io`
  - `healthconnect-seniors.realhrk1.chatgpt.site`
- [ ] Confirm the live hosted app can create a real account.

Exit gate: A real test user can sign up on the public beta URL and persist data after logout/login.

### 3. Account and Data Flows

- [ ] Create at least 3 test senior accounts.
- [ ] Verify email verification is sent.
- [ ] Verify login persists after browser refresh.
- [ ] Verify wellness check-in saves to `users/{uid}/wellness_entries`.
- [ ] Verify trusted contacts save to `users/{uid}/contacts`.
- [ ] Verify reminders save to `users/{uid}/reminders`.
- [ ] Verify appointments save to `users/{uid}/appointments`.
- [ ] Verify users cannot see another user's personal records.
- [ ] Document how to manually delete a beta user's account and Firestore data.

Exit gate: All account and personal data flows pass with real Firebase users.

### 4. Privacy and Consent

- [ ] Add a beta consent or participation notice before users enter the dashboard.
- [ ] Explain that the app is a pilot and not medical care.
- [ ] Explain what data is stored.
- [ ] Explain what users must not enter.
- [ ] Explain who can access their data.
- [ ] Explain how to request data deletion.
- [ ] Add a visible support contact or support request path for beta participants.

Exit gate: A new beta participant can understand the privacy boundary before saving data.

### 5. Volunteer/Admin Controls

- [ ] Document how to create a volunteer account.
- [ ] Document how to safely set `role: "volunteer"` in Firestore.
- [ ] Confirm ordinary signup cannot create volunteer/admin users.
- [ ] Confirm volunteer users can manage workshops and help requests.
- [ ] Confirm volunteer access to senior contacts is intentional and reviewed.
- [ ] Add contact-sharing safeguards or an audit-friendly confirmation flow.

Exit gate: Volunteer access is deliberate, documented, and tested.

### 6. Beta Support Operations

- [ ] Create a short onboarding script for first beta sessions.
- [ ] Create a test script for what each participant should try.
- [ ] Decide who monitors Firebase/Auth issues during beta.
- [ ] Decide who responds to user questions.
- [ ] Create a simple issue log for bugs, confusion, and feature requests.
- [ ] Define the rollback plan if the public app breaks.

Exit gate: The team knows how to support users during the pilot.

### 7. Quality Gates

- [ ] `npx tsc --noEmit` passes.
- [ ] `npm run lint` has no errors.
- [ ] `npm run build` passes.
- [ ] `npm run build:pages` passes.
- [ ] Replace or remove stale starter tests.
- [ ] Add a simple smoke test checklist.
- [ ] Test on desktop Chrome/Safari.
- [ ] Test on a mobile browser.
- [ ] Test large text and simple navigation.

Exit gate: The app builds cleanly and passes the manual beta smoke test.

## Manual Beta Smoke Test

Run this before inviting each new beta group.

- [ ] Open the public app URL.
- [ ] Create a new senior account.
- [ ] Confirm email verification prompt appears.
- [ ] Log out.
- [ ] Log back in.
- [ ] Save a wellness check-in.
- [ ] Add one trusted contact.
- [ ] Add one general reminder.
- [ ] Add one appointment.
- [ ] Register for a workshop.
- [ ] Submit a help request.
- [ ] Log in as a volunteer/admin test account.
- [ ] Confirm the help request appears.
- [ ] Confirm no medical or sensitive data is requested by the app.

## Beta Entry Criteria

Do not invite real beta users until all of these are true:

- [x] GitHub collaboration is working.
- [ ] Local/test and production Firebase environments are separated.
- [ ] Non-production environments show the visible test banner.
- [ ] The public beta URL reflects the latest GitHub `main`.
- [ ] Real Firebase signup works on the public beta URL.
- [ ] Firestore rules are app-specific and deployed.
- [ ] Beta consent/privacy notice exists.
- [ ] Account/data deletion process is documented.
- [ ] Volunteer/admin setup is documented.
- [ ] Manual smoke test passes.

## Suggested Beta Size

Start with 3-5 trusted senior users and 1-2 helpers. Have a team member present during first use. Expand only after the first group completes the smoke-test journey with minimal confusion.

## Known Limitations Before Beta

- Password recovery is not implemented yet.
- Profile/account settings are not implemented yet.
- Volunteer/admin role setup is manual.
- Reminder notifications are browser/device-dependent and not guaranteed.
- Some tests still reflect starter project assumptions and need cleanup.
- Environment separation still needs to be verified with real local/test and production Firebase projects.
