# Webflow replica tooling (Bergen)

This site is an exact replica of the client's live Webflow build. These scripts
port one live page at a time.

1. Download the live page and its per-page CSS (the `*.opt.min.css` link in its `<head>`).
2. `node scripts/webflow-replica/clean.mjs page.html page.clean.html` — drops
   hidden (`w-condition-invisible`) elements, scripts and Webflow-only attributes
   so the markup is readable (prettify it with `npx prettier --parser html`).
3. Prettify the CSS (`npx prettier --parser css`), then
   `node scripts/webflow-replica/convert-css.mjs page.pretty.css page.site.css extra-tokens.txt`
   — converts colors to tokens (Tier 1 = the Webflow Base collection, other literals
   → `--wf-<hex>`; add any new ones listed in extra-tokens.txt to tokens.css),
   durations to `--motion-*`, `#w-node-*` ids to `.w-node-*` classes, and
   CDN image URLs to `/images/site/<file>` (download those files).
4. `node scripts/webflow-replica/merge-css.mjs src/styles/site-webflow.css page.site.css out.css`
   — merges the new page's rules into the existing ones in Webflow's own rule
   order (both are subsequences of the same full stylesheet). Replace
   site-webflow.css with out.css, keeping its first-line comment updated.

`public/css/webflow.css` is Webflow's framework CSS (shared by every page), served unchanged.

## Matching animations (Webflow IX2)

The exact live timings are in the site's own interaction config, not in the CSS:

1. Download the live site script (`js/<site>.*.js` in the page `<head>`) and its
   `achunk` files (their names are in the main script's `r.u=` map); the chunk
   containing `ix2").init(` holds the config. Extract the object passed to
   `init(` into `ix2.json` (events, actionLists).
2. Save the live pages' HTML, then
   `node scripts/webflow-replica/ixmap.cjs <dir with ixjs/ix2.json and pages/> [eventTypeRegex]`
   lists every event with its element, preset, delay, scroll offset and breakpoints.
3. Presets (in Webflow's runtime): slideInBottom/Left/Right = 100px + fade, shrinkIn =
   scale 1.25, all 1000ms "outQuart"; fadeOut = 1000ms "inQuart". An empty easing is
   linear. Apply them with `data-ix`, `data-ix-delay`, `data-ix-offset`, `data-ix-media`
   (see src/components/WebflowInteractions.astro).
