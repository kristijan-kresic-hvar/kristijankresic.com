# PRD: motion and speed pass (phase 7)

Owner's requests, 2026-12-11, after two motion faults he found by hand were fixed:

- "please run checks for similar issues like these 2 on whole site and use gauntlet loop until perfect without issues."
- "make sure to check all screens"
- "also prepare the site for best possible lighthouse scores and lcp times."
- "i go to sleep now you work, if you have any questions hold them off until i come back"

The two faults, in his words:

1. "the double flashing sometimes occuring when I hover over different projects in hero, change from project featured image to project featured image should be smooth." Then: "single motion". Cause: a second hover arrived while the first picture change was still running, and the running one was cut short. Fixed in b67e1cf.
2. "when opening project by clicking on it i dont see the featured notes stagger animation, i see it only when i refresh the page." Cause: after an in-site click the picture was already loaded, so the entrance played out under the page transition. Fixed in e79432c.

This pass looks for the same two kinds of fault in every moving thing on every page and window shape, fixes what it finds, and then makes the site as fast as it can be without changing how it looks or moves. It adds no feature, section, effect or visual idea.

## Where things are

- Motion in CSS: `src/app/globals.css`, `src/components/hero/hero-stage.css`. Motion in script: `src/components/hero/` (`hero-stage.tsx`, `opening.ts`, `stage-motion.ts`, `rail-drag.ts`, `field-canvas.ts`), `src/components/` (`reveals.tsx`, `annotated-shot.tsx`, `screens.tsx`, `plate.tsx`, `page-fade.tsx`, `ending.tsx`, `contact-form.tsx`, `copy-button.tsx`), `src/app/work/[slug]/page.tsx`.
- Page changes use React's `ViewTransition` (the lead picture travels from the landing to the case study; the rest fades).
- Pages: `/`, `/about/`, the ten case studies under `/work/<slug>/`, `/thanks/`, `/not-sent/`, the 404 page.
- Dev server: http://localhost:3000 (already running; never start, stop or restart it). Static builds, each served with compression: the phase's start commit on http://localhost:4100, the commit before both fixes (0891867) on http://localhost:4101, the working tree's own `out/` on http://localhost:4102 (whatever `npm run build` wrote last).
- Check: `npm run check` (judge it by its own exit code; format is not part of it; never run prettier or any formatter). Layout sweep: `npm run -s check:layout -- --quick`.
- Earlier rules this pass keeps: `docs/prd-interaction-pass.md` (S1 to S8, K1 to K9), `docs/prd-proof-pass.md` (R4 to R8, L1).

## Words

- A motion: anything that changes over time on screen. A CSS animation or transition, a page transition, a scroll-driven effect, a scripted movement, a canvas drawing loop.
- An interruption: any input that arrives while a motion is running and changes what that motion is heading for. A second hover or focus, a second click or tap, a swipe, a scroll, a key press, a resize or rotation, leaving the page, coming back.
- An arrival path: how the visitor got to the page. (a) typed address or fresh load at the top, (b) reload at the top, (c) reload part-way down, (d) in-site click from each place that links there (hero row, hero rail card on touch, Earlier work row, next project block, nav, in-text link), (e) browser back, (f) browser forward.
- At rest: after every motion has finished and nothing is hovered, focused or pressed.

## All screens

Every criterion in M2, M3 and M5 holds on every page where the motion exists, in Chromium and in WebKit (Playwright's), at these window shapes: 390x844 touch, 430x932 touch, 768x1024 touch, 820x1180 touch, 1024x768 touch, 1180x820 touch, 1024x768 mouse, 1440x900 mouse, 1920x1080 mouse, 1920x600 mouse. A motion that exists only at some shapes is tested at each shape where it exists. A milestone does not pass on one engine or one shape alone.

## Hard rules

- K1. The look at rest is frozen. At rest, every page at HEAD is the same as at the start commit (http://localhost:4100): same element boxes and same full-page picture at 1024x768, 1440x900 and 1600x900 with a mouse, and no layout difference at the touch shapes above. A speed change that alters a picture file must keep it visually the same (same crop, same size on screen, no visible loss).
- K2. Motion stays quiet and stays the owner's. No new effect. No motion is removed, shortened, lengthened, delayed or re-eased unless a criterion below requires it, and then by the smallest change. The owner likes motion subtle: when two fixes work, take the quieter one.
- K3. Under `prefers-reduced-motion: reduce` nothing moves, and everything is present at rest on every arrival path.
- K4. The page stays complete with JavaScript off.
- K5. `npm run check` exits 0. Changed logic has a unit test that fails on the old code. A test for behaviour this pass changes is rewritten for the new behaviour, never deleted without a replacement and never loosened.
- K6. No new dependency in `package.json`. Tools already on the machine may be used for measuring (playwright-cli; Lighthouse 13 at `~/.npm/_npx/0f94ee7615faf582/node_modules/.bin/lighthouse`).
- K7. Never send a contact message, never call the mail service. The form may only be exercised with empty or invalid fields. No secret in the repo.
- K8. Do not touch `AGENTS.md`, `.gauntlet/guard`, hosting or DNS settings, or the PRDs under `docs/`. Do not launch, quit or script Safari. Do not push.
- K9. The owner's name, email and other personal details never go to an outside service. Lighthouse and every other measuring tool run against localhost only; the orchestrator alone measures the hosted preview.
- K10. The owner is asleep. Nothing may wait for him. A question only he can answer goes to `.gauntlet/open-facts.md` in one line (the question, the place it affects, the numbers) and the work goes on with the choice that changes least.
- K11. No wording change that a visitor can read or hear.

## M1: every motion is listed and can be measured

- V1. `.gauntlet/motion/inventory.md` lists every motion on the site, one row each: what moves, where it is defined (file and line), what starts it, the pages and window shapes it exists on, every input that can interrupt it, and the arrival paths that apply. It is built from the code (every `animation`, `transition`, `@keyframes`, `view-transition` rule, scroll timeline, `requestAnimationFrame` loop, observer and timer that changes what is seen), then checked against the running pages with `document.getAnimations()` while each trigger is fired. A motion that the code holds and the list lacks is a failure of this criterion.
- V2. For each entrance motion the list states what the visitor should see on each arrival path, taken from rules that already exist: the hero opening plays once per session; after a reload part-way down or a back or forward step, things in view are shown at rest at once and nothing replays (S4, S8); after an in-site click an entrance plays as on a fresh load, where the visitor can see it. Where no existing rule settles a case, the list says so and takes: plays as on a fresh load for in-site clicks, at rest at once for back, forward and reload part-way down.
- V3. Probes exist under `.gauntlet/motion/` (git-ignored) that run with playwright-cli against any base address, with reduced motion off, and record what is on screen frame by frame from inside the page (computed styles, boxes, `getAnimations()` state, timestamps). No screenshot is taken while sampling (screenshots pause frames in WebKit). One command runs a named probe at a named page, shape and engine and prints a verdict with its numbers.
- V4. The probes are proven on the two known faults: against http://localhost:4101 the hover probe reports the cut-short picture change and the arrival probe reports note markers that finished before the page transition ended; against http://localhost:4100 both report fine. In Chromium and in WebKit.

## M2: an interruption never cuts a motion short

For every motion in the inventory that an input can interrupt, with the input arriving at about a quarter, half and three quarters of the way through, and again as fast repeated input:

- I1. Nothing jumps. No animated value (opacity, transform, mask or clip position, scroll offset, size, colour) changes in one frame by more than twice the largest one-frame change of the same motion running undisturbed.
- I2. Nothing restarts. A motion heading somewhere new carries on from where it is; it does not go back to its start value first.
- I3. Nothing blinks. No frame shows neither the old content nor the new (an empty stage, a dark flash, a picture at zero opacity with nothing under it).
- I4. It ends right. After the last input the thing rests in the state that input asked for: nothing left half-faded, paused, masked, hidden, lit, or in a hover or pressed look, and no timer or animation still running.
- I5. Covered at least: the hero list (hover and keyboard focus moving row to row, raking across all rows, there and back, leaving the list mid-change, a click mid-change); the hero rail on touch (a swipe during a swipe, a tap during a swipe, a swipe during the opening); the hero opening (hover, scroll, click, key press and leaving the page while it runs); the hero's pointer tilt and background field; page transitions (a second link clicked mid-transition, back pressed mid-transition, the same link clicked twice); the note markers, lines and lit note (fast scroll through all notes both ways, quick taps on several markers, a tap while the entrance runs); scroll-in reveals (fast scroll down and back up, a jump to an in-page target mid-reveal); the "How I work" tone and the nav hairline; the lightbox (open then close at once, next and previous pressed fast, a swipe during open, Escape during a slide); the next project block; the contact form's states (invalid input only); the copy button pressed twice fast; hover and focus looks on links, rows and buttons when the pointer leaves mid-change; a resize or rotation during each of the above where the layout changes kind.
- I6. A page transition that is interrupted (I5) ends on the page the last input asked for, with the scroll position that page should have, and nothing that waits for the transition to end stays waiting (the note markers held by `:root:active-view-transition` start once it is over, in every case).

## M3: an entrance looks the same however the page was reached

For every entrance motion in the inventory, on every arrival path that applies:

- A1. It does what V2 says for that path, and only that. Where it should play: its first visible frame comes after the page transition has ended and within 400 ms of that end (or of the picture it belongs to being ready, whichever is later), and it plays once. Where it should not play: the thing is at rest in the first frame the visitor can see.
- A2. Never: an entrance that runs where it cannot be seen (under the page transition, behind the incoming plate, below the fold before the visitor scrolls there), runs twice, or leaves its thing hidden, dim, shifted or paused.
- A3. Case-study notes: the markers and lines arrive in their stagger after the lead picture has landed, from every place that links to the case study and on a fresh load, on every featured project. The first marker starts no earlier than the transition's end and no later than 400 ms after it.
- A4. The page fade and the travelling picture: from every link on every page, the old page leaves and the new one arrives once, with no second fade, no frame of the new page at full strength before its fade, and no reveal fading the same block a second time on top of the page fade. Where the picture cannot travel (the target is not on screen, the phone rail, a non-featured project, the nav, back to a list scrolled elsewhere) the change is a plain fade with nothing left in mid-air.
- A5. Back and forward: the landing shows the project the visitor left and the scroll place they left, the opening does not replay, and nothing moves after the page appears (S8). Back to a case study part-way down shows everything in view at rest at once (S4).
- A6. Scroll-in reveals after an in-site click behave as on a fresh load: what is in the first screen is visible without waiting for a scroll, and what is below reveals once when reached.
- A7. Pictures that are still loading: on a slow connection (Playwright route delay of 1.5 s on images) no entrance plays over an empty frame and then again when the picture arrives; the notes wait for their picture on every path.

## M4: speed

Measured with Lighthouse 13 on the production build (`npm run build`, then http://localhost:4102), mobile (the default: slow 4G, 4x CPU slowdown) and desktop preset, three runs each, the median kept. Pages: every indexable page (`/`, `/about/`, the ten case studies).

- F1. Accessibility 100, Best Practices 100 and SEO 100 on every page in both modes. The small pages (`/thanks/`, `/not-sent/`) score Accessibility 100 and Best Practices 100 (they are `noindex` on purpose, so their SEO score is exempt).
- F2. Performance: 95 or more on mobile and 99 or more on desktop on every page. Largest Contentful Paint 2.5 s or less on mobile and 1.0 s or less on desktop. Cumulative Layout Shift 0.02 or less. Total Blocking Time 150 ms or less on mobile.
- F3. Every Lighthouse audit that fails or offers a saving on any page is either fixed or listed in `.gauntlet/motion/speed.md` with the reason it stays (it would change the look or the motion, it is the local server's doing and not the host's, or the saving is under 5 KB or 20 ms).
- F4. The largest paint on each page at 390x844 and at 1440x900 is named in `.gauntlet/motion/speed.md` (which element, which file). It is in the first HTML the server sends, it is not lazy-loaded, the browser is told it comes first (`fetchpriority="high"`, and a preload with the right `imagesrcset` and `imagesizes` when it is a picture), and no other picture on the page claims high priority.
- F5. Every picture has `width` and `height` (or a fixed aspect box), a `srcset` and `sizes` that make a 390 px phone at 3x and a 1440 px desktop at 1x and 2x each download a file no more than 1.5 times the size they paint it at where a smaller file exists, and pictures below the first screen are lazy with `decoding="async"`. No picture file is larger in bytes than it needs to be at quality 82 webp.
- F6. Fonts: served from the site itself, preloaded only for the faces the first screen uses, shown with the fallback at once, and swapping causes no layout shift (CLS in F2 proves it).
- F7. Script: no script on a page that the page does not use; nothing blocks the first paint except the page's own CSS; the hero's background drawing and pointer work never hold the main thread for a task over 50 ms during the first five seconds at 4x CPU slowdown.
- F8. Where the hero opening holds back the largest paint on `/` (its text or picture is not painted until the opening shows it), the pass does not cut or speed up the opening (K2). It records in `.gauntlet/motion/speed.md` the LCP with the opening and the LCP a visitor who has seen it gets, and puts the trade to the owner in `.gauntlet/open-facts.md` with both numbers. F2's LCP limit on `/` is then judged on what can be reached with the opening as it is, and the shortfall counts as explained, not as passed silently.
- F9. A unit test locks the hints of F4 and F5 on the components that write them (the one high-priority picture, lazy below it, width and height present), so a later change that drops them fails `npm run check`.
- F10. After the orchestrator pushes, the same Lighthouse runs against the hosted preview are recorded beside the local ones. What only the host can change (cache lifetime, compression, HTTP version, redirects) is listed for the owner in `.gauntlet/motion/speed-owner.md`, one line each, and nothing in hosting is changed.

## M5: all screens, proven after the last change

- P1. After the last code change of M2 to M4, every probe of M1 is run again over every page and window shape of "All screens" in both engines, and `.gauntlet/motion/findings.md` holds one line per motion, page, shape and engine: fine, or the fault with its numbers. No line reads fault.
- P2. K1 is proven: the at-rest comparison against http://localhost:4100 shows no difference, or each difference is a picture re-encode that a side-by-side crop shows to be visually the same.
- P3. K3 is proven on every page and arrival path at 390x844 and 1440x900 in both engines: with reduced motion on, `getAnimations()` holds nothing that runs, and everything is present.
- P4. `npm run -s check:layout -- --quick` reports only findings on the accepted list of `docs/prd-proof-pass.md` L1.
- P5. A short list for the owner in `.gauntlet/motion/owner-look.md`: each motion this pass changed, in one line, with where to look on the preview to judge it by eye, and the checks that need a real Safari or a real phone.

## Finish

- Z1. `npm run check` exits 0. The quick layout sweep passes with only accepted findings.
- Z2. Final critic over the whole phase: every criterion above, on its own measurements and not on the implementers' records.
- Z3. `.gauntlet/open-facts.md` holds every question for the owner that this pass raised.

## Amendment, 2026-12-11 (after the owner widened the job)

The owner asked the same day for the notes, pictures and recruiter read to be improved too (`docs/prd-content-pass.md`, phase 8). Order of work: M2 and M3 of this PRD, then M1 and M2 of the content PRD, then M4 here (speed, with the pictures final), then M3 of the content PRD, then M5 and Finish here.

- K1 after the amendment: for M4 and M5 the look at rest is compared with a build of the commit where the content milestones ended (served beside :4100 by the orchestrator), not with :4100, because text and pictures changed on purpose in between. For M2 and M3 nothing changes.
- K11 after the amendment: wording changes belong to the content PRD only. No task of this PRD changes a word.
- Phones and tablets matter more than the desktop (the owner's words: "we care more about mobile and tablets than desktop but everything should work nicely"). Where a fix has to choose, the touch shapes win and the desktop must still work.

### Added to M3 by the owner, 2026-12-11

> i also noticed on mobile hero opening and closing animation of image is not as smooth as on desktop it kinda flashes rather than moves, is it because mobile has different layout or ?

Cause, from the inventory (rows P1 at lines 204 to 208): in the rail layouts (phones, and short landscape windows) the hero stage is `display: none`, and only the stage's active picture carries the shared name `plate-<slug>`. So a tap on a rail plate has no picture to travel from: the case study's lead fades in alone for 320 ms over the browser's 250 ms fade of the old page, and the way back does the same. The wider layouts travel for 700 ms.

- A8. In the rail layouts a tap on a rail plate makes that plate's picture travel into the case study's lead, and the "All work" link makes it travel back to the same plate on the rail, with the timing and easing the wider layouts already use, in Chromium and WebKit. The rail is at the place the visitor left it when the picture lands. Under reduced motion nothing travels. Browser back and forward stay as they are (no transition; on a phone the browser's own swipe animation plays there).
- A9. Nothing about the travel on the wider layouts changes (K1, K2).

The owner, asked which motion he meant: "i mean the animation of screenshot when you go back and forth". So A8 is the one.

- A10. Browser back and forward between the landing and a case study (the back button, not only the "All work" link): tried once in Q4. If the picture can travel there with a small change, without playing on top of the browser's own swipe animation (`hasUAVisualTransition` on the popstate event says when the browser has already animated) and with the scroll place of A5 kept, it does, in every layout. If not, back and forward stay an instant swap, the reason goes to `.gauntlet/motion/owner-look.md` with what was tried, and A10 counts as met by that record.

The owner on A8 and A10, the same day: "i agree if it does not work the same on all of them, I am fine with fade". Reading (the orchestrator's): the travel ships on a path only where it works cleanly in both engines; a path where it does not keeps or gets a plain fade, never a travel that doubles or lands wrong. For back and forward that means: travel if clean, else a plain fade if that is clean, else the instant swap of today.

The owner, the same day: "i also noticed on first load we only animate top part not slider is that intended, would adding a stagger reveal hurt ?"

Today the rail layouts switch the rise off for the rail's items during the opening (`hero-stage.css`, `animation: none` on `.stage-index li` and `.hero-facts > *` inside the phone query), so the statement comes in word by word and the rail is simply there.

- A11. In the rail layouts the rail's plates join the hero opening with the rise the wider layouts already use for their list (`open-rise`, the same easing, 40 ms between plates), starting no earlier than the status line (560 ms) and ending inside the opening's length there (about 1100 ms). Quiet: no new keyframes, no larger distance than the list's. It plays only when the opening plays (first view of a session), is skipped with the opening, and is absent under reduced motion and with JavaScript off. Only plates on screen take part.
- A12. The stagger does not cost speed: the speed milestone measures the phone LCP with and without it. If the rail's first picture is the LCP element and the stagger delays it by more than 100 ms, the first plate keeps its place in the stagger by movement only (it is painted from the start), and both numbers go to the owner.

The owner on A11 and A12: "if it hurts lcp too bad, dont do it then". So the order of fallbacks in A12 is: the stagger as designed if it costs 100 ms of phone LCP or less; else the first plate by movement only; and if that still costs more than 100 ms, the stagger is taken out again and the rail stays as it was. The numbers go to the owner in every case.

The owner, asked whether 100 ms is the right line: "stricter". The line in A12 is now 50 ms of phone LCP, taken as the median of five Lighthouse runs with the stagger against the median of five without it. A smaller line would sit inside the run-to-run spread of the measurement.

The owner then left the value to the orchestrator: "actually you know better, put the value you believe makes most sense". Final rule for A12: the stagger stays if, on the phone run, the median LCP of five Lighthouse runs with it is no more than 50 ms above the median of five without it, and the median Performance score does not drop by a point. 50 ms is 2% of the 2.5 s LCP budget, below what a person can see and above the spread between runs. Otherwise the fallbacks above apply in order.

The owner, 2026-12-11, later the same day: "also noticed clicking on kristijan kresic while on same page should probably scroll to top no ?" Measured before the change, on the build from the start of the phase and on the joined build alike: on the landing, scrolled to 1500 px, a click on the name in the bar leaves the page where it is (WebKit) or part-way down (Chromium, 1050 to 1078 px); from a case study the same link goes to the landing's top as it should.

- A13. A click on a bar link that points at the page the visitor is already on (the name on the landing; About on About) brings the page to its top: with the site's existing in-page glide where motion is allowed, at once under reduced motion, in both engines, at every shape. The address loses any `#...` it had. Keyboard focus is not thrown away (it stays on the link). From the top of the page the click does nothing visible. From any other page the link behaves as it does today (A9's rule: nothing else changes). An interruption of the glide (wheel, touch, key) stops it, as fix 62fec0a already has it for the other glides.

## Amendment, 2026-12-14 (changes the owner asked for after the content milestones)

On 2026-12-13, after the content milestones had ended, the owner asked for four changes that show at rest: the Project 4 text corrected to what he built (81cfe14), the Project 1 lead picture as a composite (399829e), the Project 4 lead picture as a composite with its notes (fa214f4), and a quieter light on the hero plate and the next-project picture (c6b2ed6; his words on the light: "yes, should we match it in the case study next case study hover effect ?").

Asked on 2026-12-14 whether the at-rest rule may say that changes he asked for are allowed, he answered: "yes".

- K1 and P2 after this amendment: a difference at rest from the content-end build is allowed where the owner asked for the change, and each such change is listed in `.gauntlet/content/owner-look.md`. Every other difference is still a failure unless it is a picture re-encode that a side-by-side crop shows to be visually the same.
