# Flight AA21: design direction

The contract every change to this site keeps. If a change breaks a line here, change this file first, on purpose.

## The idea

One continuous flight: Madurai, Dubai, Tempe, then your team. Nine chapters, each a stage of the trip, read top to bottom. The departures board opens the story and an arrivals board closes it.

## Kind and dials

- Kind: an Experience page (a portfolio told as a story), with Read sections inside it.
- Motion: high at three moments only (the takeoff, the cloud punch-through, the touchdown); at or below reading pace everywhere people read.
- Density: one idea per screen. Projects get a screen each.
- Personality: precise and calm, like airport wayfinding, with one loud colour.

## Palette: two quiet, one loud

| Token | Value | Use |
| --- | --- | --- |
| night | #05070d | night sky, page base |
| midnight | #0b1a3a | night chapters, deep panels |
| sky | #5aa9ff | daylight chapters |
| cloud | #f4f7fb | text on night, cloud white chapters |
| ink | #070a12 | text on day and cloud |
| taxi | #2f5bff | the one loud colour: the main action, the placed stamp, the live row |
| taxi-night | #8fb0ff | taxi blue where it sits on night |

Every other colour is a mix of these (`color-mix` in oklab). No new hues, no purple, no gradient text. The sky owns whole screens; it never sits behind cards as decoration. Chapters blend into each other through short sky bands (dusk, dawn, cabin lights dimming), never a hard edge.

## Type

- Big Shoulders Display (OFL) for headings, uppercase, weights 800 to 900.
- Switzer (Fontshare FFL) for body text at 18px.
- Barlow Semi Condensed (OFL) for flight data only: boards, times, altitudes, the status pill, codes. Never as decoration.

Body text never animates. Headlines reveal once, by masked lines.

## Motion

| Token | Value |
| --- | --- |
| enter | cubic-bezier(0.16, 1, 0.3, 1) |
| exit | cubic-bezier(0.7, 0, 0.84, 0) |
| move | cubic-bezier(0.65, 0, 0.35, 1) |
| press | scale 0.97, under 100ms |
| UI open | 200 to 260ms, from its trigger |
| UI close | 100 to 150ms |

- Scroll is never hijacked. Pinned scenes scrub with ScrollTrigger; Lenis smooths the wheel on desktop only; phones keep native scroll.
- Everything reverses: scroll back and every scene rewinds from wherever it is.
- Only transform, opacity and clip-path animate. Heavy scenes (canvas, 3D) render only on screen.
- Things grow from what was tapped (the route menu from the pill, a story from its stamp).
- Nothing flashes more than three times a second. The approach lights flash each light once every two seconds.
- Reduced motion: no pins, no 3D, finished frames, colour changes as short fades.

## 3D

One hero moment: the jet at touchdown. Modeled in code, an environment for reflections, one key light, a soft contact shadow. Pixel ratio capped at 2 and stepped down if frames run slow. Loaded only near the landing; low-power devices and reduced motion get the drawn jet.

## Content rules

- Every fact comes from the resume or the plan. Demos are illustrations and say so.
- Kept off the site: phone number, GPA, visa status, student ID, home or mailing address, teammates' names, unbuilt ideas.
- No em dashes anywhere. No line about how the site was made.

## Checks

`npm run check` against a served build (`npm run build && npm start`): overflow at 1440, 390 and 320, page errors, axe at WCAG 2.2 AA with zero violations, and a screenshot of every chapter. Lighthouse runs on every push with the budgets in `lighthouserc.json`.
