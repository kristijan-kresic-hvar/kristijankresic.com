# PRD: notes, pictures, recruiter read and whole-site sweep

Phase 8 in `.gauntlet/progress.md`. It runs between the motion milestones and the speed milestone of phase 7 (`docs/prd-motion-pass.md`), so that pictures and text are final before anything is measured for speed and before the last full run on every screen.

## The owner's request, verbatim (2026-12-11)

> ideally you check for all issues whether its performance, motion, layout, text or any other and make sure SEO and lighthouse are optimized for speed as much as possible without compromising existing motions. Finally I will go through it and see if some text or image needs changing.
> Also make sure all featured notes make sense and are strong points not just some lame mentions no one cares about or are obvious. Make sure we choose best featured screenshots to feature projects and content is optimized for HRs so they can get relevant information fast. Make sure all screens dont break and we care more about mobile and tablets than desktop but everything should work nicely. Make sure to test on chromium and safari.

Later the same day:

> use the gauntlet loop if you are already not using it until everything mentioned is perfect.

> it is important that everything is profesional and production ready before publishing.

> also add a step of checking if we need to prolongue case studies or current lenght and information are enough for HR's I am leaning toward its enough, but want to hear your opinion. Are our case studies too short ?

Speed, Lighthouse and motion are phase 7. This phase covers the rest: the notes, the pictures, what a recruiter gets and how fast, and a sweep of every page on every screen for anything broken.

Launch date: the LinkedIn post goes out on Tuesday 2026-12-15. Everything here is finished and pushed by Sunday 2026-12-13.

## Where things are

- Content: `src/content/work.ts` (ten case studies; six featured, four earlier), `src/content/profile.ts` or wherever `PROFILE` lives, the pages under `src/app/`.
- A note is an `Annotation` (`x`, `y` in percent of the lead picture, `title`, `text`). Seven studies have three notes each: project-1, project-2, project-3, project-4, project-5, project-6, carcatcher.
- Lead picture of a study: `image` (1600x1000) and, for featured studies and carcatcher, the plate `/images/work/<slug>-plate.webp` (1920x1200) with `<slug>-plate-sm.webp` (960x600). The plate is what the landing hero shows and what travels into the case study. Share image: `public/images/og/<slug>.jpg`. Gallery: `/images/work/<slug>-screen-N.webp`, described by `screens[N - 1]`.
- Original exports for new crops: the harvest folder named in "Notes for implementers (phase 6)" of `.gauntlet/progress.md`, with `DESIGN-EXPORTS-MANIFEST.md`.
- The owner's facts: `docs/prd-proof-pass.md` (the section that lists them) and the ANSWERED lines of `.gauntlet/open-facts.md`.
- CV: `cv/` builds the PDF the nav links to.
- Layout sweep: `npm run -s check:layout` (add `-- --quick` for the short run). Accepted findings are listed in `docs/prd-proof-pass.md` under L1.
- Records of this phase: `.gauntlet/content/` (git-ignored).

## Words

- **Recruiter**: someone in HR or hiring who is not a developer, has under a minute for the site, is most likely on a phone, and decides whether to pass the profile on.
- **Strong note**: a note that tells a recruiter or a hiring developer something they could not see in the picture and would repeat to a colleague: what the owner built or decided, the hard part, or the effect. A caption of what is visible ("six steps with Back and Next") is not one.
- **Phones and tablets**: 390x844, 430x932, 568x320, 768x1024, 820x1180, 1024x768 and 1180x820 with touch.

## Hard rules (every milestone)

- C1. The owner's facts are the only authority for any claim. Nothing is invented, rounded up or imported from another page to make a line stronger. A stronger point that needs a fact the owner has not given goes to `.gauntlet/open-facts.md` as a question with the proposed line, and the site keeps what it has.
- C2. No picture shows another person's name, face with a name, email or details. Every new or re-cropped picture gets a names check before it is used, and the check is recorded. The precedents in `.gauntlet/progress.md` (what is blurred, what stays) hold.
- C3. No new page, section or component. Changes stay inside existing content fields and picture files. CSS or markup changes are allowed only to fix a break found in M3, or where H2 cannot be met by content alone (the recruiter walk found that on phones the nav's contact button lands below the CV links and the address), and then the smallest one.
- C4. No motion changes. The motion probes of phase 7 stay fine on every page this phase touches.
- C5. Phones and tablets come first: every change is looked at on phones and tablets in Chromium and WebKit before the desktop. The desktop must still work and pass the layout sweep. Its pixels may change only where content changed.
- C6. The owner goes through text and pictures at the end. Every changed note, picture and line is recorded in `.gauntlet/content/owner-look.md` as before and after, with the reason in one line, so he can reverse any single one.
- C7. Wording follows the humanizer rules and the house style: plain words, no em dashes, no sales language. Lines no criterion touches are left alone ("dont just rewrite everything, rewrite things that sound odd").
- C8. A note's text is no longer than the longest note text on the site at the start of this phase, and a note's title no longer than the longest title, so the note layout holds on phones.
- C9. `npm run check` exits 0. Tests that quote a changed string get the new string. No new dependency. No formatter.
- C10. The contact form is never sent. No request to an outside service carries the owner's name, email or other details. Measuring tools run against localhost only. No push, no change to `AGENTS.md`, `.gauntlet/guard`, hosting or DNS. The Safari app is never launched, quit or scripted; WebKit means Playwright's WebKit unless the owner opens the way to real Safari.
- C11. The owner may be away: questions go to `.gauntlet/open-facts.md` (the question, the place it affects, the proposed answer) and work continues with the choice that changes least.

## M1: every note is a strong point, on the best picture

Notes and lead pictures are judged together, because a note can only point at what the picture shows.

- N1. A record `.gauntlet/content/notes.md` lists all 21 notes with a verdict each (strong, weak, obvious, unclear) and one line of reason, judged as a recruiter and as a hiring developer would read it.
- N2. After this milestone no note is a caption of what the picture plainly shows, and no note leans on something that is not in the picture (a note about sign-up hung on an account menu, for example) when a picture that shows the real thing exists.
- N3. Each note says what the owner built or decided, and where the facts allow, the hard part or the effect. The first clause is plain enough for a recruiter; the technical detail comes after it.
- N4. The three notes of a study make three different points, and together they carry the study's strongest points: the strongest highlight has a note if it can be pointed at in the picture.
- N5. Each hotspot sits on the thing its note is about, at every shape where notes are shown, in both engines.
- N6. For each of the seven studies with a lead picture and notes, and for agrivi and robinson (lead picture only), the record `.gauntlet/content/pictures.md` compares the current lead with the candidates among the study's own gallery pictures and the original exports, and names the best one with a reason: it shows work the owner did, it reads at phone width in the landing hero and rail, it supports three strong notes, it passes C2.
- N7. Where a candidate is clearly better, the lead is changed: `image`, the plate and its small version, the share image, the alt text, the gallery (the old lead joins it if it is still worth showing, and no gallery picture repeats the lead), and every test or metadata line that names the file. Where the current lead is as good, it stays and the record says so.
- N8. A note that stays weak because no stronger true point exists is listed in `.gauntlet/open-facts.md` with the stronger note the owner could confirm.
- N9. Gallery order: within each study the pictures that show the owner's own work best come first; alt texts still match the pictures.

## M2: a recruiter gets what they need fast

- H1. A record `.gauntlet/content/recruiter.md` walks the site as a recruiter on a phone (390x844) and lists, for the landing, About and each case study, how many screens of scrolling and how many taps it takes to learn: who he is and his title, years of experience, main stack, where he is and how he works (remote, time zone), what he is looking for, what he did on a project (role, period, stack, result), and how to reach him or get the CV.
- H2. On the landing, the first screen on a phone names the title or role and the main stack, and the CV and a way to contact are one tap away from every page, on phones as well as on the desktop.
- H3. On each case study, the first two screens on a phone give the role, the period, the stack and what he did in one sentence, and the outcome where one exists.
- H4. Highlights lead with what he did and end with the result; within a study the strongest comes first. Jargon a recruiter would not know is explained once or replaced, without losing the term a hiring developer searches for.
- H5. The CV PDF and the site agree on every role, period, title and number. If this phase changes a line the CV repeats, the CV source changes with it and the PDF is rebuilt.
- H6. Titles, descriptions, share images and JSON-LD still agree with the pages after the changes (the SEO checks of the proof pass still hold).
- H8. Length check: `.gauntlet/content/recruiter.md` says for each case study whether its length and information are enough, judged by the questions the two readers ask. A recruiter: what the product was, his role, when, the stack, the result. A hiring developer: the size of the team and his part in it, what he built, the hardest part or the decision he made, the result. The default is that the current length stays (the owner leans that way). A study is lengthened only where one of these questions has no answer on the page and the owner's facts hold the answer, and then by one sentence in an existing field. A question the facts cannot answer goes to `.gauntlet/open-facts.md`; no study grows a new section.
- H7. Facts a recruiter looks for that the site does not have (availability, notice period, preferred role, work permit, languages) are listed in `.gauntlet/open-facts.md` as questions; nothing is guessed.

## M3: nothing breaks on any screen

- S1. Every page (landing, About, the ten case studies, thanks, not-sent, 404) at every shape in the list below, in Chromium and WebKit: no sideways scroll, nothing overlapping or cut off, no text under the nav or outside its box, every picture loaded, no console error, no failed request. Shapes: the eleven of phase 7 plus 320x568, 360x640, 375x667, 844x390, 932x430 touch (small and landscape phones) and 744x1133, 834x1194, 1024x1366 touch (other tablets).
- S2. The full layout sweep (`npm run -s check:layout`, not the quick one) reports only the accepted findings, in both engines. A finding caused by this phase's content is fixed in the content.
- S3. On touch shapes every tap target is at least 44 px in both directions or has that much room, and nothing depends on hover to be reached.
- S4. A full read of every page, the CV and the metadata finds no typo, broken sentence, leftover placeholder, or two places that disagree on a name, date or number.
- S5. Every internal link, picture and file resolves on the built site; every external link is listed with its target for the owner (they are not fetched with any personal detail).
- S6. Keyboard only, in both engines: every control is reachable, focus is always visible, the lightbox and the nav can be left. At 200% text size on a phone nothing overlaps or is cut off.
- S7. Real phone browsers (the owner: "consider using android emulator and ios emulator for testing as they mimic real phones if playwright is not enough"). Every page is walked in Mobile Safari on an iOS simulator as a phone and as a tablet (an iPhone and an iPad from the installed list, portrait and landscape) and in Chrome on the Android emulator (the installed Pixel 9): the first screen, a full scroll, the nav, the hero list or rail, a click through to a case study and back, the notes, the lightbox, the contact form's validation. What is checked: nothing broken or cut off, the browser's own bars and the safe areas (notch, home indicator, the address bar that grows and shrinks) do not cover or shift content, text size and tap targets are right, pictures load, the motions play. Every difference from Playwright's result is listed and fixed or put to the owner. The pages are served to the simulators from this machine; nothing is sent anywhere else.
- S7b. Safari on the Mac: if the owner has opened the way (Safari quit and his word), the pages are walked there; if not, the record says so and the walk is left for him as a short list.
- S8. Production ready: no leftover of development on the built site (no placeholder text, test route, debug output, TODO shown to a visitor, dead link or picture, unused public file that should not be public); the 404 page, favicon, share images, sitemap and robots file are right; the contact form shows its validation and its not-sent page without ever sending; with JavaScript off every page still reads and every link works. Anything only the host can set (response headers, redirects, cache times) is listed for the owner in `.gauntlet/content/owner-look.md`.
- S9. Each break found is fixed at its cause with the smallest change, phones and tablets first, and re-checked on the desktop.

- S10. Contact form errors (the owner, 2026-12-11: "noticed issue with form, when it is vertical error message should be beneath inputs, currently it looks weird"). Today the errors for the name and the email are listed together in one block under the whole sentence (`.cf-errors` in `src/components/contact-form.tsx`). In every layout where the sentence's blanks stand one above the other, each error sits directly beneath its own input, with the spacing the message field's error already has, in Chromium and WebKit, and at 200% text size. Where the sentence runs on one or two lines with the blanks side by side, the errors stay where they are today. Each error is announced once to a screen reader, `aria-describedby` still points at it, focus still goes to the first invalid field, and the form's height does not jump more than the error's own lines when one appears. Checked only with empty or invalid fields; the form is never sent.

## Finish

- Z1. Deslop pass over this phase's commits, check green.
- Z2. Final critic over this phase's range against M1 to M3 and C1 to C11.
- Z3. `.gauntlet/content/owner-look.md` is complete: every change before and after, every open question, and the short list of what the owner should look at on his phone.
