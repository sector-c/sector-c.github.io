# Cobra The Arcade — Psychogun Card Password Center

Unofficial offline preservation interface for the incoming web-reward password format shared by CBR1 (JP) and CBR2 (EX).

## Run
Open `index.html` in a browser or run `python build.py` to generate a standalone HTML file in the parent directory. No server or emulator is required for generation. The web page retains the original-site fallbacks for missing optional collectible guide images. The standalone builder embeds available artwork, hides absent optional images, and removes automatic remote image fallbacks while preserving original-source links. Missing required artwork fails the build.

Enter the displayed card name (1–9 characters from the known native table) or nine exact raw bytes in HEX mode. The default is one password per selected customization item, with zero key and version. The optional combined mask and nonzero parameters are experimental. The game's Customize password-entry workflow is reported working on actual hardware by FelizGato56. Sector-C has not yet tested this updated website against the original card UI or persistence.

## Reconciliation and attribution
The existing Sector-C raw-byte codec is retained. Native name mapping and item identification were adapted from [FelizGato56's Cobra The Arcade Password Generator](https://github.com/FelizGato56/Cobra-The-Arcade-Password-Generator) (source blob `0fac438152dce22aa433017aaa8f63da75a032ae`). The mapping is not plain ASCII: uppercase, lowercase, digits, symbols, Hiragana and Katakana use native bytes. Unsupported characters are rejected rather than approximated; voiced kana must be represented by known characters/marks or exact HEX bytes. No silent truncation. Trailing zero bytes are ignored for effective name length, including trailing spaces.

The upstream work is MIT licensed (Copyright (c) 2026 FelizGato); see `LICENSE-FelizGato.txt`. The notice is also embedded in codec.js for standalone distribution.

## Verification
Run `node test-codec.js`. The regression suite checks 104 expected single-item vectors from an independent transcription of the upstream algorithm, 202 known character entries, the legacy raw-byte fixture, 1024 key/version/mask round trips, validation failures and individual/combined selection. These vectors are source-derived, not independently hardware-verified. The exact committed codec, fixture and Node test files were reconstructed locally, verified against Git blob hashes, and executed successfully with Node 22. Browser UI and full standalone rendering still need execution against a complete checkout.

## Limits
The original ranking password, card serialization and reader emulation remain outside scope. Combined masks and nonzero key/version values are not qualified in the game's customization interface. A valid checksum/name sum does not uniquely identify a card or prove that the game will accept a reward. No story, mode or collectible unlocks are encoded by these passwords. No memory writes or backend.

## Browser and standalone regression (REV 03)

The native-character picker exposes the 202 known mappings without guessing missing characters. Invalid inputs suppress generated codes, name/HEX conversion preserves invalid drafts, validation becomes stale on name changes, and experimental warnings remain visible after copying. The codec is unchanged.

Run `python test-build.py` for standalone-builder tests and `python test-browser.py --page test-ui-fixture.html` for the targeted browser controller tests. Install Playwright and Chromium separately. Run `python test-browser.py` for the complete website, and `python build.py` followed by `python test-browser.py --page ../psychogun_card.html` for the standalone page. Browser tests block external requests and inline local scripts and CSS rather than navigating file://. Node codec tests, targeted Chromium tests (390px), and synthetic standalone build tests passed locally. Full deployed-page/layout testing and the original artwork bundle remain unverified; the targeted fixture does not reproduce the actual site's complete styling or guide. No CI workflow is added.
