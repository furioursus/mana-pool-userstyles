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
- The card number, expiration date and CVC boxes at checkout get light text. Stripe, Mana Pool's payment company, draws those boxes, and a style can't change Stripe's colors directly, so the style flips the boxes' colors from the outside.

**Colorblind mode (protanopia)**

- Changes only the green and red colors the site uses for good and bad states, for example card condition badges and success or error messages.
- Green moves toward teal. Red stays red but gets darker.
- The two now differ in how light or dark they are, not only in hue, so they are easier to tell apart without seeing red.
- Works with or without dark mode.

## Known gaps

- Not tested yet: most of checkout, a cart with items in it, and order detail pages. The card boxes were checked on a test page that copies Mana Pool's setup, not on the real checkout page.
- Not checked: how buttons and links look when you point at them or tab to them, pop-up dialogs, and the small pop-up messages that appear after an action.
- Those small pop-up messages and the map on the seller directory page use their own styles, so they stay light.
- Mana Pool's card library at manapool.com/library is built as a separate site. These styles don't change it.
- A few small badges still have low contrast in dark mode, the same as in light mode: the "New" badge on `/gradeyard` and the to-do count in the seller header.
- The colorblind [test numbers](docs/test-results.md#colorblind-mode) come from a simulation, not from testing with people.

## More

- [How it works](docs/how-it-works.md): how the styles are made from Mana Pool's own CSS.
- [Test results](docs/test-results.md): contrast and colorblind measurements, page by page.
- [Maintaining](docs/maintaining.md): rebuilding the styles and shipping updates.
