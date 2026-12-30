# Adv. Preetam Mishra — Chamber Bio Website

A minimalist, editorial, and interactive informational website for **Adv. Preetam Mishra** (State Bar Council, Odisha · Enrolment No. `O-320/2013`), designed with **Bar Council of India (Rule 36)** awareness.

## Features

- **BCI Rule 36 Disclaimer Gate** — Session-remembered acknowledgment modal on entry plus a footer link to re-open anytime.
- **Editorial Dual Theme** — Switch between *Archival Ivory* (light) and *Evening Charcoal* (dark) with antique brass hairline accents.
- **Interactive Areas of Practice** — All 12 listed practice areas with category filtering, keyword search, and a slide-over briefing drawer (forums, statutory framework, typical stages, document checklist, and pre-filled WhatsApp inquiry).
- **Courts & Tribunals Explorer** — Interactive view of appearances before the High Court of Orissa, District Court Boudh, District Courts across Odisha, MACT, Land Acquisition Authority, Consumer Commissions, and DRT.
- **Qualifications & Legal Achievements** — Highlights the **High Court of Orissa “Lawyer of the Year 2021”** recognition with ceremony photo, Utkal University **LL.M.** and **LL.B.** degrees, **Supreme Court of India (2013–2015)** early practice, **SBI / East Coast Railway / DLSA** empanelments, civic & environmental work, and **District Bar Association, Boudh** membership.
- **Interactive Photo Lightbox** — Click the hero portrait, chamber portrait, or award photo to inspect full-resolution images with keyboard navigation (`←`, `→`, `Esc`).
- **Consultation Prep Checklist** — Interactive document checklist with progress bar and one-click copy.
- **Address, Live IST Status & Non-Confidential Request Builder** — Direct phone/WhatsApp links, address copy, Google Maps link, live working-hours indicator (`Asia/Kolkata`), and structured WhatsApp message composer.

## Updating Profile Details

All editable profile data lives in [`data.js`](./data.js):

- **Enrolment number, email, hours, address, phone/WhatsApp** under `profile`
- **Qualifications, achievements & Bar memberships** under `credentials`
- **Practice areas & briefing drawers** under `practiceAreas`
- **Courts & tribunals** under `forums`
- **Portrait & ceremony photographs** under `gallery` (stored in `assets/`)

## Preview Locally

Open `index.html` in a browser or serve the folder locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
