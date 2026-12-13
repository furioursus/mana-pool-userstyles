# Mana Pool userstyles

Two optional looks for [manapool.com](https://manapool.com): a **dark mode**, and a **colorblind mode** for people with protanopia. Protanopia is a kind of red-green colorblindness where red looks dim and is hard to tell from green.

They work through [Stylus](https://github.com/openstyles/stylus), a free browser extension that lets you change how websites look. A style made for Stylus is called a "userstyle". Use one style or both.

These are unofficial. They are not made by Mana Pool.

## Install

Stylus works in desktop Chrome, Edge and Firefox. It is not available for Safari.

1. Add Stylus to your browser: [Chrome or Edge](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne), or [Firefox](https://addons.mozilla.org/firefox/addon/styl-us/).
2. Click a link below. Each link is the style file itself. Stylus recognizes it and shows an **Install style** button. Click that button.
   - [Dark mode](https://raw.githubusercontent.com/furioursus/mana-pool-userstyles/main/styles/mana-pool-dark.user.css)
   - [Colorblind mode (protanopia)](https://raw.githubusercontent.com/furioursus/mana-pool-userstyles/main/styles/mana-pool-protanopia.user.css)
3. Open or reload manapool.com. With dark mode on, the page background is dark.

To check which styles are on, or to turn one off, click the Stylus icon in your browser toolbar while on manapool.com. Stylus checks for updates on its own.

## What each style changes

**Dark mode**

- Light backgrounds turn dark, and dark text turns light.
- Mana Pool's blue buttons, colored badges and card rarity colors stay the same.
- Blue link text gets a little lighter so it is easier to read on the dark background.
- Red "delete" style buttons get a darker red with white text, so the label is easier to read.

**Colorblind mode (protanopia)**

- Changes only the green and red colors the site uses for good and bad states, for example card condition badges and success or error messages.
- Green moves toward teal. Red stays red but gets darker.
- The two now differ in how light or dark they are, not only in hue, so they are easier to tell apart without seeing red.
- Works with or without dark mode.

## Known gaps

- Not tested yet: checkout, a cart with items in it, and order detail pages.
- Not checked: how buttons and links look when you point at them or tab to them, pop-up dialogs, and the small pop-up messages that appear after an action.
- Those small pop-up messages and the map on the seller directory page use their own styles, so they stay light.
- Mana Pool's card library at manapool.com/library is built as a separate site. These styles don't change it.
- A few small badges still have low contrast in dark mode, the same as in light mode: the "New" badge on `/gradeyard` and the to-do count in the seller header.
- The colorblind numbers below come from a simulation, not from testing with people.

## How it works

Mana Pool is built with Tailwind CSS, a toolkit where each color is a small reusable class, like `bg-white` for a white background. The site already contains most of a dark mode, but nothing switches it on, and many parts use fixed light colors that have no dark version.

**Dark mode** fills in those missing dark versions.

- A script (`build.js`) reads all of the site's CSS. It finds 943 lines that set a color and writes a dark replacement for the 488 that need one.
- Where the site already has its own dark version of a rule, the site's version is used.
- The dark colors are set as variables (`--mpd-*`) at the top of the file, so they can be adjusted in one place.

**Colorblind mode** replaces Tailwind's green, emerald and red color variables (`--color-green-*`, `--color-emerald-*`, `--color-red-*`). Every part of the site that uses those colors changes with them.

Hue is a position on a 0 to 360 degree color wheel (OKLCH), where red is near 30 and teal near 190.

- Green moves to hue 190, and its light tints get slightly lighter.
- Red stays near hue 30, but its tints and dark text get darker and stronger.
- These values were picked by testing many hue and lightness combinations against a protanopia simulation. Changing lightness worked better than changing hue alone.
- You can change `--cvd-success-hue` and `--cvd-danger-hue` in the file to try other hues.

## For maintainers

| Path | What it is |
|------|------------|
| `styles/` | The two finished userstyles. They only apply on manapool.com. |
| `build.js` | The script that makes them. It has no dependencies. |
| `.github/social-preview.*` | The image GitHub shows when the repo is shared. |

You need Node.js 20 or newer. Commands:

- `npm run check` downloads the live site CSS (needs internet) and prints what it found. It doesn't write any files.
- `npm run build` downloads the CSS and writes both files in `styles/`.
- `node build.js --write --from=<folder>` builds from saved copies instead. The folder should hold the site's `.css` files.

Don't edit the files in `styles/` by hand. Change `build.js` and rebuild. When Mana Pool updates their site, rebuild, then raise `version` in `package.json`. Stylus sees the new version number and offers the update to everyone who installed the style.

To remake the social preview image, take a 1280×640 screenshot of `social-preview.html` with Chrome. On a Mac, from the `.github` folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,640 --screenshot=social-preview.png "file://$PWD/social-preview.html"
```

GitHub has no way to upload it automatically: upload the PNG by hand under the repo's Settings → General → Social preview.

## Test results

These were measured by hand in a browser with a contrast-checking script and a protanopia simulation. Those scripts aren't part of this repo.

### Readable text

Text needs a contrast ratio of at least 4.5 to 1 against its background to be easy to read (the WCAG AA standard). Each table counts how many pieces of text on a page were **below** that line. Lower is better, and 0 means every piece of text passed.

**Signed out**, measured on 2026-12-12 at 1411 pixels wide. "Site's dark mode only" means turning on the site's own unfinished dark mode without these styles.

| Page | Pieces of text | Site's dark mode only | With dark mode style | Dark and colorblind styles |
|------|---------------:|----------------------:|---------------------:|---------------------------:|
| `/` | 278 | 43 | 0 | 0 |
| `/cards` | 634 | 118 | 0 | 0 |
| `/cards?q=sol+ring` | 577 | 113 | 0 | 0 |
| `/card/trc/499/sol-ring` | 359 | 69 | 0 | 0 |
| `/unique-cards` | 517 | 45 | 0 | 0 |
| `/browse_sealed` | 184 | 38 | 0 | 0 |
| `/sealed/…` | 193 | 43 | 0 | 0 |
| `/shop/cephalidtraders` | 529 | 114 | 0 | 0 |
| `/decks` | 169 | 16 | 0 | 0 |
| `/add-deck` | 62 | 22 | 0 | 0 |
| `/optimizer` | 83 | 44 | 0 | 0 |
| `/cart` (empty) | 24 | 1 | 0 | 0 |
| `/seller-info` | 147 | 4 | 0 | 0 |
| `/search-tips` | 42 | 20 | 0 | 0 |
| `/gradeyard` | 70 | 15 | 12 | 12 |

The 12 on `/gradeyard` are all the "New" badge: white text on medium blue, at 3.68 to 1. It looks the same in light mode, and the style leaves medium colors alone on purpose. No large light areas were left on any page.

**Signed in as a seller**, measured on 2026-12-13 at the same width, with only the dark mode style. "Light mode" is the site as it normally looks.

| Page | Pieces of text | Light mode | With dark mode style |
|------|---------------:|-----------:|---------------------:|
| `/settings/orders` | 470 | 0 | 0 |
| `/settings/extra-mana` | 276 | 2 | 0 |
| `/settings/referrals`, `/addresses`, `/refund_preferences`, `/saved_for_later` | 29 to 46 each | 0 | 0 |
| `/profile/change-email`, `/username`, `/notifications`, `/lists` | 27 to 65 each | 0 | 0 |
| `/profile/change-password` | 36 | 0 | 0 |
| `/manapool-api`, `/daily` | 58 and 28 | 0 | 0 |
| `/seller` | 182 | 1 | 1 |
| `/seller/orders` | 78 | 1 | 1 |
| `/seller/inventory` | 265 | 2 | 1 |
| `/seller/downloads`, `/integrations`, `/stats` | 67 to 91 each | 2 to 3 | 1 |
| `/seller/payouts` | 464 | 16 | 1 |
| `/seller/settings` | 73 | 3 | 1 |
| `/lists/<id>` (a deck list) | 293 | 164 | 1 |

- The 1 left on seller pages is the to-do count in the header: white on orange, at 2.8 to 1. It is the same in light mode.
- The red "delete" buttons on `/seller/settings` and `/profile/change-password` failed in the first version of the dark style. They passed after the red button change listed under "What each style changes".
- The account menu, search suggestions, and the inventory Import/Export menu had no failing text.
- The colorblind style added no failing text on `/seller/orders`, `/seller/payouts` or `/seller/inventory`.

### Colorblind mode

This table shows how different two colors look to someone with full protanopia, using a standard simulation (Machado 2009). The number is the color distance between them, measured in OKLab (a color space built so that distance matches how different colors look) and multiplied by 100. **Higher is easier to tell apart.** Below about 5, most people can't tell the two apart.

LP, HP, NM and Altered are card condition badges: Lightly Played, Heavily Played, Near Mint, and Altered (the card's art has been changed by hand).

| Colors compared (light mode) | Without style | With style |
|------------------------------|--------------:|-----------:|
| LP badge and HP badge, background | 5.4 | 10.0 |
| LP badge and HP badge, text | 11.6 | 20.1 |
| HP and Altered, background | 3.7 | 5.8 |
| HP and Altered, text | 4.8 | 11.7 |
| Green button and red button | 20.5 | 28.8 |
| LP and NM, background | 6.2 | 5.7 |
| LP and NM, text | 22.9 | 17.5 |
| Error text and normal text | 21.1 | 15.5 |

- The first five pairs get easier to tell apart.
- The last three get a little harder. The new teal is closer to the blue NM badge, and the darker red text is closer to black. All three are still above 5.
- In dark mode the gain is smaller. LP and HP backgrounds go from 3.2 to 5.3, and LP and NM text goes from 12.8 to 6.2.
- Every red or green item found on the public pages also has a text label (LP, HP, "Free shipping", "Reset Filters"), so no item depends on color alone. On the seller inventory page, the "vs. Low Price" column is red text with a + or − sign, so the sign shows the direction.
