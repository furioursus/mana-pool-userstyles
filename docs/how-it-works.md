# How it works

Mana Pool is built with Tailwind CSS, a toolkit where each color is a small reusable class, like `bg-white` for a white background. The site already contains most of a dark mode, but nothing switches it on, and many parts use fixed light colors that have no dark version.

**Dark mode** fills in those missing dark versions.

- A script (`build.js`) reads all of the site's CSS. It finds 973 lines that set a color and writes a dark replacement for the 498 that need one.
- Where the site already has its own dark version of a rule, the site's version is used.
- The dark colors are set as variables (`--mpd-*`) at the top of the file, so they can be adjusted in one place.
- Background patterns drawn as inline SVG images, like the grid on `/seller-info`, are redrawn too. Each light line color is moved the same distance above the dark background as it was below white (in OKLCH lightness), so the pattern stays as faint as it is in light mode.
- The two charts on `/seller-info` get their colors from the page's script, not its CSS, so the script can't see them. A short hand-written list (`SELLER_CHART` in `build.js`) darkens the area fill, gridlines, milestone circles and current-week bar, and lifts the line to the lighter link blue. It matches the chart's color attributes, so if Mana Pool changes those colors the list needs updating.
- The card number, expiration date and CVC boxes at checkout are Stripe frames loaded from Stripe's own site, so no style on manapool.com can reach the text inside them. Mana Pool doesn't give Stripe a text color, so Stripe draws its default near-black on a see-through background, which disappears against dark mode. The style turns each frame's colors inside out (`filter: invert(1)`), then rotates hue halfway round the wheel (`hue-rotate(180deg)`) so red errors stay red. It finds the frames by the ids of the boxes around them (`STRIPE_FIELDS` in `build.js`: `#cardNumber`, `#expirationDate`, `#cvc`), so if Mana Pool renames those, the list needs updating.

**Colorblind mode** replaces Tailwind's green, emerald and red color variables (`--color-green-*`, `--color-emerald-*`, `--color-red-*`). Every part of the site that uses those colors changes with them.

Hue is a position on a 0 to 360 degree color wheel (OKLCH), where red is near 30 and teal near 190.

- Green moves to hue 190, and its light tints get slightly lighter.
- Red stays near hue 30, but its tints and dark text get darker and stronger.
- These values were picked by testing many hue and lightness combinations against a protanopia simulation. Changing lightness worked better than changing hue alone.
- You can change `--cvd-success-hue` and `--cvd-danger-hue` in the file to try other hues.
