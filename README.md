# xh-xihe.github.io

Academic homepage of **Xi He** — Research Associate, Department of Physics,
The University of Texas at Dallas.

A hand-written static site. No build step or framework. Fonts and maps are served locally. See Reader atlas for analytics.
Serve the directory over HTTP for the interactive globe.

```
index.html      all content + the paper-teaser SVG sprite
styles.css      design tokens and every rule
script.js       theme, language, publication filter/search, BibTeX export
campus-thumb.jpg   wider campus portrait for the sidebar
campus-wide.jpg    full view of the retouched night photograph
beach-portrait.jpg   photo shown on hover, keyboard focus or the first tap
previews.js     lazy paper animations with a static figure toggle
cv.pdf          the published CV
                (cv.tex is the source and is deliberately NOT published —
                 its LaTeX comments would be world-readable; keep it local
                 and regenerate with:  pdflatex cv.tex   (run twice))
assets/
  profile.jpg   800×800 portrait
  favicon.svg
  og.jpg        social-share card (1200×630)
  fonts.css     @font-face rules
  fonts/        self-hosted Inter + Source Serif 4 (works behind the GFW)
  papers/       the real figure from each paper, plus drawn fallbacks
  logos/        institution marks on the Experience rows
```

---

## Adding a publication

Copy any `<li class="pub">` block in `index.html` and edit it. The anatomy:

```html
<li class="pub" data-type="preprint" data-year="2026" data-topic="learning">
  <!--          ^ preprint | journal | conference | patent — drives the filter chips
                                    ^ used only by the BibTeX export; the visible
                                      year is typed into .pub-venue below, so keep
                                      the two in agreement -->
  <a class="pub-fig" href="LINK" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
    <svg viewBox="0 0 220 150"><use href="#t-fusion"/></svg>
  </a>
  <div class="pub-body">
    <h3 class="pub-title"><a href="LINK" ...>Title</a></h3>
    <p class="pub-authors"><span class="me">Xi He</span>, Co Author</p>
    <!--                          ^ .me renders your name bold -->
    <p class="pub-venue"><em>Venue</em> <strong>12</strong>, 3456 · 2026</p>
    <p class="pub-tldr">One sentence on what the paper actually does.</p>
    <p class="pub-links"><a href="..." target="_blank" rel="noopener">arXiv</a></p>
  </div>
</li>
```

The **BibTeX** button is added by `script.js` from this markup — you do not
write it. Keep the class names and it will keep working.

### Paper previews

The `data-preview` key on each figure selects a scene in `previews.js`.
The static thumbnail stays in the markup for reduced motion, disabled
scripts, and the **Static figures** button. New papers can omit the key.

- [Upshot](https://xh-xihe.github.io/upshot/#sf3) plays the Game panel of the
  [original Street Fighter III demo](https://xh-xihe.github.io/upshot/Upshot_files/videos/sf3_strike_R016.mp4)
  via CSS clipping at the project's playback speed. Game footage © Capcom.
- [MSIU-Bench scene by RDNE Stock project](https://www.pexels.com/video/business-people-having-a-break-7491473/)
  and [Talking to Me scene by ANTONI SHKRABA production](https://www.pexels.com/video/a-man-and-a-woman-talking-to-the-camera-8135647/)
  are silent, cropped examples under the [Pexels license](https://www.pexels.com/license/).
  Neither is an experimental sample or an endorsement.
- [SSLP Classification](https://github.com/xh-xihe/sslp-classification/blob/main/docs/assets/banner.gif)
  supplies the project banner saved as `gates.gif`. The thumbnail frames its right side.
- The figure tours follow the published figures in `assets/papers/` and
  [Fig. 1 of the co-design paper](https://arxiv.org/html/2510.20728v1#S1.F1)
  in `codesign.png`. Paths, highlights and step labels are explanatory overlays.
- The remote sensing illustration uses [NASA astronaut photo ISS062-E-121160](https://science.nasa.gov/earth/earth-observatory/meandering-mississippi-river-147001/)
  from Expedition 62, ISS Crew Earth Observations Facility and Earth Science and
  Remote Sensing Unit, Johnson Space Center. The colour mask is a simple illustrative
  threshold overlay. Other conceptual animations also use synthetic examples.

### Paper figures

Use a local image from `assets/papers/` or reference a schematic in the SVG
sprite. Keep the original width and height on each image to reserve space
while it loads.

```html
<img src="assets/papers/t-fusion.webp" alt="" loading="lazy" decoding="async"
     width="520" height="161">
<svg viewBox="0 0 220 150"><use href="#t-genn"/></svg>
```

## Design notes

- Edit the English and Chinese text together in `index.html`. Each research
  interest links to the full bibliography filtered by topic.
- Set `data-topic` on each publication to match a value in `#pub-topic`.
  Use `learning`, `codes`, `measurement`, `vision` or `other`.
- The publication list previews the first six entries in document order.
  Search and category filters always cover the entire list. The full list
  is also available with JavaScript disabled.
- Theme colours are defined at the top of `styles.css`. Check both languages
  in light and dark mode, including the collapsed navigation on small screens.

## Citation counts

Each publication with a DOI shows its citation count on the venue line. These counts
are stored in `index.html` so they remain visible when JavaScript is disabled.

```bash
python tools/update-citations.py            # rewrite the counts from OpenAlex
python tools/update-citations.py --dry-run  # look first
```

Safe to run repeatedly; it replaces its own output rather than stacking. A paper
with no recorded citations shows no line at all — one uniform rule, applied to
every entry, which is also how Google Scholar behaves.

`.github/workflows/refresh-citations.yml` runs it weekly. It deploys through
`actions/deploy-pages` rather than a plain `git push`, because **a commit pushed
with the default `GITHUB_TOKEN` does not trigger a Pages build** — the number
would update in the repo and never reach the live site.

A degraded-but-successful OpenAlex reply (a 200 whose `results` array is empty,
after a filter-syntax change or a re-index) would otherwise strip every count and
publish the wiped page unattended, so the script refuses to write when the number
of counts drops by more than a third and exits non-zero instead.

## Deployment

Publishing and scheduled updates use separate workflows.

| | trigger | what it does |
|---|---|---|
| `deploy.yml` | push to `main` | builds and publishes. Read-only token, no external calls — a push must not be able to fail on a third party being reachable. |
| `refresh-citations.yml` | Monday 04:17 UTC, or manually | refreshes the counts from OpenAlex, commits, then publishes. |
| `reader-atlas.yml` | Daily 09:43 UTC, configuration changes, or manually | Refresh location coverage and publish only if it changed. |

## Reader atlas

The public globe uses [Natural Earth land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) sampled as little-endian int16 longitude/latitude pairs in hundredths of a degree, and representative coordinates adapted from [Google Public Data](https://developers.google.com/public-data/docs/canonical/countries_csv) (CC BY 4.0) with rounded and supplemental points. Each point represents a region. Arcs are illustrative.

The published snapshot contains only the public site slug and alphabetically sorted region codes. A region needs at least three homepage visits in a rolling 30-day window. Clicks do not count toward coverage. Empty maps show the campus only. A failed refresh leaves the previous snapshot intact.

Keep the GoatCounter dashboard login-only and its public visitor counter disabled. Use a stats-only token in GitHub Actions secret `GOATCOUNTER_READ_TOKEN`. Run **Actions → Reader atlas** after adding or rotating it. The first successful query enables the configured site slug (default `xh-xihe`, override with the repository variable `GOATCOUNTER_SITE`). No credential belongs in the repository. To disable collection, disable the scheduled atlas workflow before setting `site` to null and `regions` to an empty array in `assets/atlas/regions.json`.

The production homepage submits a [counter request](https://www.goatcounter.com/help/pixel) for the homepage and named link clicks only. The counter omits analytics cookies, the page query string, fragment identifiers, search terms and full referrer paths. The provider receives network metadata, the referring origin when available and the event name. Global Privacy Control and Do Not Track disable these requests. Event counts represent clicks, not downloads or citations.

## Pages configuration

**Prerequisite that is not visible from the workflow files:** the repository must
have *Settings → Pages → Source* set to **GitHub Actions**. A `username.github.io`
repo defaults to *Deploy from a branch*, and `actions/configure-pages@v5` cannot
switch it — its `enablement` input requires a token other than `GITHUB_TOKEN`.
With the wrong source, the very first run fails at `configure-pages` with an
error that does not name the cause.

Pages also requires the repository to be **public** on a free plan; private
repositories need GitHub Pro or above.

## Keyboard

`/` focuses the publication search. That is the only global binding — no
single-letter hotkeys that fire while you are reading.

## Local preview

```bash
python -m http.server 8765
# then open http://127.0.0.1:8765
```

Needed because the fonts are loaded over HTTP; `file://` will not serve them.

## Regenerating the fonts

`assets/fonts/` holds variable-font subsets pulled once from Google Fonts and
committed, so the fonts require no remote service and render
identically in mainland China. To refresh them, re-download the CSS that
`fonts.css` was generated from and re-run the extraction — or just leave them;
they do not go stale.
