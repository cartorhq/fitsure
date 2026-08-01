# FitSure submission package

## Project summary

FitSure by Cartor Labs is an evidence-based fashion purchase decision copilot. It turns virtual try-on from a single-image novelty into a transparent comparison workflow for a real purchase decision.

## Problem statement

Fashion shoppers can see product photos but still struggle to choose between options for a specific occasion, budget, and existing wardrobe. A try-on image alone does not explain which item is worth buying or what compromise it involves.

## Solution statement

FitSure asks for a structured Purchase Brief, compares two or three clothing candidates against the same context, performs one focused YouCam Apparel VTO, and presents comparative decision evidence with Buy, Consider, or Skip for this purpose verdicts.

## Key features

- Purchase Brief: occasion, formality, budget, style, wardrobe, expected use, and priority.
- Local upload previews with replace/remove recovery.
- One real YouCam Apparel VTO for the selected lead candidate.
- Side-by-side Decision Board with deterministic trade-offs.
- Honest Confidence Boundary that states what image-based analysis cannot determine.
- Mock Retailer Recovery that suggests a more suitable alternative rather than pushing an unsuitable purchase.

## Technical highlights

- Next.js App Router with server-only provider integration.
- Sequential File API uploads followed by `POST /s2s/v2.0/task/cloth-v3`.
- Internal polling route for `GET /s2s/v2.0/task/cloth-v3/{task_id}`.
- Validation, parser, error mapping, rate-limit guidance, timeout handling, stale-response protection, and duplicate-submission protection.
- The client never receives the API key or calls YouCam directly.

## Judging highlights

1. **Real retail problem:** FitSure focuses on deciding between alternatives before checkout.
2. **Non-trivial API use:** VTO is part of a validated asynchronous workflow, not a single API wrapper.
3. **Trust by design:** clear limitations, manual retry, and no body or attractiveness scoring.
4. **Retail value:** comparative trade-offs can guide shoppers to a relevant alternative rather than abandoning a purchase.

## Demo steps

1. State the purchase brief: a formal client presentation with a defined budget and existing wardrobe items.
2. Show the two-to-three candidate guardrail.
3. Upload a non-sensitive user image and garment image; show local previews.
4. Start one real VTO and show the processing state.
5. Show the real result on the lead candidate and the labelled mock comparison candidates.
6. Explain the Buy/Consider/Skip verdicts, trade-offs, Confidence Boundary, and mock Retailer Recovery.

## Screenshot checklist

- Purchase Brief and candidate selection at desktop width.
- Local upload preview and recovery controls.
- Processing state with no secret or raw provider data visible.
- Decision Board with one clearly labelled real VTO result.
- Confidence Boundary and mock Retailer Recovery.
- Mobile-width decision flow.

## Draft video script (about 90 seconds)

“Shopping for an important event often means comparing several items without a clear way to choose. FitSure starts with the decision, not the image. I set a Purchase Brief for a formal client presentation, choose two or three candidates, and add local reference images. FitSure sends only one focused candidate to YouCam Apparel Virtual Try-On, then keeps the rest of the Decision Board transparent as comparison evidence. The result is not a beauty score: it explains which option best meets the brief, the compromise involved, and what an image cannot guarantee—like physical fit or comfort. If one option is wrong for this purpose, the mock Retailer Recovery points to a more relevant alternative. FitSure helps shoppers see the outfit and understand the decision.”

## Known limitations

- Image output is visual guidance, not a guarantee of physical fit, comfort, material quality, or real-world color.
- Retailer Recovery is a mock concept.
- Authentication, persistence, analytics, and a production database are not included.
- Only claim real VTO results in a final submission after the budgeted validation is recorded.
