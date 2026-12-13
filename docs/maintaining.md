# Maintaining

How to rebuild the two userstyles and ship an update. You need Node.js 20 or newer.

| Path | What it is |
|------|------------|
| `styles/` | The two finished userstyles. They only apply on manapool.com. |
| `build.js` | The script that makes them. It has no dependencies. |
| `docs/` | These notes. |
| `.github/social-preview.*` | The image GitHub shows when the repo is shared. |

Commands:

- `npm run check` downloads the live site CSS (needs internet) and prints what it found. It doesn't write any files.
- `npm run build` downloads the CSS and writes both files in `styles/`.
- `node build.js --write --from=<folder>` builds from saved copies instead. The folder should hold the site's `.css` files.

Don't edit the files in `styles/` by hand. Change `build.js` and rebuild. When Mana Pool updates their site, rebuild, then raise `version` in `package.json`. Stylus sees the new version number and offers the update to everyone who installed the style.

To remake the social preview image, take a 1280×640 screenshot of `social-preview.html` with Chrome. On a Mac, from the `.github` folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,640 --screenshot=social-preview.png "file://$PWD/social-preview.html"
```

GitHub has no way to upload it automatically: upload the PNG by hand under the repo's Settings → General → Social preview.
