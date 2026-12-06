# devot-site

The landing page for [Devot](https://github.com/devot-notes/devot), local-first Markdown notes for macOS, served at https://devot.online.

A static [Astro](https://astro.build) site: plain CSS on Devot's design tokens, a few small scripts for scroll motion and clip playback, deployed by Cloudflare Pages.

## Requirements

- Node 24: the exact version is in `.node-version`, which CI and Cloudflare Pages both read.
- pnpm 12.10.1 (`packageManager` in `package.json`).

`pnpm install` also installs the git hooks (lefthook): formatting and lint on commit; on push, a block on pushes to `main`, then format check, type check and unit tests.

## Commands

| Command              | What it does                                                               |
| -------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`           | Development server                                                         |
| `pnpm build`         | Static build into `dist/`                                                  |
| `pnpm preview`       | Serves `dist/` (without the headers in `public/_headers`)                  |
| `pnpm format`        | Formats with oxfmt (`pnpm format:check` only checks)                       |
| `pnpm lint`          | oxlint                                                                     |
| `pnpm typecheck`     | `astro check`: `.astro` and `.ts` files                                    |
| `pnpm test`          | Vitest unit and policy tests                                               |
| `pnpm test:dist`     | Vitest checks of the built site; run `pnpm build` first                    |
| `pnpm test:e2e`      | Playwright smoke tests in Chromium and WebKit against `dist/`; build first |
| `pnpm tokens`        | Regenerates the files copied from Devot at the pinned commit               |
| `pnpm tokens:check`  | Fails with `E_TOKENS_STALE` when the committed copies differ from the pin  |
| `pnpm tokens:update` | Moves the pin to Devot's current `main` and regenerates                    |
| `pnpm media:capture` | Records the product clips from Devot's UI-test build and encodes them      |
| `pnpm media:encode`  | Encodes the clips again from the frames already recorded                   |
| `pnpm media:device`  | Records the product clips from the real app on this Mac (see below)        |
| `pnpm facts`         | Checks the page's claims about Devot against Devot's own files             |
| `pnpm check`         | Everything CI runs, in order                                               |

Playwright needs its browsers once: `pnpm exec playwright install chromium webkit`.

Local runs are capped so they leave the machine usable: Vitest uses 3 workers (`SITE_TEST_WORKERS`), Playwright 2 (`SITE_UI_WORKERS`). The Playwright server listens on port 4322 (`SITE_UI_PORT`); a server already on that port fails the run unless `SITE_REUSE_SERVER=1`.

## Design tokens from Devot

The site uses Devot's design tokens, its dove and its app icon. `devot.pin.json` holds the Devot commit they come from; `scripts/tokens/` downloads these files from `raw.githubusercontent.com` at that commit:

| Devot file                                                                        | Generated copy                   |
| --------------------------------------------------------------------------------- | -------------------------------- |
| `src/renderer/src/theme/tokens.css`                                               | `src/theme/tokens.css`           |
| `design/app-icon/dove.svg`                                                        | `src/assets/dove.svg`            |
| `design/app-icon/dove.svg`, in the ink of `design/app-icon/lockup-dark.svg`       | `src/assets/dove-dark.svg`       |
| `design/app-icon/dove-small.svg`                                                  | `src/assets/dove-small.svg`      |
| `design/app-icon/dove-small.svg`, in the ink of `design/app-icon/lockup-dark.svg` | `src/assets/dove-small-dark.svg` |
| `design/app-icon/source.svg`                                                      | `src/assets/app-icon.svg`        |
| `design/app-icon/source-small.svg`                                                | `src/assets/app-icon-small.svg`  |
| `design/app-icon/source-ios.svg`                                                  | `src/assets/app-icon-ios.svg`    |

Each copy starts with a `Generated from devot-notes/devot@<sha>. Do not edit.` header. Devot has no dark dove of its own, so the dark copy takes the dove's shape and the gradient of the lockup for dark grounds. To take newer tokens, run `pnpm tokens:update` and commit the pin with the regenerated files. Errors carry a code: `E_TOKENS_STALE`, `E_TOKENS_FETCH` (download failed), `E_TOKENS_PIN` (malformed pin file), `E_TOKENS_SHAPE` (a Devot file lacks the `devot-ink` gradient the dark dove needs) or `E_TOKENS_ARGS` (unknown flag).

The header, the download pill, the privacy section and the footer draw the simplified optical dove at 26, 26, 30 and 28 px respectively: `dove-small.svg` on light, `dove-small-dark.svg` on dark. The larger closing mark and social preview keep the full detail from `dove.svg` (or `dove-dark.svg` on dark). The build makes the icons from the optical app icon, preserving its palette and surface effects, at stable unhashed paths (`src/pages/*.ts`): `/favicon.svg` is the simplified small cut, the one Devot uses at 16 and 32 px, cropped to its tile; `/favicon-192.png` is the full icon cropped to its tile; `/apple-touch-icon.png` is the full-bleed square, opaque, since iOS rounds the corners itself. It also renders the link-preview image, `/og.png` (1200x630, `src/lib/og-image.ts`): the hero poster's app window on the Tide gradient with the optical dove above it, every colour from the tokens and the dove. `Base.astro` announces it with its size and description to Open Graph and as a large Twitter card; `pnpm test:dist` fails when a tag or the file is missing.

Components use Devot's semantic tokens (`--color-text-*`, `--color-surface-*`, `--color-accent-*` and so on) or the site variables built on them in `src/styles/site-tokens.css`. A policy test refuses colour literals anywhere else in `src/`.

Devot's theme backdrops blend their outer stops toward the middle one by the app's Gradient setting (`--gradient-strength`, 0 to 100). The site sets it to 100 in `site-tokens.css`, the full gradient the clips were recorded with, and `src/lib/gradient.ts` reads such a gradient for the hero backdrop and the link-preview image.

A part of the page can keep one appearance whatever the reader's scheme: an element with `data-scope="dark"` and Devot's `data-appearance-preview="dark"` takes Devot's dark tokens, and `site-tokens.css` works every site variable out again inside it The home page is such a part, from its root. A media query cannot see the scope, so every rule a stylesheet has under `@media (prefers-color-scheme: dark)` has the same rule beside it for `[data-scope='dark']`; `tests/policy/night.test.ts` fails when one is missing or differs.

## Facts check

Every claim the page makes about Devot that Devot's own files can settle is checked by `pnpm facts` (`scripts/facts/`):

- each shortcut a card shows is its command's default in `src/renderer/src/commands/registry.ts`, drawn and spoken the same way;
- each search operator the Find feature names is a qualifier in `src/core/search.ts`, and a minus still excludes;
- the statuses, the gradient themes (names, count, light and dark), the app names on the cards and the "Backlinks" label match Devot's catalog (the area modules under `src/renderer/src/i18n/en/`) and tokens;
- the template placeholders, the update timing (`src-tauri/src/licence/schedule.rs`, and `src-tauri/src/updates.rs` for betas and the feed), the source licence (`LICENSE`, FSL-1.1-MIT) that the footer, the Local-first facts, the Download lead and the terms of sale name, and its holder, macOS 15+ (`tauri.conf.json`), Apple Silicon and Intel (the release workflow's `Devot_<version>_universal.dmg`) and iOS 26+ (the deployment target in `src-tauri/gen/apple/project.yml`);
- the price of Devot Pro in the pricing section's iPhone note is the one in `src-tauri/apple/DevotStore/DevotStore.storekit`;
- the Revision History card's pause and retention (every version for a day, then hourly for a week, then daily) are those of `src/core/revisions.ts`, which keeps versions on this Mac;
- the README still says builds are ad hoc signed and not notarised, so macOS asks once, and to right-click Devot and choose Open the first time (the note under both download buttons); the mirror folder is never read back; MCP clients run a bridge inside Devot's own binary;
- every link to a section of Devot's README (the install steps, MCP clients, contributing) names a heading the README has;
- the trial length the pricing title and the terms of sale name is `LENGTH_MS` in `src-tauri/src/licence/trial.rs`, and `src/core/entitlements.ts` still gates editing, sync and AI but not reading (`localNotes`), as the read-only notes say.

It reads the checkout `DEVOT_CHECKOUT` names; without it, the pinned commit in `devot.pin.json`, from the clone `pnpm media:capture` keeps in `.cache/media` (or `MEDIA_CACHE`) when there is one, else from `raw.githubusercontent.com`. Each problem is one line starting with its code (`E_FACT_SHORTCUT`, `E_FACT_OPERATOR`, `E_FACT_STATUS`, `E_FACT_THEME`, `E_FACT_LABEL`, `E_FACT_LINKS`, `E_FACT_PLACEHOLDER`, `E_FACT_UPDATES`, `E_FACT_LICENCE`, `E_FACT_PLATFORM`, `E_FACT_RELEASE`, `E_FACT_SIGNING`, `E_FACT_MIRROR`, `E_FACT_MCP`, `E_FACT_REVISIONS`, `E_FACT_ANCHOR`, `E_FACT_TRIAL`, `E_FACT_STORE`); `E_FACT_STALE` means the page no longer says what a check expects, so the check needs updating with the copy; `E_FACT_SOURCE`, `E_FACT_PIN` and `E_FACT_FETCH` mean Devot's files could not be read; `E_FACT_ARGS` means an argument was passed to `pnpm facts`, which takes none (set `DEVOT_CHECKOUT` instead). A download that fails in a way that may pass (no connection, a 15-second timeout, HTTP 408, 429 or 5xx) is tried four times, 1, 2 and 4 seconds apart. A file still missing after that does not fail the run: the checks that read it are skipped and named in one `W_FACT_UNREACHABLE` warning (an annotation on the run in GitHub Actions), while every check whose files arrived still runs and fails on a mismatch. Any other failure, such as a file the pinned commit lacks (HTTP 404), is `E_FACT_FETCH`. `tests/unit/facts.test.ts` runs the same checks on a cut-down Devot. `pnpm check` and CI's `check` job run `pnpm facts` against the pin; run it yourself after changing copy and after moving the pin.

## The page

`src/pages/index.astro` composes its sections from `src/components/home/`, each a `section` with an accessible name: `Hero` (`#hero`), `Features` (`#write`), `CardGrid` (`#cards`), `IPhone` (what is new in 1.1, then Devot for iPhone at `#iphone`), `Privacy` (`#local-first`), `Pricing` (`#pricing`) and `ClosingCta` (`#download`). Copy lives in one namespace file per area, `src/i18n/en/chrome.ts`, `hero.ts`, `features.ts`, `cards.ts`, `demo.ts`, `iphone.ts`, `privacy.ts`, `pricing.ts`, `legal.ts`, `support.ts`, `media.ts` and `llms.ts`, which `src/i18n/en.ts` spreads into the catalog; a unit test fails when a file is left out or two files define the same top-level key.

### The night

The home page is one night in either scheme. `<Base night>` in `src/pages/index.astro` puts `data-scope="dark"` and `data-appearance-preview="dark"` on the root element, declares `color-scheme: dark` and gives the browser the dark theme colour alone, so the sky, the copy, the cards and the header take the dark appearance before any script runs and keep it down the page. Every other page follows the reader's scheme.

The recordings follow: each `<Clip … scheme="dark" />` on the home page is pinned to the slot's dark variants (`pinned` in `src/media.ts`), so a light system loads the dark files too and never the light ones. The hero's is `<Clip name="hero" scheme="dark" priority />`, one recording and one poster on the first screen. The light variants stay in `public/media/` for the pages that follow the reader's scheme.

The iPhone beside the window plays a recording too, `src/assets/iphone/p2-read-dark.mp4` (440 by 956, built to `/_astro/`): `mirrorPlayback` (`src/scripts/hero-phone.ts`) asks for it when the hero clip first plays, and plays and rests it with that clip, so the reader's pause, the tab and the scroll stop both. The two phones in the iPhone section are the dark stills in `src/assets/iphone/`, resized to WebP at build time, as is the hero phone's poster; a device's outline is drawn in CSS around each (`--site-device-bezel`).

### The sky behind the page

`PageSky.astro` carries the hero's aurora behind the rest of the home page: a layer fixed to the viewport under every section (`src/styles/home/sky.css`), so the sections and the margins beside them lie under one moving sky and the hero's own fades into it. The page has one WebGL canvas, the one in this layer, and one shader on it (`src/scripts/hero-backdrop.ts`, started by `src/scripts/page-sky.ts` once the page has painted). A frame is one draw of that shader or two (`skyPasses`). The soft sky goes wherever the page lies over it: no tight lower edge or bright core to a band, a fifth of the shimmer and a veil of the page colour, since this sky lies behind text; it is laid out in the window, so it never moves with the scroll. Over it goes the hero's sky at full strength, laid out in the box of the hero's CSS sky and moving with the hero, under the dome that rises below the window, and thinning out across the last 16 % of the hero as the CSS sky does under its mask. The hero's film grain is not the shader's to draw: the canvas holds half the display's pixels or fewer, and a grain drawn on it comes out in blocks four device pixels wide on a high-density display. It is the same image the CSS sky wears (`.aurora-grain`), in a layer of the page's own straight over the sky (`.sky-grain`), where its soft-light blend reaches the canvas: it stands in the hero's box in the page, which `hero-backdrop.ts` writes to it when the hero's size changes (`HERO_BOX`), and scrolls with the page as the hero does. The hero has no canvas of its own: once the shader draws, its CSS sky, grain and dome fade out and the canvas behind the page shows through it. The shader takes the hero's place from the scroll, how far its sky trails the page and the dome's opacity from `--hero-sky` and `--hero-dome`, which `hero.ts` writes, and the entrance scale from the CSS sky itself, so its sky stands where the CSS one stood (`HERO_SKY` and `HERO_DOME`, which a unit test keeps in step with `hero.css`). A frame that moves the hero is drawn at once and the rest at 30 a second. While the reader's pause holds, the flow stops and the sky still follows the scroll: it must not keep the hero's strength under a section scrolled over it.

One canvas is one context and one shader build in every browser, which is what lets a browser that builds shaders on the main thread (Safari, which has no `KHR_parallel_shader_compile`) flow behind every section too. An earlier version drew the page's sky on a second canvas, and such a browser had to keep the CSS aurora there: a second build held the page in the middle of a scroll, and a second canvas on a software GL, as WebKit's in CI, ran tests out of their time and lost contexts. Until the shader draws, without WebGL and on phones the CSS auroras show, the hero's and under the canvas the page's, whose bands drift slowly on transforms only (`--aurora-drift`). Either stops with the reader's pause, slows with reduced motion, and falls back or holds still for the whole page at once (`data-backdrop` and `data-backdrop-state` on `[data-page-sky]` and on the hero, whose state is `idle` while it is off screen too; `data-backdrop-reason` on `[data-page-sky]`; `data-aurora-still` on the root).

The sky is fixed, so every line that lies on it passes its brightest point as the page scrolls. Its strength keeps the page's text, its muted tier and its links at 4.5:1 there: a veil of the page colour lies over the sky (`--sky-veil`, 53 %), which leaves it 47 % of itself. The CSS sky wears it as a layer; the shader reads the same value and lays the veil itself, so that it can lift it where the hero is. `tests/e2e/contrast.spec.ts` measures both skies, the shader's as it is drawn at moments spread over three minutes of its flow. The faintest tier needs darker ground than that. It lies on the sky only in the footer, where the night comes down to the ground: a shade of the page colour rises under the footer from edge to edge of the page. For the same reason the features list sets its resting steps in the muted tier.

A layer fixed under a scrolling page is put together again on every scrolled frame. Where no GPU does that, an opacity on the whole sky and the filters the hero's aurora wears made such a frame cost close to twice as much (61 to 68 ms against 37 without a sky, on a software renderer at 1440 by 900), enough to run WebKit's longest keyboard walk in CI out of its time. Hence the veil, which blends to the same colours as an opacity would, and a CSS aurora without filters, its bands taking more of their pigment instead: a frame then costs 41 to 43 ms. `tests/e2e/night.spec.ts` keeps the sky free of both.

A band over the hero is tight at its lower edge under a long glow (`--aurora-band-tight` in `src/styles/aurora.css`); behind the page that edge would draw a line across a section, so the CSS sky's bands and the closing section's take `--aurora-band-soft`, which thins out evenly on both sides. The hero's, the iPhone stage's and the closing section's brighter skies sit over the page's. The closing section's fades in and out under a mask that stays with the section while the aurora under it moves with the scroll, and the mask is clear at the section's own edges, so the section never cuts its light off.

### Pricing and the pages a sale needs

Devot opens with a free trial that includes everything; once it ends without a licence, Devot is read-only. A licence, bought once, unlocks everything. The facts of the sale live once in `src/site.ts`: the price (`LICENCE_PRICE`), the refund window (`REFUND_DAYS`), the trial length (`TRIAL_DAYS`, spelled out by `src/lib/words.ts`), and the licence service's `/buy` (Stripe Checkout) and `/resend` (the form that mails a lost key) URLs. The copy builds on them, and a unit test fails when the price, the window or the trial length is written anywhere else in `src/`; a policy test refuses "free" anywhere but in "free trial". Hyphenated words in the read-only notes stay on one line: `src/components/Unbroken.astro` wraps each in a `site-nowrap` span. The Pricing section links the terms of sale (`/terms`) and the refund policy (`/refunds`), both rendered by `src/components/LegalPage.astro` from `src/i18n/en/legal.ts`; the footer links them on every page. The site gives no email address: `pnpm test:dist` fails on one in any page.

### Docs

`/docs` lists the guides and `/docs/<slug>` renders each one through `src/components/Article.astro`. Their copy, made of paragraphs, lists and code blocks, lives in `src/i18n/en/docs.ts`; a new guide is one more entry in `docs.pages`, which also adds it to the sitemap, the docs index and `/llms.txt`. Code blocks are lists of lines, so every line is catalog text. `tests/unit/docs.test.ts` checks each guide's title and description lengths, its anchors and its links.

### Blog

`/blog` lists the posts, newest first, and `/blog/<slug>` renders each through the same `Article.astro`, with its date and a schema.org `BlogPosting`. Posts are copy in `src/i18n/en/blog.ts` built from the same blocks as the docs; a new post goes at the top of `blog.posts` with its ISO `published` date and the matching `publishedLabel`, which `tests/unit/blog.test.ts` checks against each other.

### Structured data and llms.txt

Each home page carries a schema.org `Organization` (tied to the repository by `sameAs`), the `SoftwareApplication` it publishes, the `WebSite` and its own `WebPage` in its language as JSON-LD (`src/lib/structured-data.ts`); each blog post is a `BlogPosting` and each guide a `TechArticle` (with an `FAQPage` when it has questions), both with a `BreadcrumbList` back to the home page; the docs index, the blog and the comparisons are each a `CollectionPage` with the `ItemList` of their pages. `/llms.txt` lists the site's facts, features, pricing and docs as Markdown for language models, and `/llms-full.txt` carries every docs page, comparison and post in full (`src/lib/llms-txt.ts`, served by `src/pages/llms.txt.ts` and `src/pages/llms-full.txt.ts`). Each post and comparison has its own link-preview image, its heading on the Tide gradient (`pageOgImage` in `src/lib/og-image.ts`, served under `/og/`), and its sitemap entry is dated by when it went up or was checked. Both are built from the catalog and `src/site.ts` at build time, never written by hand: rewording copy or adding a feature or card updates them with no other change. They read copy by key, so renaming or regrouping a key they use (the hero lead, the features and cards, the pricing tiers, the footer links) is a type error until `src/lib/llms-txt.ts` follows it. The platform (`PLATFORM`), the price and the currency are facts in `src/site.ts`, so the copy may word them however it likes. `pnpm test:dist` checks that only those pages carry JSON-LD and that `dist/llms.txt` and `dist/llms-full.txt` match the generator.

`/compare` lists the comparison pages and `/compare/<slug>` renders each through `Article.astro`, with a table block (`kind: 'table'`) that stacks into labelled rows on a phone. Their copy lives in `src/i18n/en/compare.ts`; each page lists its sources and the date its facts were checked, and `tests/unit/compare.test.ts` checks both.

The sitemap names the Chinese page beside each English one with `hreflang` alternates (`SITEMAP_I18N` in `src/i18n/index.ts`) and dates each blog post by its `published` day (`src/lib/sitemap.ts`).
The blog is also an RSS feed at `/blog/rss.xml` (`src/lib/feed.ts`), which every page announces; a post's page is an Open Graph `article` with its date.

After each merge to `main`, the IndexNow workflow (`.github/workflows/indexnow.yml`) waits until the live `/build.txt` names the merged commit (Cloudflare Pages writes `CF_PAGES_COMMIT_SHA` into it at build time), then runs `pnpm indexnow`, which reads the live sitemap and submits every address to IndexNow, which Bing and other engines crawl within hours. Run `pnpm indexnow` by hand to submit again. The key it proves the site with is `INDEXNOW_KEY` in `src/lib/indexnow.ts`, served as `public/<key>.txt`; it is public by design.

### Fonts

Display and section headings are set in Fraunces (SIL OFL 1.1, `public/fonts/OFL.txt`); body, UI and labels stay on the system font. `public/fonts/` holds two cuts of the variable files from the Google Fonts repository (`ofl/fraunces/`), 38 KB together: SOFT 100 and opsz 144 fixed, WONK 0 upright and 1 italic, weight 330 to 360, Basic Latin plus the catalog's punctuation, `kern` and `liga`, no hinting. They were cut with fontTools 4.67 (with `brotli` for woff2), once per file:

```sh
fonttools varLib.instancer 'Fraunces[SOFT,WONK,opsz,wght].ttf' SOFT=100 WONK=0 opsz=144 wght=330:360 -o instanced.ttf
pyftsubset instanced.ttf --unicodes=U+0020-007E,U+00B7,U+201C,U+201D --layout-features=kern,liga --no-hinting \
  --drop-tables+=gasp,DSIG --name-IDs=0,1,2,3,4,5,6,13,14 --flavor=woff2 --output-file=fraunces-roman.woff2
```

The italic takes `Fraunces-Italic[SOFT,WONK,opsz,wght].ttf` and `WONK=1`. Keep the `STAT` table: without it WebKit draws every weight at the axis minimum. `src/styles/fonts.css` swaps the faces in over `Fraunces Fallback`, Georgia sized to Fraunces' widths and line metrics so the headings keep their breaks, and `Base.astro` preloads both files. `tests/unit/fonts.test.ts` fails when the catalog gains a punctuation mark the cut lacks, when a heading tier's weight leaves the cut's range, or when the files pass 40 KB; recut then.

## Motion

`src/styles/motion.css` holds the vocabulary: three easings (`--site-ease-out`, `--site-ease-text`, `--site-ease-media`, built on Devot's motion tokens), a duration scale (`--site-dur-quick`, `-reveal`, `-media`, `-hero`) and a stagger step. `src/lib/motion.ts` mirrors the numbers for scripts, and a unit test keeps the two in step.

- `data-reveal` (optionally `scale` or `fade`, and `data-reveal-index` to fix the stagger order): `revealOnScroll` sets `data-revealed` once the element scrolls in, and the stylesheet turns that into a transition. Nothing is hidden without scripting or with reduced motion; with reduced motion every element is revealed at once.
- `data-scroll="rise"` or `"drift"`: a scroll-linked effect in browsers with scroll-driven animations (`@supports (animation-timeline: view())`); elsewhere the element simply stays in its end state.
- `src/lib/scroll.ts` holds the scripted scroll effects CSS cannot express. `scrubScroll(apply, { lag })` calls `apply` with the scroll position, eased so it trails the scroll by `lag` seconds and lands on it exactly, once a frame and only while it moves. `scrollEffects(setup, { when })` runs `setup` only while reduced motion is off and the extra media query matches, and calls the function `setup` returns when that stops being true.
- Scripts set values through the CSS object model (`element.style.setProperty`, `setVar` in `motion.ts`), which the CSP allows; `style=` attributes it does not. A policy test refuses them in `src/`.

With reduced motion, everything that moves with the scroll or could make a reader dizzy (parallax, tilt, scaling, scroll-linked translation, the drifting strip of facts) rests in its final state and reveals show at once, while the clips still play on a loop (calm screen recordings that the pause stops) and the hero backdrop keeps a slow drift. Without reduced motion all of it runs as designed.

`src/scripts/site.ts`, loaded by `Base.astro`, starts `revealOnScroll`, `initPosters`, `initClips` and `initClipControls` for the whole page. `startSite` builds one "still" query from the pause (`pausedQuery`), which matches while the reader has paused animations, and passes it to `initClips` and `initClipControls`. `initClipControls` gives every clip a play button, named for its clip, while the pause holds: a press plays that clip once through. Otherwise only a clip the browser refused to start gets one (`play()` rejected with `NotAllowedError`, as in Low Power Mode): `initClips` hands it over, and a press starts the clip looping like the rest, after which the button goes.

The header's "Pause animations" toggle (`aria-pressed`; one button per layout, kept in step) stops every clip on its frame and the sky's flow, WebGL or CSS. `src/scripts/pause.ts` keeps the choice in `localStorage` (`devot-site:pause-animations`) and sets `data-animations-paused` on the root element while it holds; each script's copy of the state hears the others' changes through a document event. The toggle shows with reduced motion too, since the clips and the backdrop still move. The download pill (`src/scripts/header.ts`) shows between the hero's download button and the first section with buttons of its own (`data-pill-stop`: Pricing, then the closing section); at 800 px and wider it rests in the bottom-right corner and steps aside while it would cover 5 % or more of the visible part of any clip, and phones keep it as a bar along the bottom.

Playwright specs wait for a settled state, never for a fixed time: `tests/support/settle.ts` has `frames` (a number of animation frames), `steady` (a value unchanged over several frames, for eased and scrubbed effects), `animationsDone` (no finite animation or transition running), `scrollToY` and `placeEdge` (scroll, then wait for the scroll to land).

### Script weight

The page ships about 17 KB of script, gzipped. The hero's own script is 2 KB; the WebGL backdrop (`src/scripts/hero-backdrop.ts`, 7.5 KB) is a chunk of its own that the sky's script loads once the page has loaded and painted, so the CSS auroras are the first thing drawn: the canvas fades in over the page's, and then the hero's fades out over the canvas. With reduced motion the aurora, WebGL or CSS, drifts at a third of its pace. Phones (under 640 px) keep the CSS aurora, and so does a browser whose GPU cannot keep up: the CSS layers show and the canvas gives its context back. What decides that is what a draw costs: the first 8 frames drawn are read back from the GPU and timed, and the quickest may take 10 ms (`DRAW_CHECK`). Frame intervals back it up at looser marks, because they say as much about the page as about the GPU: clips starting hold frames up on any machine, and a browser saving energy runs every frame 33 ms apart, which a shader drawn 30 times a second keeps up with. So the first 60 frames at rest may come 36 ms apart at the median, and frames within half a second of a scroll (`SCROLL_REST`) 50 ms; they are still held to a mark, since a software GL draws on at a few frames a second through a whole scroll and takes the page with it, as WebKit's did in CI while those frames did not count. `data-backdrop-reason` on the sky says why the CSS layers show in place of the shader: `none` (no GPU to draw it), `slow` or `lost`. A canvas whose context is gone is drawn white while its opacity is in transition, so the canvas fades in only, the hero's CSS sky is back over it at once, and a canvas that falls back gives its context back two frames after it has gone out of sight. A context the browser takes away (`lost`) comes back: the CSS layers show meanwhile, and the shader is built again on `webglcontextrestored`. A desktop browser without WebGL, or one that draws it on the CPU (a software renderer such as SwiftShader or llvmpipe), keeps the CSS aurora still: compositing its drifting bands without a GPU takes a whole core and slows the page (`data-aurora-still` on the root). `src/scripts/pause.ts`, the pause state that the site, header and backdrop scripts share, is a chunk of its own, under 1 KB. `tests/built/script-weight.test.ts` holds the hero's first load to 25 KB and all scripts to 35 KB, gzipped.

## Product media

`src/media.ts` lists every slot: `hero`, `write`, `organise`, `find` and `card-1` to `card-6`. The measured values come from `src/media.json`, which the capture writes: width and height in pixels (twice the window points the clip shows), `points` (the window points across the clip, so a clip shown `w` px wide draws the app at `w / points` px per point), `minText` (the smallest text in the clip, in points; captions set in capitals are left out), loop length, `posterTime` (the frame the poster shows), the window edges the clip shows (`edges`: round and outline those, fade out the other sides), the closer `phone` cut where a slot has one, and the bytes of every file. Each slot has variants, most specific first: phone dark, phone light, dark, light. `public/media/<slot>/` holds each variant's `<slot>[-phone][-dark].webm` (AV1), `.mp4` (H.264) and `-poster.webp`; the light desktop files keep the plain names. `tests/unit/media.test.ts` checks the files against the manifest (posters at their sizes under 80 KB (the hero's desktop posters under 120 KB), 50 KB on phones; clip files under 700 KB each; the hero under 2 MB per scheme and its phone files at most 400 KB), `tests/unit/media-files.test.ts` each MP4's size and length, and `tests/unit/media-scenes.test.ts` the cuts (wide cards about half the window width, at most 52 %, narrow cards at most 45 %; a wide card's phone cut has the narrow cards' 4:5 shape, and a feature's phone cut is small enough to show whole).

`src/components/Clip.astro` renders a slot, `<Clip name="card-1" class="…" />`: a `video` with `width`, `height`, `muted loop playsinline`, `preload="none"` and `data-clip`, its files in `source data-src` with a `media` query per variant, AV1 before H.264. There is no `autoplay`, `src` or `poster` in the markup, so the browser requests nothing up front, and when it does it takes only the files for the reader's colour scheme and width. `src/scripts/posters.ts` sets the poster from `data-poster` and `data-poster-media` when the clip comes within 600 px of the viewport (with reduced motion too), and follows a change of scheme. `<Clip … priority />`, for the hero, takes its poster from `Clip.astro`'s stylesheet with a preload per variant, so the first screen's largest paint is the right file. Without scripts a `noscript` picture shows the poster. `src/scripts/clips.ts` gives the sources their `src` when a clip comes within 600 px of the viewport, plays it while any part of it is visible and the tab is shown, pauses it otherwise, and loads it again when the scheme or width changes, with reduced motion as without it. While animations are paused nothing loads or plays: a playing clip stops on its frame and the others keep their posters. Playback stays with the script: no clip has an `autoplay` attribute (`tests/policy/video.test.ts`), and a clip the browser refuses to start gets a play button (see Motion). A slot with `clip: false` renders its poster as an image instead.

### Recording the clips

The clips are the real app, recorded from Devot's UI-test build: its renderer in Playwright's WebKit with the notes kept in the page and Tauri mocked as in Devot's own UI tests. `pnpm media:capture [slot ...]` (every slot by default) does all of it:

1. Clones Devot at the commit in `devot.pin.json` into `.cache/media/devot/<sha>` (untracked; `DEVOT_GIT` names another source, such as a local checkout) and installs its dependencies, once per commit.
2. Starts the UI-test build's Vite server on port 5391 (`MEDIA_PORT`; a server already there fails the run unless `MEDIA_REUSE_SERVER=1`) and waits while the machine's one-minute load is 24 or more, for at most 15 minutes.
3. For each slot and each colour scheme, opens a 2x WebKit page in the Tide theme, fills it with the demo library in `scripts/media/library.ts` through the app's own services, and plays the slot's scene from `scripts/media/scenes.ts`: a soft pointer glides, clicks and hides while typing, and the app's own transitions run on the clip's clock. Each frame is a 2x screenshot of the part of the window the slot shows, together with its phone cut where that reaches past it, with the traffic lights the system would draw (`scripts/media/overlay.ts`); SF Symbols are drawn on this Mac (`scripts/media/symbols/render-symbol.swift`, so recording needs macOS with Xcode's command line tools). The run also measures the smallest text in each cut.
4. Encodes the frames (`.cache/media/frames/<slot>/<scheme>/`) with ffmpeg: AV1 WebM and H.264 MP4 for the clip and for its phone cut, raising the CRF until each file fits its budget, the last half second cross-fading into the first frame when a clip does not end where it starts; then writes the frame at the scene's poster time as each WebP poster, and the measurements and file sizes to `src/media.json`.

From an empty cache (2026-10-23, Devot at 8923fee): cloning and installing Devot took under a minute here, recording all ten slots in both schemes about 13 minutes and encoding about 6, and `.cache/media` grew to about 3.5 GB, 2.8 GB of it frames. The run reproduced the committed media: the same measurements in `src/media.json`, posters within half a level of 255 on average, and clips with the same frames apart from an app transition a frame earlier or later.

### Recording on a real Mac

The committed clips come from the real app instead: `pnpm media:device [slot ...]` records each scene from a debug build of Devot running on this Mac, so Glass, its blur and the pointer are the system's own (WebKit's screenshots leave `backdrop-filter` out; the capture above lays a near-opaque coat over Glass's floating surfaces instead). It takes over the screen, pointer and keyboard while it runs, about 25 minutes for every slot in both schemes, and needs the terminal allowed under Privacy & Security > Accessibility and Screen Recording.

1. Build the demo app once, from a Devot checkout with its dependencies installed: `pnpm tauri dev --config <file>` with a config that sets `identifier` to `io.github.jma49.devot.demo` (its own data folder, `~/Library/Application Support/io.github.jma49.devot.demo.dev`), `build.beforeDevCommand` to Devot's Vite with `scripts/media/device/devot/vite.config.ts` (`DEVOT_DIR` set to the checkout) and `'unsafe-eval'` added to `devCsp`'s `script-src`. Quit it once it opens.
2. `DEVOT_CHECKOUT=<checkout> DEVOT_BINARY=<target>/debug/devot pnpm media:device`. For each slot and scheme it empties the demo data folder, writes the demo library through Devot's own services into a real database (`scripts/media/device/devot/seed.ts`, run with Vitest in the checkout), starts the app over a still wallpaper (`scripts/media/device/input.swift`), places the window, plays the scene in real time through the media bridge (`scripts/media/device/devot/bridge.ts`, which answers the scenes' Playwright calls inside the app) and records the screen around the window with ffmpeg. The frames land where `pnpm media:capture` puts its own.
3. `pnpm media:encode`.

For a film, `MEDIA_FULL_WINDOW=1 pnpm media:device [shot ...]` records whole-window masters instead and leaves the clips alone: every shot of `scripts/media/film-scenes.ts` (the page's ten scenes, and `n1` to `n8` for features the page has no slot for) in the schemes its shot list names, lossless, to `.cache/media/film/<shot>-<scheme>.mkv` with a note of where the script starts and its beats (clicks, keys, typing and named steps). `MEDIA_GRADIENT` (0 to 100) sets Settings > Appearance > Gradient, which is 0 on a new library, so a gradient theme is one solid colour until it is raised. `pnpm media:film:pack [shot ...]` then cuts each master to its script with 0.8 s still on either side, encodes it unscaled as H.264 (CRF 12, then 14 or 16 until the file is under 50 MB) into `footage/mac/` and records it in `footage/manifest.json` (`FOOTAGE` names another folder, `FILM_SOURCE` what was recorded; by default the demo build at `DEVOT_CHECKOUT`'s commit).

`DEVOT_CHECKOUT=<checkout> pnpm media:dry [shot ...]` plays the same scenes against Devot's UI-test build without recording anything, each in real time with a screenshot at its poster time and at its end in `.cache/media/dry/`: a few minutes that show whether every scene's selectors, steps and check still hold for that checkout, on any machine (WebKit on a Mac, Chromium elsewhere; `MEDIA_DRY_BROWSER` and `MEDIA_DRY_EXECUTABLE` name another). It says nothing of Glass, the real pointer or the bridge's own locators.

The film's iPhone shots come from Devot's iPhone app in the iOS Simulator: `pnpm media:phone build` builds the simulator app (`pnpm tauri ios build --debug --target aarch64-sim` in `DEVOT_CHECKOUT`) and Devot's UI test runner with `scripts/media/phone/FilmShots.swift` copied in for the build; `pnpm media:phone shot [id ...]` then, for each shot of `scripts/media/phone/shots.ts` and scheme, installs the app on a booted simulator, puts the demo library and Tide in its data folder, sets a clean status bar, records the screen with `simctl io recordVideo` while the shot's test runs, cuts the recording to the test's start and end and writes `footage/iphone/<id>-<scheme>.mp4` (60 fps, unscaled), its still under `footage/iphone/stills/` and its record, with the beats and where each touches the screen, in `footage/manifest.json`. `pnpm media:phone relay` runs Devot's relay on this Mac (`http://localhost:8787`), through which the demo build and the simulator can sync without an account; once both are paired and show the same note, `pnpm media:phone sync x1-mac-to-iphone <take>` or `sync x2-iphone-to-mac <take>` records both while one device changes the note and the other follows. Xcode 27 has no Simulator app whose window could stand beside the Mac's, so a take is two files cut to the same stretch of time, `footage/sync/<id>-take<n>-mac.mp4` (the demo build's window, 30 fps) and `-iphone.mp4` (the simulator's screen, 60 fps), each naming the other as its `pair` in the manifest. The simulator's recording holds a frame only when the screen changes and times some frames by decode order, so the shots are cut by each frame's own presentation time and recorded as HEVC. With several screens, `MEDIA_SCREEN` counts the one `media:device` and `sync` record on (0, the one with the menu bar); both select the ABC keyboard layout before they type, since an input method would rewrite the text.

An app that is not bundled keeps its web storage in `~/Library/WebKit/devot`, shared with `pnpm dev`; the run keeps that folder aside and puts it back when it ends. On a failure it saves a screenshot to `.cache/media/device/<slot>-<scheme>-error.png`; logs go to `.cache/media/logs/device.log`.

`pnpm media:encode [slot ...]` repeats step 4 from the frames already recorded. It needs ffmpeg with libx264 and libsvtav1 (`FFMPEG` names another binary). Other settings: `MEDIA_SCHEMES` (`light`, `dark` or both, the default), `MEDIA_SAMPLE` (write every n-th frame to a folder of its own and encode nothing, to look at a scene while working on it), `MEDIA_CACHE` (the cache folder), `MEDIA_FPS` (30) and `MEDIA_TZ` (the page's time zone; by default one where it is late morning, so the times in the notes look like a working day). Logs go to `.cache/media/logs/media.log`. After the app's UI changes, move the pin (`pnpm tokens:update`), record again and look at the clips before committing them.

## Security headers

`public/_headers` sets the Content-Security-Policy and the other response headers. The policy allows no inline script or style, so `astro.config.ts` turns off Astro's inlining. `pnpm test:dist` fails if the build emits inline code, and the Playwright tests serve every page under the same policy.

The policy allows media from this site only (`media-src 'self'`), for the clips. It already allows Cloudflare Web Analytics (`static.cloudflareinsights.com` for the beacon, `cloudflareinsights.com` and `/cdn-cgi/rum` for reports). Turning analytics on needs no code change.

## Deploying on Cloudflare Pages

Connect the GitHub repository; every pull request gets a preview deployment, and a merge to `main` deploys production.

| Setting                | Value        |
| ---------------------- | ------------ |
| Framework preset       | Astro        |
| Build command          | `pnpm build` |
| Build output directory | `dist`       |
| Root directory         | (empty)      |
| Production branch      | `main`       |
| Build image            | v3           |

Environment variables, in both Production and Preview:

| Variable                   | Value     | Why                                                                                                            |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| `PNPM_VERSION`             | `12.10.1` | Required: the default pnpm 10.11.1 cannot switch to pnpm 12 and fails with "Failed to switch pnpm to v12.10.1" |
| `ASTRO_TELEMETRY_DISABLED` | `1`       | Optional                                                                                                       |

If the first build log does not show pnpm 12.10.1 being installed (or shows a corepack `Cannot find module ... pnpm.cjs` error), set `SKIP_DEPENDENCY_INSTALL=1` in both environments and change the build command to `npx -y pnpm@12.10.1 install --frozen-lockfile && npx -y pnpm@12.10.1 build`.

The build image reads the Node version from `.node-version`; no `NODE_VERSION` variable is needed.

The build writes each page as `<name>.html` (`build.format: 'file'`), which Pages serves at `/<name>`, such as `/terms`, without a redirect; `Base.astro` names that path as the canonical URL. It also writes a top-level `404.html`, so Pages answers unknown paths with status 404 instead of serving the home page as a single-page app.

After the first preview deployment, check the headers with `curl -I`: the page should carry the Content-Security-Policy, files under `/_astro/` should have `Cache-Control: public, max-age=31536000, immutable`, and files under `/fonts/` and `/media/` should have `Cache-Control: public, max-age=604800`.

Fonts and clips keep fixed names, so they are cached for a week rather than pinned. A re-cut font or a re-recorded clip under the same name may show stale to a returning visitor for up to a week; give it a new name for an instant change.

Zone settings that matter to this site:

- **Web Analytics:** enable it on the Pages project (Metrics); Cloudflare injects the beacon, and the policy allows it.
- **HSTS:** set by `public/_headers`. Leave the zone's own HSTS setting off so the header has one source.
- **Always Use HTTPS:** on.
- **Bot Fight Mode, JavaScript Detections, Rocket Loader and Zaraz:** off. They inject inline scripts, which the policy blocks.
- **www:** redirect `www.devot.online` to `https://devot.online` with a redirect rule and a proxied `www` DNS record; `_redirects` cannot redirect a host.
- **Short paths:** `public/_redirects` sends `/download` to the latest release and `/pricing` to the pricing section; `pnpm test:dist` checks them against `src/site.ts` and `src/lib/links.ts`.
