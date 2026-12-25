# Design Document: *Namamasko Po!* — Festive QR Hub (GitHub Pages)

Date: 2026-12-25  
Status: Approved

## 1. Purpose, Audience & Vibe
- **Goal:** A fast, joyful, mobile-first Christmas web page hosted on GitHub Pages that lets friends, relatives, and acquaintances arriving from Facebook & Instagram Stories effortlessly send *aguinaldo* via 5 bank/e-wallet QR codes.
- **Vibe:** Deep midnight *Simbang Gabi* / *Pasko sa Pinas* night sky (twinkling fairy lights, glowing Capiz-style **parol** star lantern) mixed with playful, cheeky *namamasko* interactivity.
- **Anti-goals:** No cluttered scrolling to find a bank, no harsh neon-on-black QR contrast issues that break banking scanners, no blocked auto-playing audio on mobile, and no exposed personal mobile numbers.

## 2. Architecture (Approach A — Zero-Build Modular Static Site)
- Vanilla HTML, modern CSS, ES Modules, Canvas 2D, and pure Web Audio API.
- Zero build pipeline: push to `main` and enable GitHub Pages.
- Single configuration file (`js/config.js`) and drop-in `qr/` folder for swapping real QR images.

## 3. Privacy & Security Rules
- `<meta name="robots" content="noindex, nofollow">` keeps the personal holiday page out of search engine results while preserving Open Graph social previews for FB/Messenger.
- Visual verification displays **only the last 3 digits** (`••• 123`) in tabular monospace.
- **E-wallets (GCash, Maya):** Strictly QR-only so personal phone numbers are never stored or exposed.
- **Banks (BPI, MariBank, GoTyme):** Optional `Copy #` button shown only when `accountNumber` is configured in `js/config.js`; setting it to `''` hides the button automatically.

## 4. Interaction & Experience
- **Opening Gate ("Namamasko po!"):** Animated Capiz *parol*, warm holiday greeting, primary button `"Buksan ang Cards"` (unlocks Web Audio + plays chime + starts music-box loop + fans open deck), and quiet `"Open without sound"` link.
- **Symmetrical Fanned 5-Card Hand:** Circular 5-slot fan (`-2, -1, 0, +1, +2`) centered around a bottom arc pivot. Active card rises front-center completely upright (`0°`). Inactive cards fan behind it with corner bank tabs peeking out on both sides.
- **3 Ways to Switch (Zero Scrolling):**
  1. Thumb-zone wrapping pill dock below the deck (≥44px tap targets).
  2. Tap any peeking card edge.
  3. Horizontal swipe (touch/pointer) or Left/Right/Home/End keys.
- **Smart Save QR:** Converts `.svg` placeholders to crisp PNG on download; detects FB/IG/Messenger/Line in-app browsers and opens a `"Long-press to Save to Photos"` modal fallback.
- **Tap-to-Zoom QR Lightbox:** Pure-white full-focus scan card for second-phone camera scanning.
- **Built-in Festive Audio & Effects:** Synthesized Web Audio celesta/music-box loop (*We Wish You a Merry Christmas*), card-flick swoosh + pentatonic bell notes, celebratory Save/Copy chime, canvas snowfall/sparkles/confetti, and interactive *parol* cycling Taglish *namamasko* quips. Respects `prefers-reduced-motion` and pauses when the tab is hidden.

## 5. File Layout
```text
MerryXmas/
├── index.html
├── README.md
├── docs/specs/2026-12-25-namamasko-qr-hub-design.md
├── styles/
│   ├── tokens.css
│   ├── layout.css
│   └── deck.css
├── js/
│   ├── config.js
│   ├── audio.js
│   ├── effects.js
│   ├── deck.js
│   └── main.js
└── qr/
    ├── gcash.svg
    ├── bpi.svg
    ├── maya.svg
    ├── maribank.svg
    └── gotyme.svg
```
