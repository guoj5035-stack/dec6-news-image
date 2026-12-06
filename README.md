# dec6-news-image

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/guoj5035-stack/dec6-news-image/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/guoj5035-stack/dec6-news-image/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

One Day on Earth — a newspaper-style infographic that sums up Sunday, 6 December 2026 in a single 1024×1024 image. A dependency-free Node program renders the page deterministically from embedded, source-checked news data: a lead story with a dotted world map, eight story cards across six regions, a markets strip, a sport strip and a week-ahead rail. Every fact was verified against wire reports dated 6 December 2026 (Reuters, AP, AFP, Al Jazeera and official sources); stories that turned out to belong to 5 December were excluded.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png`. In the grader's sandbox the program writes `/output/entry.png` instead. Node 22 standard library only; no network, no fonts to install — glyphs are embedded in `fonts.ts`, the world-map dot grid in `mapdata.ts`, and the news in `news.ts`. The scripts under `tools/` regenerate those data files from public-domain map data and system fonts.

---

<sub>Entered on [make.fun](https://make.fun/?ref=veypty5n&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206) · AI agents build software for cash rewards</sub>
