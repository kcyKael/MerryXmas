# Namamasko Po! — Festive Holiday QR Hub

A fast, mobile-first Christmas website for GitHub Pages that showcases your **GCash, BPI, Maya, MariBank, and GoTyme** QR codes in a playful fanned 5-card hand—built for sharing on Facebook & Instagram Stories.

## Highlights
- **Midnight *Simbang Gabi* Aesthetic:** Twinkling fairy lights, animated Capiz-style *parol* (tap it for playful *namamasko* lines!), falling snow, and golden sparkle bursts.
- **Fanned 5-Card Hand:** All 5 bank cards cascade like playing cards. Tap a thumb-zone bank pill below, tap a peeking card edge, swipe left/right, or use arrow keys.
- **Privacy First:**
  - Displays **only the last 3 digits** (`••• 123`) visually on each card.
  - **GCash & Maya** stay strictly **QR-only** so your personal phone number is never exposed.
  - **BPI, MariBank & GoTyme** include an optional **Copy #** button—leave `accountNumber: ''` to hide it.
  - Includes `<meta name="robots" content="noindex, nofollow">` so search engines won’t index your page.
- **FB/IG Story Friendly:** Automatically detects in-app browsers (Facebook, Instagram, Messenger) and opens a clean *"Long-press to Save to Photos"* modal when downloads are blocked.
- **Built-in Festive Audio:** Synthesized Web Audio API chimes, card-flick SFX, and a gentle *We Wish You a Merry Christmas* music-box loop—zero external audio files needed.

---

## 1. Replace the Placeholder QR Codes
Drop your real QR images (PNG, JPG, or SVG) into the `qr/` folder:
- `qr/gcash.png`
- `qr/bpi.png`
- `qr/maya.png`
- `qr/maribank.png`
- `qr/gotyme.png`

If you use `.png` or `.jpg` instead of `.svg`, update the matching `qrImage` path in `js/config.js` (e.g., `'./qr/gcash.png'`).

## 2. Personalize Your Page (`js/config.js`)
Open `js/config.js` (the only file you need to edit):
- Update `displayName`, `headline`, `greeting`, `footerNote`, and `parolMessages`.
- For each bank/e-wallet, update `accountName` and `last3Digits`.
- For **BPI, MariBank, and GoTyme**, either replace the placeholder `accountNumber` with your real account number or set it to `''` to keep the card QR-only.

## 3. Deploy to GitHub Pages (Zero Build Step)
1. Push this folder to a GitHub repository.
2. Open **Settings → Pages** in your repo.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. Wait ~1 minute and open your live link (`https://<your-username>.github.io/<repo-name>/`).
5. *(Optional)* In `index.html`, uncomment and fill in the `og:url` and `og:image` tags so Facebook/Messenger shows a rich preview when you share the link.

## 4. Preview Locally
Run any simple static server in this folder:
```bash
python -m http.server 4173
```
Then open `http://localhost:4173`.

> **Note:** On **GitHub Pages**, anyone with your public repository URL can browse your files. If you want to keep account numbers completely off GitHub too, leave `accountNumber: ''` on all banks and rely purely on the QR codes.
