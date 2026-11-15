# qlsos.github.io

Static site for QlsOS. No build step, no dependencies, works offline.

```
index.html            landing page: hero, principles, architecture, status, get started, docs
status/index.html     roadmap, numbers, tested hardware (data from data/)
download/index.html   build from source, prebuilt images
docs/                 generated docs (EN) + docs/ru (RU), built by tools/build_docs.py
lasurpixel/index.html living showcase of tokens and components, with a live FPS / quality-tier panel (?q=low|medium|high|auto on any page)
404.html              not-found page
.nojekyll             tells GitHub Pages not to run Jekyll
assets/css/site.css   all site + LasurPixel styles in ONE file (merged from the old style/v2/v3 layers)
assets/lasurpixel/    lasurpixel.js (theme + quality tier), showcase.* (showcase page only)
assets/js/            main.js (menu, roadmap/metrics rendering), i18n.js (EN/RU)
assets/img/           logo-mark.svg, wordmark.svg, favicon.svg, og.png
assets/fonts/         Inter + JetBrains Mono
data/                 roadmap, metrics, hardware (edited by tools/ or local/editor.html)
local/editor.html     private number editor (git-ignored)
tools/                gen_roadmap.py, gen_metrics.py, build_docs.py, gen_seo.py
```

Deploy: repository named exactly `qlsos.github.io` under the account/org `qlsos`, push to `main`, Settings → Pages → Deploy from branch → `main` / root.
Local preview: `python3 -m http.server` and open http://localhost:8000
