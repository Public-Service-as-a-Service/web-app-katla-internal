# Pull Request

## Description

Briefly describe what was changed and why (for both frontend and backend if relevant).

## Background & Motivation

Why was this change needed? Describe any related issues if applicable.

Closes #

## How it was tested

What did you run, and what did you see? For example: `yarn verify`, a new Playwright test, tried in the browser with the test schema.

## Screenshots

Before and after, for changes to the interface. Remove this section if it does not apply.

## General Checklist

- [ ] PR follows code style and standards
- [ ] `yarn verify` passes locally (lint, format, type check, knip, unit tests and build)
- [ ] E2E tests (Playwright) have been executed, and new tests have been added if required
- [ ] SonarCloud quality gate passes
- [ ] API changes are documented (OpenAPI/README)
- [ ] Environment variables updated if necessary (`.env` examples and README)
- [ ] No secrets, keys or personal data in code, test data or screenshots
- [ ] The PR is small enough to review in about fifteen minutes, otherwise split it

## Forms and schemas

Remove this section if the PR does not touch forms or schemas.

- [ ] JSON schemas and UI schemas follow the schema guideline (`docs/riktlinje-formularscheman.md`)
- [ ] Only canonical widget names are used (`TextWidget`, `RadiobuttonWidget` and so on)
- [ ] Conditions, `x-stops` and `x-attachments` only point at fields that exist
- [ ] A change to the data is a new schema version, a change to the layout is a `PUT` on the UI schema

## Manual Regression Testing – REQUIRED

The author of the PR **must** verify that the changes do not break existing functionality.

### Frontend – Next.js

- [ ] All affected pages render correctly (SSR/CSR)
- [ ] Navigation works
- [ ] API calls from the frontend continue to work
- [ ] Any forms/flows function correctly, including fields shown and hidden by conditions
- [ ] Mobile/desktop tested (if relevant)

### Backend – Express.js

- [ ] Affected endpoints behave as expected
- [ ] No changes break existing contracts
- [ ] Error handling works correctly
- [ ] Logging behaves normally
- [ ] Protected endpoints validated (auth/session)

## Notes for the reviewer

Anything to look at in particular, a decision you are unsure about, or something deliberately left for later. Remove this section if it does not apply.
