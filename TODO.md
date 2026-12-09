# VeVuild Technologies — Founder Placeholder & Pre-Launch TODO

All unconfirmed company details, product entries, legal copy, and external links are marked with visible `[PLACEHOLDER: ...]` tags so nothing is fabricated. Replace each item below before production launch.

---

## 1. Global (All Pages: Header & Footer)
- **Brand logo (`<!-- LOGO SLOT -->` in every HTML header):** Replace the temporary inline SVG `V` mark with the official VeVuild Technologies logo asset.
- **Official email (`[PLACEHOLDER: official email]` in footer):** Confirm and insert the primary contact email address.
- **Business enquiries email (`[PLACEHOLDER: business email]` in footer):** Confirm and insert the business/sales enquiry email address.
- **Office address (`[PLACEHOLDER: office address, if applicable]` in footer):** Add registered office address or operating location, or remove if not applicable.
- **Social links (`[PLACEHOLDER: LinkedIn]`, `[PLACEHOLDER: X/Twitter]`, `[PLACEHOLDER: GitHub]`, `[PLACEHOLDER: Instagram]`):** Supply real profile URLs and remove any channels not in use.

---

## 2. Home (`index.html`)
- **Industries wall (`#w-industries`):** `[PLACEHOLDER: Confirmed industry list to be supplied by the Founder]` — confirm the 4–8 industries displayed as chips.
- **Featured solutions section (`#featured`):**
  - `[PLACEHOLDER: Official VeVuild product names and descriptions pending Founder confirmation.]`
  - `[PLACEHOLDER: Solution 01]` / `[PLACEHOLDER: Intelligent Automation Platform]` and summary
  - `[PLACEHOLDER: Solution 02]` / `[PLACEHOLDER: Enterprise AI Workspace]` and summary
  - `[PLACEHOLDER: Solution 03]` / `[PLACEHOLDER: Unified Integration Engine]` and summary

---

## 3. Products & Solutions (`products.html` + `data.js`)
- **Page intro:** `[PLACEHOLDER: one-sentence introduction to VeVuild's products, to be approved by the Founder]`
- **Product cards (`VEVUILD_DATA.products` in `data.js`):**
  - Product 1: `[PLACEHOLDER: Product name 1]`, `[PLACEHOLDER: one-line tagline]`, `[PLACEHOLDER: 2-3 sentence description]`, and 3 `[PLACEHOLDER]` key features.
  - Product 2: `[PLACEHOLDER: Product name 2]`, `[PLACEHOLDER: one-line tagline]`, `[PLACEHOLDER: 2-3 sentence description]`, and 3 `[PLACEHOLDER]` key features.
  - Product 3: `[PLACEHOLDER: Product name 3]`, `[PLACEHOLDER: one-line tagline]`, `[PLACEHOLDER: 2-3 sentence description]`, and 3 `[PLACEHOLDER]` key features.
  - Optional: Confirm whether each product needs its own detail page (`link` field in `data.js`, currently disabled/hidden).

---

## 4. Industries (`industries.html` + `data.js`)
- **Page intro:** `[PLACEHOLDER: final industry list to be confirmed by the Founder]`
- **Industry cards (`VEVUILD_DATA.industries` in `data.js`):** Confirm or edit the 6 placeholder sectors (`Healthcare`, `Finance & Fintech`, `Retail & E-commerce`, `Education`, `Manufacturing & Logistics`, `Real Estate & Construction`) and remove the `"Placeholder, to be confirmed"` tags once approved.

---

## 5. Careers (`careers.html` + `data.js`)
- **Sample roles (`VEVUILD_DATA.roles` in `data.js`):** Currently marked `"Sample, not a real opening"` with `[PLACEHOLDER: location]` on:
  - Frontend Developer Intern (Internship)
  - UI/UX Design Intern (Internship)
  - Software Engineer (Full-time)
  - Update with real openings and work locations/remote policy, or set `roles: []` to display the empty state.
- **Form backend (`FORM_ENDPOINT` in `site.js`):** Connect the Careers application form to a real submission endpoint (note: if accepting CV file uploads, ensure the endpoint supports `multipart/form-data`).

---

## 6. Insights (`insights.html`, `insight-article.html` + `data.js`)
- **Pre-launch editorial rule:** Only Founder-approved articles go live (target: at least three before launch).
- **Draft entries (`VEVUILD_DATA.articles` in `data.js`):** Currently marked `"Draft, not for publication"` with `[PLACEHOLDER: date]` and `[PLACEHOLDER: read time]`:
  - AI: `[PLACEHOLDER: article on practical uses of AI for businesses]`
  - Software Development: `[PLACEHOLDER: article on building scalable software]`
  - Company Updates: `[PLACEHOLDER: company announcement]`

---

## 7. Contact (`contact.html`)
- **Side blocks:**
  - `[PLACEHOLDER: official email]`
  - `[PLACEHOLDER: business email]`
  - `[PLACEHOLDER: office address, if applicable]`
  - `[PLACEHOLDER: LinkedIn]`, `[PLACEHOLDER: X/Twitter]`, `[PLACEHOLDER: GitHub]`, `[PLACEHOLDER: Instagram]` (show only real channels once supplied)
- **Form backend (`FORM_ENDPOINT` in `site.js`):** Connect `#contact-form` to Formspree or a serverless endpoint before production launch.

---

## 8. Legal (`privacy.html` & `terms.html`)
- **Last updated date (`privacy.html`, `terms.html`):** `[PLACEHOLDER: date]`
- **Legal body text (all 6 sections on both pages):** `[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]`

---

## 9. SEO & Deployment (`sitemap.xml`, `robots.txt`)
- Replace `https://[PLACEHOLDER-DOMAIN]/` in `sitemap.xml` and `robots.txt` with the production domain before launch.
