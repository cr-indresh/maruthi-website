# Maruthi Wood Beadings — Owner's Guide

A complete, mobile-first web application for **Maruthi Wood Beadings** (precision
architectural wood beadings & custom timber moldings, Bengaluru).

Built with semantic HTML5, Tailwind CSS (pre-compiled to a static `tailwind.css`)
and vanilla ES6+ JavaScript.
**No frameworks, no backend, no server costs.**

---

## 1. What's Inside (10 files)

```
maruthi-wood-beadings/
├── index.html        Public landing page — photo showcase slider, craft strip,
│                     WhatsApp / Email inquiry (no prices shown to customers)
├── admin.html        PIN-protected Admin Portal (hidden from Google)
│                     ├─ Tab 1: Tax Invoice Generator (the digital bill book —
│                     │   IGST / SGST / CGST, Saved Invoices ledger,
│                     │   WhatsApp PDF / Download / Print)
│                     └─ Tab 2: Beading Gallery Manager (upload / edit / delete photos)
├── store.js          Shared state engine + photo compressor + offline fallbacks
├── tailwind.css      Pre-compiled Tailwind build (all three pages link this —
│                     regenerate only if you add new utility classes; see §9)
├── hero-bg.jpg       Hero background photo — moulding profiles on a craftsman
│                     workbench (referenced by store.js → HERO_IMAGE)
├── gallery/          Optimized sample beading photographs + the invoice emblem
│                     (invoice-deity.png, printed top-left of every bill)
├── 404.html          Branded error page with a return button
├── robots.txt        Search rules (admin.html is disallowed)
├── sitemap.xml       Sitemap for https://maruthiwoodbeadings.com/
├── favicon.svg       Geometric "M" monogram (walnut + brass)
├── site.webmanifest  Web-app manifest (brand colours + icon)
└── README.md         This guide
```

## 2. Running It Locally

The site is 100% static. Any of these work:

- **Quickest:** double-click `index.html` (works in most browsers; a local server
  is still recommended so `localStorage` behaves identically to production).
- **Python (macOS / Linux / Windows):**
  ```bash
  cd maruthi-wood-beadings
  python -m http.server 8000
  # open http://localhost:8000
  ```
- **VS Code:** install the *Live Server* extension → right-click `index.html`
  → *Open with Live Server*.

> Internet is required while viewing the site only for Google Fonts and the
> html2pdf library (loaded from official CDNs). Tailwind is pre-compiled and all
> photographs ship with the site, so the pages render styled even if those two
> CDNs are unreachable.

## 3. The Admin Portal

- Open **`admin.html`** (on your live site: `https://your-domain/admin.html`).
- Enter your **access PIN**. The default is set inside the file itself — it is
  never displayed on the screen, so keep a note of it.
- The session stays unlocked in that tab until you press **Lock Session** or
  close the tab — the PIN is stored in `sessionStorage` only, never on disk.
- **To change the PIN:** open `admin.html` in any text editor and change the line
  `var PIN = '…';` near the bottom of the file.

## 4. Managing Beading Photos (Tab 2)

1. Tap the dashed **dropzone** → choose a photo from your phone's camera or
   gallery (or click it on desktop).
2. Large phone photos are **compressed automatically in your browser** to
   **1200 px max width, JPEG 82% quality**, so the ~5 MB browser storage never
   overflows. The exact size is shown under the preview.
3. Prefer hosting photos elsewhere? Use **"Or paste an image URL instead"** —
   the URL is verified before saving.
4. Enter the **Beading Title** and a **Description** (wood type, finish, where
   it is used) → **Save to Gallery**.
5. Every saved photo appears on the public landing page **instantly** — in this
   tab and in any other tab or device where the site is already open
   (cross-tab sync via the browser `storage` event).
6. Use **Edit** to change a photo/title/description, **Delete** to remove it
   (with confirmation), or **Restore Default Sample Photos** to bring back the
   five factory examples.

**Good to know:** the gallery lives in the browser's `localStorage`
(key `maruthi_beadings_v2`) — it is *per device and per browser*. Photos you
upload on your phone will not automatically appear on a customer's phone;
deployed normally, each visitor sees the seed gallery plus anything you
change on that device. To publish photos for all visitors, edit the
`DEFAULT_ITEMS` list at the top of `store.js` (a plain text editor is enough)
— put your photo URLs there, and every visitor will see them on first visit.

## 5. Generating Tax Invoices (Tab 1)

An exact digital copy of the printed GST bill book — same blue frame, same
boxes, same IGST / SGST / CGST rows, amount in words and statutory box.

1. **Invoice No.** follows the paper book: the generator remembers the last
   number used on this device (starting at 270) and offers the next free
   number — tap the ↻ button. Dates fill in automatically.
2. **Step 1 — bill details:** PO No. (optional), Date of Supply, Reverse
   Charge (keep **N**), Place of Supply, and the three GST boxes —
   **IGST 18%, SGST 9%, CGST 9%**. They fill by themselves from the
   customer's State (Karnataka → SGST + CGST, other States → IGST) and
   each one can be changed or zeroed for a special bill. *No GST bill?
   Zero all three* clears them in one tap.
3. **Step 2 — Bill to Party:** the customer's name is all you need to start.
   The WhatsApp number (10 digits — 91 is added automatically) is only for
   sending; GSTIN, address and PIN code print on the bill when typed.
4. **Step 3 — items:** pick a beading from the gallery list or type a custom
   name, then Basic Price × Quantity. HSN **44092010** is pre-filled.
   The A4 preview on the right updates as you type.
5. **Saved Invoices:** every completed bill is kept on the device
   (`localStorage`) — open it again any time, edit and re-save, or delete it.
6. Four output actions (all work on phones and desktops):
   - **Send on WhatsApp** — on phones, the actual **PDF file** is handed to
     the Android/iOS share sheet so you can tap WhatsApp and send it as an
     attachment. On desktops, the PDF downloads automatically and WhatsApp
     Web opens with a formatted summary — just attach the downloaded file.
   - **Save Invoice** — files it in the Saved Invoices list below.
   - **Download PDF** — generates a real PDF (`Maruthi-Tax-Invoice-<no>.pdf`)
     with html2pdf.js and downloads it.
   - **Print** — prints only the clean A4 invoice (everything else is
     hidden via print CSS).

## 6. Updating the Domain & Contact Details

Before going live with your own domain:

- **`sitemap.xml`** — replace `https://maruthiwoodbeadings.com/` with your URL.
- **`robots.txt`** — replace the domain in the `Sitemap:` line.
- **`store.js` → `BRAND`** — one place controls every phone / WhatsApp / email /
  address / working-hours reference on both pages:
  ```js
  var BRAND = {
    name: 'Maruthi Wood Beadings',
    whatsapp: '919845000000',      // ← your WhatsApp number (country code + number)
    phoneDisplay: '+91 98450 00000',
    email: 'info@maruthiwoodbeadings.com',
    address: '…', hours: '…'
  };
  ```

## 7. Deploying

Upload the **contents** of `maruthi-wood-beadings/` to the web root of any
static host — Netlify Drop, GitHub Pages, Cloudflare Pages, Vercel, Hostinger,
cPanel… No Node, no database, no configuration.

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| Photos do not save | Browser storage full — delete older photos or use image URLs. |
| PDF buttons do nothing | The html2pdf CDN could not load — check the device's internet. |
| Sample photos missing | An image URL expired — restore defaults or upload your own; broken photos automatically show a branded schematic placeholder. |
| Admin link in footer | Intentional — it is discreet but reachable for you; search engines are told to ignore it. |
