# Momo Table · landing page

Static landing page for a Nepali momo cooking class for teams and groups in Madrid.
No build step, no dependencies, no framework.

## Run it

```bash
cd momo-table
npm start           # python3 -m http.server 4173
```

Then open **http://127.0.0.1:4173**

Or just double-click `index.html`. Everything except the two web fonts is local.

```
index.html    markup + inline SVG (momo mark, steam, mountain line)
styles.css    design system, layout, motion
script.js     scroll reveals, floating nav, overlay menu, form validation
```

## Costs and the pilot

Every number behind the price, the venue routes and the staff rates is in
[COSTS.md](COSTS.md). Read it before quoting anyone.

## What is real

Taken from the family's lodge site, seeyoulodgeshikha.com:

- Shikha village, Myagdi district, 1,935 m, on the Annapurna Circuit
- The Pun family (named on the page as "his family, the Puns"). Confirm the family is
  happy to be named publicly before this goes live. Do not use the word "dynasty" in
  copy: it reads as a claim of nobility.
- `See You Lodge & Restaurant`, family run, restaurant + rooms, homemade bakery
- Dhaulagiri and Nilgiri views from the rooftop

## What is a guess and needs confirming before this goes public

| Element | Current value | Action |
|---|---|---|
| Price | from €55 pp, minimum 8 | Set 5 Dec 2026. The margin maths behind it is in COSTS.md |
| Group size | 8 to 20 | Confirm the max the kitchen can hold |
| Duration | 2.5 hours | Confirm against a real run-through |
| Location | "our kitchen in Madrid" | Add the barrio or address |
| Email | hola@momotable.es | Real inbox |
| Phone | +34 600 000 000 | Real number |
| Instagram | instagram.com | Real handle |
| Menu items | momo, jhol momo, achar, dal bhat, chai | Confirm what is actually cooked |
| Founder names | "our Nepali co-founder" | Add names once the three of you agree on them |
| Languages | English, Spanish, Nepali, Urdu | Confirm who teaches what, and that all four are real |
| Coeliac / vegan offer | "tell us and we'll confirm what we can keep apart" | Replace with the kitchen's real procedure |
| Cancellation | full refund 7+ days out, else move the date | Confirm the founders agree |
| Children | from 8 years, one adult per four | Confirm the venue allows it |

There are no invented testimonials, ratings, client names or class counts on the
page, and the co-founder's quote needs to become his own words with his name on it
before launch. Add social proof only when you have it.

The page order is story → who it is for → the class → the menu → price → questions →
booking. Everything resolves to one action, labelled "Request a date" everywhere.

## Photos

Three real photographs are in the hero, and they are the only images on the page.

| File | Slot | Crop | Caption |
|---|---|---|---|
| `assets/hero-room.jpg` | largest plate, left | 5:4, cropped from the right to remove a sliced face | `01 The room, before` |
| `assets/hero-hands.jpg` | top-right plate | 1:1 | `02 Boards out` |
| `assets/hero-steamers.jpg` | bottom-right plate | 5:4 | `03 Steamers up` |

Aspect ratios are baked into the files, and each `<img>` carries its real
`width`/`height` so nothing shifts while loading. `hero-room.jpg` is also the
`og:image`.

Unedited originals are in `assets/source/`. The three source frames came out at
different exposures, so the colour match was baked with ffmpeg (colour balance and
exposure) and finished with a per-plate CSS filter:

```css
.art-photo{filter:saturate(.90) contrast(.99)}                              /* room */
.plate--b .art-photo{filter:brightness(1.13) saturate(.74) contrast(.98)}  /* hands */
.plate--c .art-photo{filter:brightness(.95) saturate(.90) contrast(.99)}   /* steamers */
```

Verified: mean luma 144 / 142 / 142, red-minus-blue 23 / 22 / 25. If a replacement
photo is darker or cooler than the rest, tune only that photo's own filter.

**Two panels in the bento menu still use CSS art direction** (`.bento__art` inside
`.bento__core`, above `.bento__inner`) because there is no photo of jhol momo or
achar yet. To drop one in, replace the empty art div with:

```html
<div class="art art--steam bento__art">
  <img class="art-photo" src="assets/jhol.jpg" alt="Momos in sesame broth" width="1400" height="440" />
</div>
```

The two photos still worth taking: a full steamer of pleated momos, and the stone bowl
of achar being ground. Both are close texture shots, so a phone is enough.

## The booking form

No backend. On submit it validates, stores the payload in `localStorage`
(`momotable:last-request`) and opens the visitor's mail client with the details
pre-filled to `hola@momotable.es`.

To point it at a real endpoint instead, replace the `window.location.href = 'mailto:…'`
block in `script.js` with a `fetch('/api/booking', { method: 'POST', body: new FormData(form) })`.

## Design notes

- Vibe: Editorial Luxury. Warm paper (`#F4EEE2`), espresso ink (`#231A13`), a chilli
  accent taken from momo achar, film grain at 3.5% on a fixed overlay.
- Type: Fraunces (variable serif, display) + Instrument Sans (UI and body).
- Layout: editorial split hero with a Z-axis cascade of framed plates, asymmetrical
  bento for the menu, hairline-ruled timeline for the class structure.
- Every card is a double-bezel: an outer trough with a hairline and an inner core with
  an inset highlight.
- Motion: one cubic-bezier (`0.32, 0.72, 0, 1`), scroll reveals through
  IntersectionObserver with a scroll sweep fallback, transform and opacity only.
- Nav is a floating glass pill; on mobile the hamburger morphs into an X and the links
  stagger in behind a full-screen blurred overlay.
- Respects `prefers-reduced-motion`.
