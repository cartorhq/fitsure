# FitSure by Cartor Labs

Built by Muhamad Ridwan Alfarizi.

FitSure is an evidence-based fashion purchase decision copilot. It helps shoppers compare several apparel candidates against one purchase brief, understand the trade-offs, and decide what is worth buying for their purpose.

## Problem and users

Online shoppers can see product photos and size charts, yet still lack a clear way to compare options for a specific occasion, budget, and existing wardrobe. FitSure is for people deciding between two or three clothing candidates before checkout.

## Core workflow

Purchase Brief → Multi-item Virtual Try-On → Side-by-Side Decision Board → Comparative Decision Evidence → Honest Confidence Boundary → Retailer Recovery.

Its differentiator is comparative decision evidence: it explains why one candidate is stronger than another in the same context instead of showing a mysterious compatibility score.

## Current MVP scope

Sprint 1 is complete: the responsive core experience includes a Purchase Brief, local user-photo preview, two-to-three candidate selection, deterministic Decision Board, comparative explanation, Confidence Boundary, and mock Retailer Recovery.

Sprint 2 adds the server-side YouCam Apparel Virtual Try-On workflow: validated JPG/PNG input, sequential image upload, one cloth-v3 task at a time, 3-second polling, a 60-second timeout, response parsing, and mapped errors. The UI distinguishes the one real VTO candidate from mock decision evidence.

Sprint 3 completes the local upload lifecycle: each preview can be replaced or removed, selected previews are cleaned up when they change or the page unmounts, and recoverable errors now provide an explicit action to return to the brief.

Sprint 4 hardens the MVP runtime: only one submission can be active, stale polling responses are ignored, polling timers are cleared on terminal states and unmount, and failed requests provide a safe manual retry path. Rate limits, insufficient balance, timeouts, and server configuration errors remain explicit and never trigger automatic retries.

Real VTO success remains **unverified in this working copy** until a local `.env.local` with `YOUCAM_API_KEY` is present and one budgeted happy-path test is run. No credential is committed. Supabase, persistence, authentication, and deployment remain out of scope.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- ESLint

## Local development

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

Copy `.env.example` to `.env.local` only when later integrations require it. Never commit local environment files.

## Repository structure

```text
src/app        Application routes and global styling
src/data       Replaceable mock fixtures
src/lib        Decision logic and server-side YouCam client/helpers
src/types      Shared TypeScript models
```

## Safety and confidence boundary

FitSure may help compare visual styling, color relationship, occasion alignment, wardrobe compatibility, relative versatility, and candidates. It does not guarantee physical fit, final size, comfort, fabric feel, stitch quality, movement, or perfect real-world color accuracy. It never rates a person’s body or attractiveness.
