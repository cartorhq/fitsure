# FitSure by Cartor Labs

Built by Muhamad Ridwan Alfarizi.

FitSure is an evidence-based fashion purchase decision copilot. It helps shoppers compare several apparel candidates against one purchase brief, understand the trade-offs, and decide what is worth buying for their purpose.

## Problem and users

Online shoppers can see product photos and size charts, yet still lack a clear way to compare options for a specific occasion, budget, and existing wardrobe. FitSure is for people deciding between two or three clothing candidates before checkout.

## Core workflow

Purchase Brief → Multi-item Virtual Try-On → Side-by-Side Decision Board → Comparative Decision Evidence → Honest Confidence Boundary → Retailer Recovery.

Its differentiator is comparative decision evidence: it explains why one candidate is stronger than another in the same context instead of showing a mysterious compatibility score.

## Sprint 1 scope

Sprint 1 builds a responsive, local-only core experience using deterministic mock fixtures. It includes a purchase brief, local user-photo preview, two-to-three candidate selection, simulated processing, a side-by-side decision board, comparative explanation, confidence boundary, and mock retailer recovery.

YouCam Apparel Virtual Try-On integration is intentionally deferred to Sprint 2. This project makes no YouCam API calls, no Supabase connection, and contains no credentials.

Sprint 1 implementation status: the core mock flow is complete; live API wiring, persistence, authentication, and deployment are intentionally out of scope.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- ESLint

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` only when later integrations require it. Never commit local environment files.

## Repository structure

```text
src/app        Application routes and global styling
src/data       Replaceable mock fixtures
src/lib        Deterministic mock decision logic
src/types      Shared TypeScript models
```

## Safety and confidence boundary

FitSure may help compare visual styling, color relationship, occasion alignment, wardrobe compatibility, relative versatility, and candidates. It does not guarantee physical fit, final size, comfort, fabric feel, stitch quality, movement, or perfect real-world color accuracy. It never rates a person’s body or attractiveness.
