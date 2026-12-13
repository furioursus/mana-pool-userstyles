# Mana Pool userstyles

Two [Stylus](https://github.com/openstyles/stylus) userstyles for manapool.com, generated from the site's own CSS: a dark mode that finishes the one Mana Pool already half-ships, and a protanopia palette that re-tunes only the green and red state colors. Brand blue and every mid-tone color are left alone. Each works on its own, and they stack.

## Install

1. Install Stylus for [Chrome](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne) or [Firefox](https://addons.mozilla.org/firefox/addon/styl-us/).
2. Open a file from `styles/` and use Stylus's install prompt, or create a new style in Stylus and paste the file in.
3. Load manapool.com.

| Userstyle | What it does |
|-----------|--------------|
| `styles/mana-pool-dark.user.css` | Dark mode. |
| `styles/mana-pool-protanopia.user.css` | Protanopia-friendly success and danger colors, in light or dark. |

## Files

| Path | Use |
|------|-----|
| `styles/` | The userstyles, scoped to `:root` inside `@-moz-document domain("manapool.com")`. |
| `build.js` | Generator, no dependencies. `npm run check` fetches the live CSS and reports; `npm run build` writes both userstyles. `node build.js --write --from=<dir>` reads saved CSS instead. It also exports its builders for downstream use. |

Everything in `styles/` is generated; change `build.js` and rebuild. Rebuild after Mana Pool ships new utility classes, and bump `version` in `package.json` so the userstyle headers pick it up and Stylus offers the update through `@updateURL`.

## Downstream

`mana-pool-handoff`, a separate local repo, imports `build.js` and writes the same rules scoped to `html.dark` and `html.cvd-protan`, for Mana Pool to fold in. Changes to the color logic land here first; rebuild there afterward.

## What the site already has

- Tailwind v4.3.3 on SvelteKit, with shadcn-style tokens (`--background`, `--card`, `--border`, `--primary`) and a complete `.dark { … }` token block.
- 198 `dark:` variant rules keyed on a `.dark` ancestor. Nothing sets the class, so they never apply.
- Adding `class="dark"` to `<html>` flips the page background and every token-based surface. What stays light is everything written with literal utilities (`bg-white`, `text-gray-900`, `border-gray-200`, tints like `bg-blue-100`) that has no `dark:` partner.

## How the dark sheet works

- The generator reads every color declaration in the site CSS (943) and writes an override for the 488 that need one: light neutral backgrounds become a slate surface ramp, dark neutral text becomes light, light borders become dark, pale tints become deep tints of the same hue, and dark colored text is lifted to a readable lightness.
- Mid-tone colors (buttons, badges like `bg-blue-600`, rarity gradients) are untouched.
- Each override skips an element that already has its own `dark:` class for that property, so Mana Pool's existing dark variants win.
- Surfaces, text and borders run through `--mpd-*` custom properties at the top of the file, so the whole ramp can be tuned in one place.
- Text in the brand color (`text-primary`, `.link-class`) uses `--mpd-link`, a lighter blue, because the brand blue is 3.4:1 on the dark surface. Buttons keep the brand blue.
- Destructive buttons (`bg-destructive`) get a darker red and white text. Mana Pool's own dark token puts black text on red at 4.35:1; the override brings it to about 5.7:1.

## How the protanopia sheet works

- It overrides the `--color-green-*`, `--color-emerald-*` and `--color-red-*` theme variables, so every utility that uses them follows. No selectors.
- Success moves to hue 190 and its tints get slightly lighter; danger stays near red (hue 30) but its tints and dark text get darker and more saturated. A search over hue and lightness, scored on simulated protanopia, picked lightness as the lever: shifting hue alone made the pairs harder to tell apart.
- `--cvd-success-hue` and `--cvd-danger-hue` can be changed live.

## Measurements

Text below 4.5:1 contrast, counted on the live site on 2026-12-12, signed out, 1411 px wide.

| Page | Text nodes | `.dark` class alone | With dark sheet | Dark + protanopia |
|------|-----------:|--------------------:|----------------:|------------------:|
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

The 12 left on `/gradeyard` are the "New" badge, white on `bg-blue-500` at 3.68:1. It is the same in light mode, and a mid-tone the sheet leaves alone. No large light surface remained on any page.

Signed in on a seller account, counted on 2026-12-13 with the dark userstyle alone (no class on `<html>`), same width.

| Page | Text nodes | Light mode | With dark userstyle |
|------|-----------:|-----------:|--------------------:|
| `/settings/orders` | 470 | 0 | 0 |
| `/settings/extra-mana` | 276 | 2 | 0 |
| `/settings/referrals`, `/addresses`, `/refund_preferences`, `/saved_for_later` | 29–46 each | 0 | 0 |
| `/profile/change-email`, `/username`, `/notifications`, `/lists` | 27–65 each | 0 | 0 |
| `/profile/change-password` | 36 | 0 | 1 → 0 |
| `/manapool-api`, `/daily` | 58, 28 | 0 | 0 |
| `/seller` | 182 | 1 | 1 |
| `/seller/orders` | 78 | 1 | 1 |
| `/seller/inventory` | 265 | 2 | 1 |
| `/seller/downloads`, `/integrations`, `/stats` | 67–91 each | 2–3 | 1 |
| `/seller/payouts` | 464 | 16 | 1 |
| `/seller/settings` | 73 | 3 | 2 → 1 |
| `/lists/<id>` (a deck list) | 293 | 164 | 1 |

The "1 → 0" and "2 → 1" rows are the destructive button before and after the override above; the "after" was re-measured on `/seller/settings`, and `/profile/change-password` uses the same `bg-destructive` button. The one left on seller pages is the header's to-do count, white on `bg-orange-500` at 2.8:1, the same in light mode. The account menu, the search autocomplete, the inventory Import/Export menu, and the protanopia userstyle on `/seller/orders`, `/payouts` and `/inventory` added nothing below 4.5:1.

Simulated protanopia (Machado 2009, full severity), OKLab distance ×100 between pairs; under about 5 is hard to tell apart.

| Pair, light mode | Now | With sheet |
|------------------|----:|-----------:|
| LP badge vs HP badge, background | 5.4 | 10.0 |
| LP badge vs HP badge, text | 11.6 | 20.1 |
| HP vs Altered, background | 3.7 | 5.8 |
| HP vs Altered, text | 4.8 | 11.7 |
| Green button vs red button | 20.5 | 28.8 |
| LP vs NM, background | 6.2 | 5.7 |
| LP vs NM, text | 22.9 | 17.5 |
| Error text vs body text | 21.1 | 15.5 |

The last three rows get worse: success moves toward NM's blue, and darker danger text sits closer to black.

## Not covered

- Checkout, a cart with items, and order detail pages. The cart was empty on the test account.
- Hover and focus states, modal dialogs and toasts. Toasts (Sonner) and the seller-directory map (MapLibre, light tiles) have their own stylesheets and are skipped.
- `/library` is a separate site with its own stylesheets, outside both userstyles.
- The protanopia numbers are a simulation, not a person's eyes, and in dark mode the gain is small: LP vs HP background goes 3.2 to 5.3, while LP vs NM text drops from 12.8 to 6.2.
- Every red or green element found on the public pages carries a text label (LP, HP, "Free shipping", "Reset Filters"), so none relies on color alone. On seller pages, the inventory "vs. Low Price" column is red text with a + or − sign, so the sign carries it.
