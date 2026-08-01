# FitSure by Cartor Labs

FitSure is an evidence-based fashion purchase decision copilot. It helps shoppers compare two or three apparel candidates against one Purchase Brief, understand the trade-offs, and decide what is worth buying for their purpose.

## Problem and solution

Online shoppers often have product photos and size charts but still need to decide which option best matches a specific occasion, budget, and existing wardrobe. FitSure turns that comparison into a structured decision workflow instead of an unexplained style score.

The product evaluates the clothing against the user's stated purpose, never the user's body, attractiveness, or value.

## Core workflow

Purchase Brief → select 2–3 candidates → local image previews → one real Apparel Virtual Try-On → async task polling → Decision Board → comparative evidence → Confidence Boundary → Retailer Recovery.

Only the first selected candidate receives the real YouCam result. The remaining candidates are clearly labelled mock decision evidence.

## Key features

- Controlled, accessible Purchase Brief with validation and retained values.
- Local JPG/PNG upload, replace, remove, and object-URL cleanup.
- Candidate guardrail: minimum two, maximum three.
- Server-only YouCam Apparel VTO integration with sequential image uploads and one active task.
- Three-second polling with a one-minute timeout, stale-response protection, and explicit manual retry.
- Decision Board with Buy, Consider, and Skip for this purpose verdicts.
- Honest Confidence Boundary and clearly labelled mock Retailer Recovery.

## Architecture

```text
React UI
  → /api/try-on (validation + task creation)
  → /api/try-on/[taskId] (polling status)
  → server-only YouCam client
  → parser, validation, polling, and error mapping helpers
```

The browser sends image files only to FitSure's internal routes. `YOUCAM_API_KEY` is read server-side only and must never be exposed as a public variable.

## Local setup

Use Node.js 22.23.1 and npm 10.9.8. Install dependencies from the committed lockfile, then copy the environment template:

```bash
npm ci
copy .env.example .env.local
npm run dev
```

Required environment variable names:

```text
YOUCAM_API_KEY
```

Never commit `.env.local`, API keys, uploaded images, build output, or logs.

## Quality commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Vercel deployment

FitSure is a standard Next.js App Router application; Vercel detects the framework without a custom `vercel.json`.

1. Import `cartorhq/fitsure` into Vercel.
2. Use the default build settings (`npm ci`/automatic install and `npm run build`).
3. Add `YOUCAM_API_KEY` in Vercel Project Settings for Preview and Production; do not place it in the repository or use a `NEXT_PUBLIC_` prefix.
4. Deploy a preview branch, test the internal API flow, then promote only after validation.

No persistent filesystem storage is required. VTO files are processed in the request flow and the app does not depend on local development paths.

## Safety and limitations

FitSure can compare visual styling, color relationships, occasion alignment, wardrobe compatibility, and relative versatility. It cannot guarantee physical fit, final size, comfort, fabric feel, stitch quality, movement, or perfect real-world color accuracy.

Retailer Recovery is a mock concept. Persistence, authentication, analytics, and a production database are intentionally out of scope.

## Submission materials

See [submission package](docs/submission.md) for the problem statement, solution statement, judging highlights, demo flow, screenshot checklist, and video script. See [deployment guide](docs/deployment.md) for the production checklist.

## License

FitSure's original code is available under the [MIT License](LICENSE). The YouCam API, Perfect Corp services, models, outputs, trademarks, and third-party assets remain subject to their respective owners' terms; this license does not grant rights to those services or materials.
