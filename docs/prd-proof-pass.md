# PRD: proof pass (phase 6)

Owner's request, 2026-12-09: "do a deep check if everything holds water on both sides, CV and website. Check if SEO is correctly setup for best results on search engine and see if text needs rephrasing or everything sounds correct for best reasoning for HR that will look at it. See if features that we defined with notes for each case study make sense and are worth mentioning. Also make sure text cant break layout anywhere but that same text looks good on tablets and mobiles."

The site is finished in structure and look. This pass proves the content and fixes what does not hold. It adds no feature, section or visual idea.

## Where things are

- Site content: `src/content/work.ts` (projects, highlights, notes called `annotations`, gallery alts), `src/content/profile.ts`, `src/app/page.tsx`, `src/app/about/`, `src/app/work/[slug]/page.tsx`, `src/components/` (hero, facts, ending, nav), `src/app/layout.tsx` (metadata).
- CV: `cv/build.py` is the one content model. `python3 cv/build.py cv` writes `cv/frontend.html` and `cv/fullstack.html`; `cv/render.sh` prints them to `public/cv/*.pdf` with headless Chrome. Each PDF must stay exactly one page.
- Check: `npm run check` (format is not part of it; never run prettier or any formatter). Layout sweep: `npm run -s check:layout -- [--quick] [--pages=/a/,/b/] [--sizes=] [--engine=] [--no-stress]`.
- Dev server runs on http://localhost:3000. Do not start, stop or restart it.

## The owner's facts (the only authority for claims)

A claim may stand only if it follows from this list, from what the current site and CV already say, or from what a picture on the site plainly shows. Outside pages (the employer's case studies, the designer's portfolio) are not authority. Where the site and CV disagree and this list does not settle it, do not guess: leave both as they are and write the item to `.gauntlet/open-facts.md`.

- He was the developer on every project. A dedicated designer did the design on all of them except Agrivi and Robinson. No line may suggest he designed or made design decisions, except Robinson, which he designed and built.
- Agrivi: "we bought a wordpress theme and adjusted it based on a designer design".
- Project 6: "I built the whole dashboard, tables, exports, plan comparison form that based on answers prefills these charts for a base template and the comparison themselfs, so everything, ofcourse another developer then took that project from me and expanded on it". Charts: "frontend anchors that speak to and get information from api on every change. frontend just reflects data and we used recharts."
- CarCatcher: "i built wizard form for creating auction together with those + buttons on the car shade". Listing page and auctions list: "partly in both along with another developer".
- Project 5: the calendar was built by a teammate, not him. The journey details panel: "Partly, with a teammate". "Sarah Driver" in the pictures is demo data.
- Project 1: he led the frontend ("Yes, I led it").
- Project 4: he built the public marketing pages For Vets, Project 4 Plus, Project 4Rx, Unlimited, Offers, Get the app and For employers ("all of them"). NOT confirmed: the Find a vet page and the "Ask Project 4 anything" chat. Nothing may say or imply he built those two.
- Project 3: nothing ran on or was proven with a real planter. Bluetooth was tested against a test device. The project ended before a hardware prototype was ready. Add no Project 3 detail that is not already on the site.
- Open with the owner, do not act on them: whether two other developers built on his Project 1 foundation as the site says; whether he was the only Project 3 app developer; Project 5 "six months to launch"; a design credit line.

## Hard rules

- R1. Never change, add or drop a fact, number, name, date or technology unless a criterion below requires it and the owner's facts support the result.
- R2. Rewrite only lines that are wrong, unclear, odd or weak for the reader. Most lines are fine and stay. "Nothing to change here" is a valid result when you can say why.
- R3. No em dashes, no buzzwords, no staged contrasts, no one-line closers (humanizer rules; eslint-plugin-slop enforces part of it). Exported things need `/** */` docs.
- R4. No picture may show another person's full name, face with name, email or phone. First names in mock greetings, pet names and company logos are fine.
- R5. Desktop look is frozen: at 1024 to 1600 px wide with a mouse, no CSS, class or markup change may move or restyle anything. Changed words may reflow their own text block; nothing else may shift. A layout fix must be scoped to below 1024 px or to touch, or be a no-op at desktop. If a fix cannot be made that way, do not make it: write it to `.gauntlet/open-facts.md`.
- R6. Never send a real contact message, never call the mail service, no secret or key in the repo. The form may only be exercised with empty or invalid fields.
- R7. Do not touch `AGENTS.md`, `.gauntlet/guard`, hosting or DNS settings. Do not launch, quit or script Safari. Do not push.
- R8. The private email address and other personal details never go to an outside service.

## M1: the CV and the site agree

- A1. A written cross-check exists at `.gauntlet/proof/facts.md`: one row per factual claim that appears on either side (per project: client, role title, period, location, stack items, each number, each feature claim; plus name, headline, years of experience, location, availability, contact links, languages, education if present). Columns: claim, site wording and place, CV wording and place (both variants), verdict (same / differs / only on one side), action.
- A2. No row is left "differs" without an action. A difference is fixed when the owner's facts or the more specific side settle it; otherwise it goes to `.gauntlet/open-facts.md` and both sides stay.
- A3. Periods, role titles, client names and the numbers 4+, 100k+, 100+, 15+, about 200%, about two weeks read the same wherever they appear (site pages, metadata, both CVs).
- A4. Nothing on the CV contradicts the owner's facts above (Project 5 calendar, Project 4 pages, Project 3 hardware, design claims).
- A5. Project periods do not overlap or leave gaps in a way the page presents as impossible; where two engagements overlap, the wording does not claim full time on both.
- A6. If `cv/build.py` changed: both HTML files are regenerated, both PDFs re-rendered, each PDF is exactly one page, and the PDF text contains the changed lines.

## M2: wording for a hiring reader, and the notes

Reader: an HR screener or recruiter with 30 seconds, then a hiring engineer with three minutes.

- W1. In the first screen of the home page at 1440x900 and at 390x844, and in the top third of each CV, the reader learns: what he is (frontend engineer), how long (4+ years), the core stack, where he is and which hours he overlaps, that he is available, and how to reach him.
- W2. Each project says in plain first-person verbs what he personally built. Team results are worded as the team's or the platform's, not his.
- W3. Terms an HR reader may not know are expanded once where first used on a page (JWT, HIPAA, BLE, CMS, CRUD, SEO). Stack lists are exempt.
- W4. No line is vague praise or filler: every sentence carries a fact, a technique or an outcome. No sentence is over 40 words.
- W5. A log at `.gauntlet/proof/wording.md` lists every changed line: place, before, after, defect. It also lists up to fifteen lines that were considered and left, with the reason.
- N1. For every note (`annotations`) of every featured project: the thing its title names is visible at its marker on the lead picture, proven on a screenshot of the case-study lead at 1440 px wide with the markers showing.
- N2. Each note's text states work he did, supported by the owner's facts, or is plainly worded as product context. No note points at or describes something he is not confirmed to have built as if it were his.
- N3. Each note says something a hiring engineer would value: a technique, a decision, a constraint or a result. A note that only restates a label on the screen, or repeats a highlight word for word, is rewritten or replaced. Three notes per featured project stay three.
- N4. Project 4: the lead picture and its notes must stand on confirmed work. If the lead stays the Find a vet page, no note may imply he built that page or the chat. If the lead moves to a confirmed page (For Vets is the first choice), then the plate, the phone plate, the card, the main file and the gallery order all follow the rules in `.gauntlet/progress.md` (one picture per project in all four files; 1920x1200, 960x600, 800x500, 1600x1000; webp quality 82), and R4 is checked on the new files.
- N5. Gallery alts describe what the picture shows and do not claim more than the notes may.

## M3: search engines

Checked on the static export in `out/` after `npm run build`, not on source.

- S1. Every indexable page (home, About, each case study) has one `<title>` unique on the site and 30 to 65 characters long, and one meta description unique on the site and 110 to 160 characters long, that names the role and the page's subject in plain words.
- S2. Every indexable page has a self-referencing canonical URL on `https://kristijankresic.com` with the trailing slash form the site links to, plus `og:title`, `og:description`, `og:url`, `og:image` (absolute, 1200x630, the file exists) and a Twitter large-image card. Case studies use their own lead picture or a derived 1200x630 file as the social image, if that can be done without a new dependency; otherwise the site image.
- S3. `/thanks/`, `/not-sent/` and the 404 page are `noindex` and are not in the sitemap. The sitemap lists every indexable page and nothing else. `robots.txt` allows crawling and names the sitemap.
- S4. Structured data validates as JSON-LD: on the home page a `Person` (name with diacritics, `alternateName` "Kristijan Kresic" without them, `jobTitle`, `url`, `image`, `sameAs` GitHub and LinkedIn, `knowsAbout` from the stack, `address` with country and locality) inside or beside a `WebSite`; on About a `ProfilePage` whose `mainEntity` is that person; on each case study a `BreadcrumbList` (Home, Work, project). No email address in structured data. No property the page does not support (no ratings, no invented dates).
- S5. Each page has exactly one `h1`, headings do not skip a level, every content image has an alt, decorative ones have `alt=""`, `html lang="en"` is set.
- S6. The name is findable without diacritics: "Kristijan Kresic" appears in the home page's HTML at least once outside structured data (for example the title or description) without reading oddly.
- S7. Both CV PDFs carry a document title and author in their metadata, and the links to them say what they are.
- S8. A test in the repo locks S1 to S5 for every page of the export or of the metadata functions, so a later content change that breaks them fails `npm run check`.
- S9. A short list at `.gauntlet/proof/seo-owner.md` of what only the owner can do after cutover (Search Console, sitemap submission, the old site's redirects, LinkedIn and GitHub linking back), each in one line.

## M4: text cannot break the layout

- L1. `npm run -s check:layout` (full: every page, both engines, stress on) reports no finding outside the accepted list: `p.end-where` at 87 to 90 characters with a mouse; About bio; About Timeline; Earlier work; `a.lead-open` on agrivi and robinson with a mouse. Accepted by the owner on 2026-12-10, asked after the first critic round of this milestone: the lead picture on agrivi and robinson at 2560x800 with touch filling 45% of its column ("Accept it"); the Robinson tagline in WebKit at 1024 px with a mouse running 27 characters, with the tagline's words unchanged ("Old words, accept"). Accepted by the owner on 2026-12-12, asked after the full sweep on 0d8fda0: on Project 6 at 320x568 and 568x320 with touch, under the stress variant "all" only (every text doubled, base font 24 px), the "More screens" label `span.sc-label` cut off by `a.frame` at the top by at most 80 px ("Accept it"); with the real words the label shows whole at 150% and 200% text.
- L2. No page scrolls sideways at any width from 320 to 1600 px in either engine, with the real text and with the sweep's stress text.
- L3. Every case study, the home page and About are read as screenshots at 390x844, 430x932, 768x1024, 820x1180, 1024x768 (touch) and 1180x820 (touch), in Chromium and WebKit. Recorded in `.gauntlet/proof/layout.md`, one line per page and size: fine, or what is wrong. Defects named there are fixed or carried to `.gauntlet/open-facts.md` under R5.
- L4. No heading or paragraph ends with a single short word on its own line at 390 px where a `text-wrap` setting the site already uses would prevent it; no line of body text is under 20 or over 85 characters at tablet and phone sizes outside the accepted list.
- L5. After M1 to M3, every changed string is in the swept pages (nothing changed after the last full sweep).

## Finish

- F1. `npm run check` exits 0. The quick sweep passes with only accepted findings.
- F2. Final critic over the whole phase: all criteria above, plus the owner's content rules once more over the whole site and both CVs (site and CV agree; no design claim outside Robinson; every marker points at the right place; no other person's name readable in any picture).
- F3. `.gauntlet/open-facts.md` is complete: every question the owner must answer, each in one line with the place it affects.
