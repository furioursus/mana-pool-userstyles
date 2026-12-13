# Test results

These were measured by hand in a browser with a contrast-checking script and a protanopia simulation. Those scripts aren't part of this repo.

## Readable text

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
- The red "delete" buttons on `/seller/settings` and `/profile/change-password` failed in the first version of the dark style. They passed after the red button change listed under [What each style changes](../README.md#what-each-style-changes).
- The account menu, search suggestions, and the inventory Import/Export menu had no failing text.
- The colorblind style added no failing text on `/seller/orders`, `/seller/payouts` or `/seller/inventory`.

## Colorblind mode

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
