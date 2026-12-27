# Bytown Maintenance website

Plain HTML, CSS and a little JavaScript. No frameworks, no build step.

## Run it in VS Code

1. **File > Open Folder** and choose this folder.
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click `index.html` > **Open with Live Server**. The page reloads every time you save.

Use Live Server rather than double-clicking the file: the "language follows you between pages" feature and the
contact form only behave like the real site when the page is served over `http`.

## What's where

```
index.html            home page: all the text and structure
thanks.html           shown after the contact form is sent
privacy.html          Privacy Policy   (English and French in one file)
terms.html            Terms of Use     (English and French in one file)
cookies.html          Cookie Policy    (English and French in one file)
css/styles.css        colours, font sizes, spacing (settings at the top)
js/common.js          every page: mobile menu, EN/FR switch
js/home.js            home page only: before/after carousel, slider, Show More, contact form
js/translations.js    French text for the pages above (not the policy pages)
fonts/                Open Sans, hosted here (nothing is loaded from Google)
images/               photos, logo, icons
```

## Before you launch (search the project for `YOUR_` to find the first two)

- [ ] **Formspree ID** in `index.html`: change `https://formspree.io/f/YOUR_ID` to your real form address.
- [ ] **Web address** in `index.html`: change `YOUR_DOMAIN` (used for the picture that shows when the site is shared).
- [ ] **Job 2 and 3 captions** (`index.html` and `translations.js`, keys `ba.2.*`, `ba.3.*`) are drafts written from the photos. Confirm with Thomas.
- [ ] **French text**: have a French speaker read `js/translations.js` and the French blocks in the three policy pages.
- [ ] **Policy pages**: generic plain-language drafts, not legal advice. Thomas should read them and update the "Last updated" date when anything changes.
- [ ] **If analytics or ads are added later**: update the Privacy Policy and Cookie Policy (both say the site uses neither).

## Common edits

**Change text:** edit it in the HTML file (that's the English). Then update the matching French line in `js/translations.js`
(each element has a `data-i18n="some.key"`, and the French line starts with `"some.key":`).

**Change colours or font sizes:** edit the two `:root` blocks at the top of `css/styles.css`.
The first block is mobile, the second (inside `@media (min-width: 900px)`) is desktop. Sizes are in rem, so `1.5rem` = 24px.

**Before/after photo shape:** `--photo-ratio` (desktop, currently `1180 / 830`, so the photos show uncropped) and `--photo-ratio-mobile` (mobile, `390 / 401`, slightly taller)
at the top of `css/styles.css`. Change them only if you export the photos at a different size.

**Hero photo tint (desktop):** `--hero-shade` and `--hero-fade` at the top of `css/styles.css`.

**Policy pages:** each has two blocks, `data-lang-block="en"` and `data-lang-block="fr"`. Edit the text inside each.

**Phone number and email** appear in several files. In VS Code press **Ctrl+Shift+H** (Cmd+Shift+H on Mac) to find and replace across
the whole project: search for `581-6640` and `bytownmaintenance@gmail.com`.

**Header and footer** are copied into all 5 HTML pages and the footer is identical everywhere. If you change the menu or footer, change it in each page.
(On the other pages the "Contact Form" link points to `index.html#contact`, using the French key `footer.touch.text.sub`.)

**Add a 4th before/after job:** copy one whole `<article class="slide"> ... </article>` block in `index.html`, paste it after the last one,
change the image names and the text, and add the matching `ba.4.*` lines to `translations.js`. The carousel adapts on its own.

**New text on a page:** give the element a `data-i18n="some.key"` and add `"some.key": "French text"` to `translations.js`.

## Images

Replace images in `images/` with your own, **keeping the same file names**. Photos are cropped to fit (`object-fit: cover`), so keep the
subject near the centre. Keep each file under about 300 KB (export JPEGs at about 75% quality).

| File | Shown at (desktop / mobile) | Current size |
|---|---|---|
| `logo.png` | header 61 / 75px, About 430 / 232px | 860 x 860 |
| `hero.jpg` | desktop hero background only (mobile uses a blue gradient) | 1200 x 675 |
| `ba-1-before.jpg`, `ba-1-after.jpg` (and 2, 3) | up to 810 x 570 (full 1180:830 shape) / 390 x 401 (cropped a little at the sides) | 1180 x 830 |
| `service-drywall.jpg` | 493 x 270 / 326 x 298 | 1000 x 558 |
| `service-appliance.jpg`, `service-concrete.jpg` | 235 x 265 / 326 x 298 | 1000 x 749, 700 x 467 |
| `service-carpentry.jpg` | 493 x 270 / 326 x 298 | 702 x 395 |
| `footer.jpg` | 425 x 288 / 390 x 307 | 1000 x 689 |
| `favicon.png`, `apple-touch-icon.png` | browser tab / phone home screen | 64 x 64, 180 x 180 |
| `og-image.jpg` | picture shown when the site is shared | 1200 x 630 |

The before and after photos of one job must be the **same size and framing** so the slider lines up.

## How it behaves

- **Breakpoint:** the desktop layout starts at 900px wide. Below that you get the mobile layout.
- **Language (EN / FR):** the site always starts in English, including after a reload. The selected language is bold and underlined.
  If a visitor switches to French and then clicks to another page of the site (policies, thank-you page, back home), French comes with them.
- **Contact form:** sent through Formspree without leaving the page, then opens `thanks.html`. If sending fails, a message appears under the form.
  Name and Email are required, Message is optional. A hidden spam-trap field catches bots.
- **Before/after slider:** drag with a mouse or finger, or use the left/right arrow keys. It starts at 50%.
- **Carousel:** Back/Next on desktop, arrows with "1 / 3" on mobile. It loops. All cards are the same height.
  Changing slides cross-fades: the old cards dissolve into the new ones (`FADE_TIME` in `js/home.js` sets the speed).
- **Slider glide:** the divider eases toward the finger or mouse instead of jumping. For a stiffer feel, raise the `0.3` in `draw()` in `js/home.js` (up to 1 = no glide).
- **Show More / Show Less (mobile only):** the list slides open to reveal Appliance Installation, Carpentry and "& More", and the button becomes "Show Less" (French: `services.showless`).
  Speed is `DURATION` in `js/home.js`. On desktop all services are always shown.
- **Logo:** always opens `index.html` (the home page, at the top).
- **Reduced motion:** visitors who ask their device for less motion get instant changes instead of fades and glides.
- **Mobile menu:** Escape closes it, and the keyboard cannot reach the page behind it while it is open.
- **Header:** it scrolls away with the page (it is not fixed).
- **Thank-you page** is hidden from search engines (`noindex`) so visits to it only come from real form submissions.
