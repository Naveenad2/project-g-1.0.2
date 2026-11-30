# Gieom.cloud — marketing site

Next.js 16 (App Router) + TypeScript rebuild of the Gieom.cloud website. The pages and their copy carry over from the
original prototype, except the Resources pages (blog, guides, webinars, help, glossary) and the sign-in page, which
were removed on request on 30 November 2026; the design, typography, layout and code are new.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to ./out
npm start            # serve ./out locally
npm run lint && npm run typecheck && npm run format:check
```

Requires Node 20.9 or newer.

### Testing on a phone or tablet

`npm run dev` prints a **Network** address (for example `http://192.168.1.10:3000`); open that on a device on the
same Wi-Fi. Next.js blocks its dev resources for any host other than `localhost` unless the host is listed in
`allowedDevOrigins`. Without it, live reload and the on-demand chunk for the 3D story fail on the device.
`next.config.ts` adds this machine's own network addresses automatically, so restart `npm run dev` after it changes
or when you join a different network. Development mode is unoptimised, so judge smoothness on a production build:
`npm run build && npm start`, then open the printed network address.

## Deploying

`next build` writes a fully static site to `out/` (`output: 'export'` in `next.config.ts`). Upload that folder to
Cloudflare Pages, Netlify, S3/CloudFront or any static host. `public/_redirects` maps the old prototype URLs
(`/About.html`, `/ProductPolicy.html`, …) to the new routes with 301s on Cloudflare Pages and Netlify.

On Cloudflare Pages: build command `npm run build`, output directory `out`. `public/_headers` stops the pricing admin
from being framed, indexed or cached.

Production runs on Vercel, deployed from `main`. Vercel does not read `_redirects` or `_headers`, so there the old
prototype URLs and the removed pages (`/blog`, `/login` and the other Resources pages) show the site's 404 page.

## Live prices and the pricing admin (Firebase)

**Since 30 November 2026 `/pricing` shows one plan, the 30-day free trial (`TrialPlan`), and no prices.** The tier
cards (`PricingTiers`) and the pricing admin below are kept in the code, working, so the tiers can come back by
putting `<PricingTiers />` back on the page; until then, prices published in the admin show nowhere.

The tier cards' prices come from the Firebase Realtime Database (project `gieom-cloud`, node `/pricing`), and change
on the page the moment new ones are published. They are edited in the pricing admin at **`/admin`**, which is linked
from nowhere and is not indexed.

- **Reading prices:** `PricingTiers` follows `/pricing` live (`src/lib/pricing.ts`). While prices load, each price is a
  quiet bar the size of a price, so nothing moves. With nothing published, or no connection, the page shows the
  bracketed placeholders. The Firebase SDK loads only on the pages that use it.
- **The admin:** sign in with the admin account (Firebase Authentication, email and password). The dashboard edits
  the currency, the saving shown on the billing switch, Starter's and Professional's monthly and annual prices, and
  Starter's user limit.
  - **Preview and checks:** a live preview shows the cards with the new values. The saving each tier gives is worked
    out, and a mismatch with the advertised saving is flagged.
  - **Publishing:** a confirmation lists every change, and publishing writes the prices and a history entry in one
    step. The last 20 publishes can be loaded back into the form.
  - **Safety:** edits in progress are kept if someone else publishes, and leaving with unpublished changes asks first.
    The admin can change the password (after confirming the current one) or have a reset link emailed. The session
    is for that browser tab only and ends after 30 minutes without activity.
  - **What is missing:** errors show on a field once it has been left. While anything stops publishing, the bar at
    the foot names it ("To publish, fix “Fourth tier: name”.") with a **Show** link that highlights every such field
    and goes to the first.
- **A fourth tier, kept hidden:** the dashboard's “Fourth tier” card holds a whole extra tier, ready for when it is
  needed. It is stored at `/pricing/extra` and appears on the pricing page only when its switch is on and it is
  published; switching it off again keeps everything entered.
  - **What can be set:** its name, the line under the name, the price (per user, billed monthly and annually, or
    “Custom” with the words after it), the button (Start free trial, Book a demo or Contact sales), up to 14 features
    (one per line; a line starting with a minus shows as not included), the line at the foot of the card, and its
    place: before or after Enterprise.
  - **On the page:** four cards sit two by two on tablets and small laptops and four across from 1280px. Side by side,
    every price takes two lines (the figure, then its period), so the cards line up whatever the figures and currency.
    The tier is not in the comparison table below the cards, which is fixed copy.
- **Security:** `database.rules.json` is the real protection; the web config in `src/lib/firebase.ts` is public by
  design.
  - **Who can do what:** anyone may read `/pricing`; only the admin account (`ADMIN_UID`) may write it or read and
    add to `/pricingHistory`; everything else is closed.
  - **Server-side checks:** every value is checked on the server (types, ranges, whole numbers, a three-letter
    currency code, the server's own time and the signed-in admin's email). The fourth tier is checked the same way:
    its fields, their lengths, at most 14 features, and prices whenever it is priced. Prices cannot be deleted, and
    history entries cannot be changed or removed. After any change to `database.rules.json`, publish the rules again.
- **First-time setup in the Firebase console:**
  1. **Turn on sign-in:** Authentication → Get started → Sign-in method → Email/Password → Enable.
  2. **Create the admin:** Authentication → Users → Add user, with the admin's email and password.
  3. **Block other accounts:** Authentication → Settings → User actions, untick “Enable create (sign-up)” so no
     one else can create accounts.
  4. **Publish the rules:** sign in at `/admin`. Until the rules are published it shows them with this account's ID
     filled in, ready to copy into Realtime Database → Rules → Publish; then press “Check again”.
  - **Command-line alternative:** to deploy the rules from the command line instead, replace `ADMIN_UID` in
    `database.rules.json` and run `npx firebase-tools deploy --only database` (project set in `.firebaserc`).
- **Testing without the live project:** build with `NEXT_PUBLIC_FIREBASE_EMULATORS=1` and run
  `npx firebase-tools emulators:start --only auth,database` (settings in `firebase.json`). The site then talks to
  the local Auth and Database emulators. A normal build always talks to the live project and carries no emulator
  code (`next.config.ts` fixes the flag at build time).

## Booking a demo (CRM calendar)

- **Everywhere on the site:** every link to the demo page (the header and its mobile menu, the hero, the week story,
  pricing's “Contact sales”, the product and solution pages) opens the CRM's booking calendar (LeadConnector) in a
  dialog over the page, without leaving it. The links still point to `/demo`, so they work without script, in a new
  tab (cmd/ctrl-click) and when shared.
- **The demo page** shows the same calendar in the page, beside its agenda.
- **The dialog:** the page behind holds still while it is open. Escape, the close button or a click on the dimmed
  page closes it, and so does moving to another page; on phones it fills the screen. The calendar loads on the first
  open and is kept, so opening it again is instant and keeps what was entered. If it has not appeared after nine
  seconds, a link offers it in a new tab.
- **Changing it:** the calendar's address is `BOOKING_URL` in `src/lib/booking.ts`. Its length, times and questions
  are set in the CRM.

## Typography

- **Headings:** Helvetica Now Display, falling back to Helvetica Neue → Helvetica → Inter.
- **Body and UI:** Inter (self-hosted at build time through `next/font`).

Helvetica Now Display is a licensed Monotype font, so it is not bundled. `src/styles/fonts.css` uses a copy installed on
the visitor's machine when one is present. To self-host your licensed files, place the `.woff2` files in `public/fonts/`
and add a `url()` after each `local()` in that file (an example is in the file header).

## Theme

The site always opens in the light theme, whatever the operating-system setting. Visitors can switch to dark mode with
the toggle in the header (and footer); the choice is stored in `localStorage` (`gieom-theme`) and applied before first
paint, so there is no flash. All colours are tokens in `src/styles/tokens.css`, with a light and a dark set.

## Design system

- **Palette:** Gieom.cloud Tangerine & Teal. Tangerine `#FF8A24` for primary calls to action, with navy text; teal
  `#00B3AA` for the secondary action and shapes; deep teal `#00807A` for links; navy `#0F2D3D` for headings, body copy
  and dark bands; mint `#EDF9F6` for section backgrounds; and off-white `#FDFDFD` for the page. The tangerine-to-teal
  signature gradient is kept for accents (the week story's thread, progress lines, the pricing switch). Every value is a token in `tokens.css`. Dark mode
  is a navy theme, not black.
- **Surfaces:** the page is off-white with a very fine film grain, kept faint. Heroes are full-width light gradients with rounded lower
  corners. Mint bands (`.section--mint`) fade in and out at their edges. Navy bands (`.section--deep`), the closing
  call to action and the footer are inset rounded panels with an animated field. Dark panels use the `is-dark` token
  set, and light islands inside them (forms, product windows) use `is-light`.
- **Gradients:** `GradientBg` layers five soft radial lights (tangerine, teal, white, peach, aqua) that drift on long,
  offset loops, and adds a light static grain (kept low, with the colour a touch richer). Only `transform` animates, on the compositor, so it never repaints or
  flickers. Variants: `hero`, `soft`, `deep`, `cta` and `vivid`. It is static under reduced motion.
- **Inner heroes (`PageHero`):** the copy on the full-width gradient, with a product visual beside it where a page
  has one. No hero on the site uses an earth or any other 3D art.
- **Home hero:** a full-width gradient panel with rounded lower corners, like the inner heroes, with the original
  type sizes. Following the design team's note to keep it light on text, it holds only the headline, one sentence
  and the two actions, beside the widget board. The next section follows in normal flow, so nothing slides over
  anything. With a mouse, the copy and the board lift as the hero scrolls away;
  touch screens keep native scrolling with nothing moving against it. On phones and tablets the board sits between
  the actions and the sentence.
- **Widget board (`ImpactMap`):** the hero's visual: the idea of the impact map in Gieom's design, built as a board
  of glass widgets with product content from the rest of the site, laid out as one flow from the circular to the
  evidence.
  - **The layout:** a two-column grid that reads in order. Above it sit two notes ("Mapped in 4 min", "3 policies
    hit"). On the left are the regulations feed and, under it, linkage coverage (AML-POL-0115); on the right, the
    impact map runs the height of both. Along the foot, the acknowledgement and the approval sit side by side, then
    the closing note ("12 circulars this quarter. 12 mapped."). Every card sits on the grid, so edges line up.
  - **The flow:** connectors show how one step leads to the next: three wires from the new circular to the three
    policies it hits, a line down from the impact map to the approval, and one across to the acknowledgement. Each
    is measured from the layout (so it follows any size), drawn over a light casing (all casings first, so wires
    that share a stretch stay clean) and joined at small nodes. Once the board is built, light runs along them in
    order.
  - **The story:** a new circular (CBUAE Circular 1/2026) drops into the feed above two already mapped. A light
    reads down the impact map, and the wires draw into BCM Policy, Outsourcing Policy and Incident Procedure
    ("Update") while the two policies without impact stay quiet. The owners are notified, Michael Torres approves,
    and the acknowledgement ring fills as the readers count up to 1,240 of 1,300. Linkage coverage fills beside.
  - **The glass:** kept calm: a mostly solid light fill, a soft rim, a faint inner glow and a gentle light that
    follows the pointer, with a slight backdrop blur only under a mouse or trackpad. Behind it sit a fine drafting
    grid and two soft lights. Touch screens get the same look without blur or pointer effects, which keeps
    scrolling there free of flicker.
  - **Sharp text:** every widget is real text on flat layers, never 3D, scaled or rotated, and nothing moves with
    the pointer but the light. Annotations are plain text, never chips.
  - **The entrance:** about five seconds, played once in CSS from the page's own load (so nothing flashes and it
    needs no script). Cards unfold in reading order, the feed makes room for the new circular, and each connector
    draws when its step happens. The lines and the count are run by script on the same clock as the CSS. Reduced
    motion shows the finished board.
  - **Sizes:** the board is sized in container units, so it scales as one piece, and keeps at least 24px from the
    screen's edge. Below 440px wide (phones) it becomes one column: the notes, the feed, then the impact map set in
    a little with the wires running down its left into each policy, then the approval and the acknowledgement side
    by side. Linkage coverage is left out there to keep the column short.
- **Home page order:** the hero, the AI video, the compliance week, the 3D story, the link demo ("Link a clause to
  the rule…"), the platform, the tour, the roles, the features, the standards, the brands and the closing band.
- **AI video (`AiFilm` + `AiFilmStage`):** between the hero and the compliance week, a 16:9 frame (4:3 on phones)
  whose poster is a drawn scene, not a picture: seven light threads run in from both edges to an aperture of two
  guilloche rings in tangerine and teal, around the play button.
  - **Layout:** the video sits beside its heading and sentence ("See Magpie AI at work.", set in the home page and
    written for the placeholder; change them there): the video on the left and the copy on the right from 1024px,
    the copy above the video below that. The section stops close under the video, as the week story brings its own
    space.
  - **Arrival:** once, as it scrolls into view: the frame rises, the threads draw in, the rings engrave and the play
    button settles. While on screen the rings turn very slowly and the light drifts; off screen everything stops.
  - **Play:** with a video set, the poster fades and the video plays in place with its own controls; it pauses when
    scrolled away and returns to the poster when it ends. Until a video exists, play runs a short preview instead
    (the aperture opens, light runs along every thread into it, then it closes again).
  - **Adding the video:** put the file in `public/videos/` and set `src` (and optionally `poster`) in
    `src/lib/media.ts`, for example `src: '/videos/gieom-ai.mp4'`. Nothing else changes.
  - **Sizes:** the scene is drawn in its own units (`--k`, from container units), so the rings, threads and button
    keep their proportions at every width. Reduced motion shows the finished poster and plays nothing on its own.
- **Link demo (`LinkDemo`):** under the document card, the four steps (Select, Link, Choose clauses, Verified) sit
  evenly spaced on a track. The line fills up to the step being shown, and an arrow rides its front and turns into a
  tick at Verified. The replay button starts it again.
- **Trusted by Leading Brands (`TrustedBrands`):** near the foot of the home page (and on About), all 25 client logos at once, each in its
  own colours, on a woven wall: rows alternate in length (8-9-8 on wide screens, 5-6-5-6-3, 5-4-5-4-5-2 on tablets,
  3-2 on phones), so each row sits half a step from the next, like brickwork, between fine hairlines that carry a
  whisper of the tangerine-to-teal thread.
  - **Motion:** the wall arrives once, from its middle outwards, and then holds still. Nothing slides or scrolls.
  - **Mouse:** pointing at a logo lifts it into a soft glow of its own brand colour while the others step back a
    little (keeping their colours), and the hairlines around the pointer light up in that colour.
  - **Layout and themes:** the layout comes from CSS alone, so it is right from the first paint and never scrolls
    sideways. In the dark theme the wall sits on a glowing light-table, so every logo keeps its true colours.
  - **Logos:** in `public/brands`, trimmed to their artwork. To add or change one, put the trimmed `.webp` there and
    add it to the list at the top of `TrustedBrands.tsx` with its name (its alt text), size and brand colour; the
    layouts in the same file set how many sit in each row.
- **Build on globally recognised standards (`Standards`):** after the features on the home page (and on About), the
  three ISO certifications (9001, 22301, 27001) and the four awards.
  - **Seals:** each certification is an engraved seal: two guilloche bands in tangerine and teal (drawn on the
    server; each waves as many times round as its standard's first number) around the words, which stay flat and
    crisp. As the seals arrive they engrave themselves while their rings wind into place, then drift very slowly;
    with a mouse they turn like dials and a sheen follows the pointer.
  - **Awards:** the awards sit on a thread, each marked by a laurel. The thread draws across and each laurel grows its
    leaves as it arrives; on hover the leaves fill. Four in a row on wide screens, two by two on tablets, and a
    column with the thread down the left on phones.
- **Tour:** the heading, the tour's title and chapters, and a link sit beside a contained, glass-framed poster rather
  than a full-width image.
- **Closing call to action (`CtaBand`):** open to the page, not a card. Centred copy sits on saturated tangerine
  and teal light that fades into the page on every side. An optional `note` sets a small line under the actions
  (the home page's "30-day free trial").
- **Every compliance week (`WeekStory`):** right after the hero, the story from Gieom's design: five moments from
  "A new circular lands on Friday evening" to "Thursday arrives and the auditor asks for proof". Each pairs the copy
  with a live product demo (`CoverageDemo`, `DraftDemo`, `GovernDemo`, `SopDemo` and `ProofDemo`, where the auditor's
  questions are answered one click each).
  - **The heading:** the section opens with one main heading block: the title, the sentence under it and the
    section's two calls to action (Book a demo, Start free trial), which appear here only, not in each chapter.
    It is centred over the thread on desktop and aligned to the thread's rail on phones and tablets, where the
    buttons stack at full width on narrow screens.
  - **The thread:** an SVG thread runs through the week (a faint dotted route, the drawn line in the tangerine-to-teal
    gradient, a soft glow and a bright head), starting from a point of light under the heading's buttons. Each
    chapter's node catches light, with a small burst, when the thread reaches it.
  - **Desktop:** copy and demo alternate either side, and the thread weaves between them. It draws itself under the
    reading line as you scroll, with its head following the eye. The chapter being read is fully lit, with the
    light of its day behind its demo, and the others rest a little back. Demos drift with a light parallax.
  - **Phones and tablets:** one column with the thread down the left, and the demos at full width. The thread
    travels on to each chapter as you reach it, as a timed move rather than one tied to the scroll.
  - **Arrival:** each title rises in word by word, the answer and body follow, the list rules draw, and
    the demo slides in from its side. Every arrival plays once. Chapters already on screen are never hidden, and
    with reduced motion or without scripts everything is simply there.
  - **Steady height:** a playing demo never changes the page's height, so nothing below it (the pinned 3D story
    included) moves. The Draft demo keeps space for its inserted clause and shows "Drafting…" where the draft will
    appear, and each visual also keeps the tallest height it has shown at its width.
- **How it works (`CapabilityStory` + `src/components/story/scene.ts`):** "Gieom.cloud brings all of it together"
  as a pinned 3D story with an index.
  - **Pinned:** the section holds still while you scroll through it. Scrolling moves the story along: the copy for
    each capability changes in place, and the camera moves through one scene, coming in to the document for Magpie
    AI and rising for the Impact Analyser's shockwave. The opening shot is the section's heading beside the policy
    document on its tray, on a faint drafting grid, with dashed footprints and guide paths.
  - **One capability at a time:** only the capability being told is built, as you reach it, and it folds away as you
    leave. The document, the other capabilities and the light links between them appear only for the opening shot
    and the Impact Analyser's overview.
  - **The index:** all ten capabilities stay in view, each with a hairline that fills as the story passes through
    it. Tapping one moves the page to that point in the section, and the camera flies straight there instead of
    sweeping through every capability between.
  - **The scroll cue:** under the opening copy, "Scroll to explore" beside a short thread. It rises in from below
    when the story pins, and a drop of light runs down the thread, landing with a small ring, until the reader
    scrolls; from then on the thread is a gauge that fills with the way into the first capability, with the light
    riding its front. The first time the story pins, a light also runs along the ten lines of the index in turn.
  - **The continue button:** a round button at the end of the index, so the story never feels like the end of the
    page. Its ring fills with the way through the story as you scroll. If the reader stops scrolling while the story
    is pinned, it pulses gently after a moment and its arrow nudges down, then settles as soon as they scroll again.
    A tap moves on to the next capability; from the last one it glides the page on past the story.
  - **Desktop:** copy on the left, the scene in its own column on the right, the index of names along the foot.
  - **Phones and tablets:** the scene on top, the index under it as one tappable segment per capability with a
    count, then the copy, all within one screen. Nothing scrolls sideways.
  - **Phones held sideways** (short landscape screens): the copy runs down the left at the screen's full height and
    the scene sits on the right with the index under it, so everything still fits one screen. On the smallest of
    them the Impact Analyser's summary line is left out (the scene shows the same result).
  - **Moves with the scroll:** on every screen the copy is moved by the scroll itself rather than by timed fades.
    Each capability's copy rises in from below, line by line, as its chapter begins and lifts away as it ends,
    eased at the camera's own rate, so the copy and the scene move together and play backwards when you scroll back
    up. The opening copy starts drifting up with the first scroll and fades over the second half of its chapter.
    Desktop moves further (40px, the opening 64px); on phones and tablets, where the copy sits just under the index,
    the distances are smaller (26px and 12px) so nothing reaches the index. Only a tap on the index makes the camera
    fly; a fast swipe always moves through the story with the finger. With reduced motion the copy changes in place.
  - **Steady copy:** every chapter's copy starts at the same line, so the title never jumps as the chapter
    changes. Copy that would not fit its space on a short screen is set slightly smaller, chapter by chapter
    (`--fit`), and the line above the title keeps its size.
  - **Steady background:** the section's light is part of the pinned screen, so nothing slides behind the copy
    while it holds still. The screen is full-bleed (its light reaches both edges on wide screens) while the content
    keeps to the page width.
  - **No flicker:** nothing is laid over or masked on the live canvas. Its edges fade inside WebGL (a full-screen
    pass that multiplies the drawing towards the edges), and no text scrolls across it.
  - **Fallbacks:** before the script runs, or without it, the story is plain text in flow. Without WebGL the copy
    and index still work.
  - **Models:** each capability is drawn as the product shows it, not as abstract shapes. Thin matte cards carry
    printed interface detail: tabbed register cards, Magpie's suggestions lifting off the clauses they touch, a
    policy joined to its regulation, control, risk and owner, an SOP flow in two swimlanes, a workflow canvas with
    its form and escalation matrix, the lifecycle rail with the board tier, a roster of readers, the 5 × 5 heat map
    and a dashboard. There are no spheres, cubes, glass or gloss.
  - **How it is built:** every model is a few merged meshes built from flat outlines (`Geo`), coloured by role from
    one palette uniform, so a theme switch is a single uniform update. Connectors are constant-width screen-space
    lines (`Lines`) that draw in, carry a travelling highlight and the Impact Analyser's wave. Quality adapts: if
    frames run long, the scene renders fewer pixels, and it redraws at once after any resize so the canvas
    never shows a blank frame. The original illustration labels are plain HTML annotations
    projected beside the objects, never in boxes.
- **Motion:** `MotionProvider` runs Lenis smooth scrolling on GSAP's ticker. On every route it reveals `.reveal`
  blocks with staggered fades and section headings line by line (SplitText, reverted afterwards). Only content that
  starts below the fold is ever hidden, so nothing flashes and nothing stays hidden if scripts fail. Hero copy enters
  through CSS (`.load-in`, `Rise`), and client-side navigations fade the new page in (`template.tsx`). Everything
  respects `prefers-reduced-motion`.
- **Moving between pages:** a link opens the new page at its top at once, or at its `#anchor` when it has one. The
  jump is never animated through the new page, and a smooth-scroll glide still running from the previous page is
  cancelled (`startPage` in `src/lib/scroll.ts`, called from `MotionProvider`). Back and forward keep the position the
  browser restores. A link to the page you are already on, such as the logo on the home page, glides back to the top.
  `<html data-scroll-behavior="smooth">` lets Next.js switch CSS smooth scrolling off during route changes.
- **Sharp text by rule:** nothing that contains text is rotated, scaled or put in perspective. Motion on text is
  translate and opacity only, cleared when it ends.
- **Glass, kept calm:** cards, the secondary button, the header, the demo window and the replay control share the
  `--glass-*` tokens: a mostly solid light fill, a soft top highlight, a quiet rim, a faint teal inner glow and a
  navy shadow, with a light blur and little added saturation. Real backdrop blur is kept to the few surfaces with
  detail behind them, so scrolling stays light on phones.
- **Pricing page (`TrialPlan`):** one wide card for the 30-day free trial, in the pricing cards' style (the light card
  with the teal rim, the ruled price, the ticked list): the offer ("Free for 30 days", Start free trial, Book a demo)
  beside what the trial includes, which comes from `src/lib/trial.ts` (shared with the trial page). From 900px the
  two sit side by side with a rule between; below that they stack, the list in two columns on tablets and one on
  phones, where the buttons fill the width.
- **Pricing switch (`PricingTiers`, not on the page at the moment):** a pill slides under the chosen billing period and turns from teal (monthly)
  to tangerine (annual) along the brand gradient, so the colour sweeps across it as it moves. The three cards follow
  it: a band of the new colour crosses each card in turn (the way the pill moved), each card settles, and its light,
  rim, price rules and ticks turn teal or tangerine; the prices roll over to the new period. Without script the
  chosen option is simply filled, and with reduced motion the colours change at once.
- **Navigation:** the second menu is "For consultants", with Compliance officers and Policy & procedure officers
  (the consultants page). There is no Resources menu and no sign-in link. The footer's Solutions column still lists
  the three role pages. The four industry pages are still built, but nothing in the menu or footer links to them.
- **Phones and tablets (touch screens):** built to avoid the usual causes of mobile flicker.
  - Gradients stay still.
  - Only the header bar keeps a backdrop blur.
  - Nothing masks a live WebGL canvas. The 3D story fades its edges inside its own canvas, and soft overlays do the
    other fades.
  - Scrolling is native: Lenis is off, and there are no scroll-linked reveals or parallax. The one scroll-linked
    motion is the copy of the pinned 3D story, which moves inside a screen that is itself holding still.
  - The week story's thread moves chapter to chapter, never with the scroll position.
  - The page transition is a plain fade.
  - The 3D story's canvas keeps its drawing buffer within a pixel budget phones and tablets will allocate.
- **No template tropes:** no icons in tinted squares, no status pills with dots, no numbered step badges, no glass
  kicker pills and no gradient text. Lists use a short teal rule.
- **Interaction:** `SpotlightController` lights `[data-spotlight]` cards under the cursor with one delegated listener.

## Project structure

```
src/
  app/
    layout.tsx               Root: fonts, theme bootstrap, metadata
    globals.css              Reset, base typography, context tokens, buttons, chips, bento rules, utilities
    (site)/                  Pages that share the header and footer
      page.tsx               Home
      products/*             Six product pages
      solutions/*            Seven solution pages (three roles linked; four industry pages built but unlinked)
      about, customers, partners, careers,
      pricing, trust, contact, demo, trial, status, privacy, terms, dpa
    admin/                   Pricing admin (own layout, not indexed)
    not-found.tsx
  components/
    layout/                  Header (floating bar, mega menu, drawer), Footer, ThemeToggle, SpotlightController
    motion/                  MotionProvider (Lenis + GSAP reveals, scroll position when pages change)
    blocks/                  PageHero, ProblemGrid, FeatureStep, Tiles, CtaBand, Timeline, Faq,
                             IndustryPage template, LegalLayout
    home/                    HomeHero, ImpactMap (widget board), AiFilm (the AI video), WeekStory,
                             CapabilityStory, TrustedBrands, Standards, PlatformStack index, product demos
    story/                   scene (three.js) for the How it works story
    mocks/                   Product UI mock-ups used across pages (registers, RCSA, workflow…)
    forms/                   Field primitives, Contact and Trial forms, StaticForm
    booking/                 The CRM booking calendar: the dialog for every "Book a demo" link, and its frame
    pricing/, resources/     The trial plan card, the tier cards (live prices, not shown at the moment) and
                             switch, case-study filters
    admin/                   Pricing admin: sign-in, setup step, dashboard, password change, form checks
    ui/                      GradientBg, Showcase, Status, Rise, Icon, Logo, ButtonLink, Section, Screenshot, VideoPlayer
  lib/
    routes.ts                Every internal URL in one place
    navigation.ts            Header and footer menus
    hooks.ts                 useInView, useSequence (demo timelines), reduced-motion
    scroll.ts                Smooth-scroll instance, scroll lock, page-start and scroll-to helpers
    geometry.ts              Layout offsets for demo cursor targets, unaffected by entrance transforms
    theme.ts                 Theme bootstrap and toggle logic
    firebase.ts              Firebase config and on-demand Database / Auth (emulators for test builds)
    pricing.ts               Price shape (with the optional fourth tier), checks, formatting and the live subscription
    booking.ts               The CRM booking calendar's address
    media.ts                 The AI video's file (empty until the video exists)
    trial.ts                 The free trial's length and what it includes (pricing and trial pages)
  styles/                    Design tokens, fonts, shared page modules
```

## Content notes

- Copy matches the live original site as of 12 November 2026, including the home page's proof list and the tour
  title. Changes the client sent on 30 November 2026 replace it where they apply: the home headline and sentence,
  the closing band ("Better policies. Clearer procedures. Smarter ways of working."), the Trust & Security hero, the
  GIEOM section on About, and the support and partners addresses on Contact (security mail goes to support for now).
- The trial is 30 days (the pricing card, the trial page and the Terms). `/pricing` shows only the trial; the tier
  comparison table, the tier-only FAQ answers and the "Not sure which tier?" band were removed on request.
- The home page's "Trusted by Leading Brands" and "Build on globally recognised standards" take their words and
  logos from gieom.com/dev (27 November 2026); their design is the site's own.

- Bracketed items such as `[period]` or `[default region]` are placeholders carried over from the original
  site. They are highlighted on purpose so they are easy to find and replace.
- Booking a demo goes through the CRM's own calendar (see “Booking a demo” above). The Contact and Trial forms show
  their confirmation state on submit; they are not connected to a backend yet, as in the original prototype. The
  Trust and Partners forms validate and confirm on the button.
- Case studies, job openings and the DPA download link to `#` until those pages exist.
