# Vercel deployment guide

## Production requirements

- Framework: Next.js App Router.
- Node runtime: 22.23.1.
- Build: `npm run build`.
- Server routes: `/api/try-on` and `/api/try-on/[taskId]` run as Node.js serverless functions.
- Required server environment variable: `YOUCAM_API_KEY`.

No `vercel.json` is required: the repository uses Vercel's standard Next.js detection and has no custom output directory, rewrite, or persistent filesystem requirement.

## Deployment checklist

1. Import `cartorhq/fitsure` into Vercel.
2. Create a preview deployment from `sprint-5-deployment-submission`.
3. Add `YOUCAM_API_KEY` through Vercel Project Settings for Preview and Production. Never put its value in a repository file or a public environment variable.
4. Confirm Vercel detects Next.js and runs the production build successfully.
5. Perform a preview smoke test: Purchase Brief, upload previews, candidate guardrails, safe missing-key behavior in an environment without the key, and one budgeted real VTO only in the configured environment.
6. Inspect browser console and network traffic: the browser must call only FitSure internal routes, never YouCam directly.
7. Promote the validated preview to Production.

## Operational limits

- One active VTO task per browser flow.
- The UI polls every three seconds and stops after one minute, success, failure, cancellation, or a stale run.
- Retrying is manual. Do not use deployment checks to force provider rate-limit, insufficient-balance, or timeout states.

## Current validation boundary

The deployment configuration and local production build are ready for review. A Sprint 5 provider check attempted one safe happy-path run, but it stopped at the first file-upload stage without a provider response; no task or generated image was created. Do not claim a new real-VTO result from this sprint until a configured preview environment completes one budgeted happy-path run.
