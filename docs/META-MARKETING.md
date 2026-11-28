# Marketing on Meta (Facebook & Instagram)

Everything lives in **Admin → Marketing (Meta)**.

## What you get

| Asset | Where | Use it for |
|---|---|---|
| **Services catalog CSV** (KES or USD) | Admin → Marketing → 1 | Commerce Manager → Catalog → Data sources → Data feed. Catalog ads, retargeting Demo Lab visitors, the shop tab on your Page/Instagram |
| **Ad copy sheet CSV** (Kenya / International) | Admin → Marketing → 2 | One ad per service: Body (primary text), Title (headline), Link Description, landing page, UTM tags, call to action, matching video + image file names |
| **9:16 videos** `public/media/ads/<demo>[-intl]-9x16.mp4` | Admin → Marketing → 3 | Reels & Stories. Hook card → real demo recorded on a phone → "Build something similar" end card |
| **4:5 videos** `…-4x5.mp4` | same | Facebook & Instagram feeds. Hook headline + demo + copy + call to action |
| **1:1 images** `public/media/ads/<service>-1x1.jpg` | same | Catalog `image_link`, image ads, carousels |

Kenya versions show KES and M-Pesa; `-intl` versions show USD and card checkout. All videos are silent (people mostly watch muted) and 17–23 seconds long.

## From the terminal

```bash
npm run meta:export                                   # → exports/meta/ad-copy-*.csv and catalog-*.csv
npm run meta:export -- --out ~/Desktop/meta           # choose where the files go
npm run meta:export -- --only ads                     # only the ad copy sheets
npm run meta:export -- --site https://qodatechnologies.com     # base URL for links, images and videos (default)
```

The first run creates `marketing/prices.json`. Fill in starting-from prices (`null` = leave that service out), then run it again to get `catalog-kes.csv` and `catalog-usd.csv`. No server or login is needed.

Optional: upload a feed file straight to an existing catalog data feed with Meta's Graph API (needs a system-user access token with `catalog_management` and your feed ID from Commerce Manager):

```bash
curl -X POST "https://graph.facebook.com/v21.0/<PRODUCT_FEED_ID>/uploads" \
  -F "file=@exports/meta/catalog-kes.csv;type=text/csv" \
  -F "access_token=$META_CATALOG_TOKEN"
```

## About the catalog
- Meta requires these fields for every catalog item: id, title, description, availability, condition, price, link, image_link and brand — **price is mandatory**. Enter a *starting-from* price only for the services you want listed; blank ones are left out. Never list a price you won't honour.
- One feed per currency: KES for Kenya, USD for international. `custom_label_0` is `Kenya` / `International` so you can build product sets per market.
- Each item carries its demo video in `video[0].url` (a direct MP4 link) for Advantage+ catalog ads.
- Images, videos and links must be reachable on your **live HTTPS site** — export from production (or set `SITE_URL=https://qodatechnologies.com`) so the URLs point to qodatechnologies.com.
- Catalogs are designed for products. They work for listing services, but for a services business **lead-generation video ads usually perform better**; use the catalog mainly for retargeting and your shop tab.

## About the ad copy sheet
Meta's bulk-import spreadsheet uses its own column names: **Body** = primary text, **Title** = headline, **Link Description** = the line under the headline. In Ads Manager choose **Export → Import ads in bulk → download template**, then paste these columns into it (keep Meta's template, because the required columns depend on your campaign objective). Or simply create ads by hand using the sheet as your checklist.

## Suggested launch plan
1. Install the Meta Pixel + Conversions API first (`docs/TRACKING.md`) and check events in Test Events.
2. **Campaign "Kenya | Leads"**: Kenya ad copy, Kenya videos, location Kenya, landing pages `/lp/...` (in the sheet).
3. **Campaign "International | Leads"**: international copy, `-intl` videos, US/UK/Canada.
4. Start with 3–4 services (for example e-commerce, M-Pesa integration, business systems, websites), using a 9:16 + 4:5 video per ad.
5. After about a week, check **Admin → Attribution** (first/last touch). Move budget to the ads that produce *qualified* leads, not just clicks.
6. Retarget people who watched your videos or opened the Demo Lab with the catalog or the showreel.

## Rules to stay within
No fabricated results, testimonials or prices in ads. All demo companies are fictional and clearly marked "DEMO". The videos show working software, so describe them as "live demo", not as a client project.
