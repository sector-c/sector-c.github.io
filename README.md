# SynyPlex handheld links

A static, CSS-built handheld with an LCD/VFD link list. No photos, desktop interface, libraries, or build step. A fixed monochrome status strip sits above the scrollable Socials and Projects sections.

## Setup

1. Extract this ZIP.
2. Copy the `fonts/` directory from your original `vfd-demo(18).zip` next to `index.html`. The exact original font-face declarations are retained in `vfd.css`; Matrix Sans Screen is used for the link list and Archivo for general page typography. The site also has a local monospace fallback if the fonts are absent.
   Place `EBGaramond-VariableFont_wght.ttf` inside the same `fonts/` directory. EB Garamond supplies all four button legends (Ⅰ, Ⅱ, ▲, ▼); the font is not included in this ZIP.
3. Replace the three temporary official platform account URLs in `index.html` (marked `data-demo="true"`) with your own profiles. Remove `data-demo`, `title`, and `aria-label` from each replaced link. The temporary links work normally without alerts. Add `rel="me"` to your own Mastodon/profile links where supported, not to third-party demo accounts. Bluesky domain-handle verification uses DNS or an HTTPS `/.well-known/atproto-did` record: https://bsky.social/about/blog/4-28-2023-domain-handle-tutorial.
4. Open `index.html` or publish the folder to GitHub Pages. The PiNE.LINK project points to https://github.com/sector-c/pine-link/; change it if needed. Duplicate a list item within either section to add links; the display scrolls automatically as the list grows.

Use Left (▲) / Down (▼) on the device or corresponding keyboard arrows to select previous / next links. Up (Ⅰ) cycles the display color (Blue LCD, Orange LCD, Green LCD, VFD Turquoise, VFD White, VFD Gold), and Right (Ⅱ) cycles the shell finish (Moonlight, Graphite, Ruby, Arctic). Both wrap around to the first option, preserve the selected link, and update saved preferences. The larger button or Enter activates the selected link. Moonlight / Blue LCD are the first-visit defaults. Preferences are saved locally when supported; URL overrides work, e.g. `?case=ruby&theme=gold`.

`vfd.css` contains the font declarations, display variables and shell finishes extracted from your original demo. `style.css` contains the new layout and styling. `script.js` controls navigation and preferences.

The clock shows the visitor’s local 24-hour time. The connection glyph reflects browser online/offline status, not radio signal strength. Battery level is live only in browsers supporting the Battery Status API; otherwise the glyph is decorative.

## Sharing and interaction

`favicon.svg` and `og-image.png` are included. Open Graph and large-card metadata point to `https://sector-c.github.io/`; update the absolute URLs if you deploy elsewhere. The static preview is 1200 × 630 pixels. The status-bar title is an H1 without visual changes. Font loading uses `swap`. Mouse hover, focus and directional navigation share one selection state.

## Profile and larger display

The device is 444px wide at full size, with a 440px maximum display height (both 100px larger than the previous version). The layout stays responsive on narrow screens. The introduction scrolls together with the directory, while the status strip remains fixed. Replace `profile.svg` with your own transparent monochrome silhouette or pixel-art avatar (or change the mask URL in `style.css` to a transparent PNG). The display uses the image alpha channel as a mask, so opaque backgrounds will render as a solid square. Edit the handle and welcome text in `index.html`. The included static social-sharing preview is unchanged.
