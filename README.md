# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A single-file, responsive SkillSwap challenge app. Students teach what they know, learn what they need, and exchange time credits instead of money.

## Features
- Five working areas: Skill Marketplace, Credit Wallet, Book a Session, My Sessions, and Mentor Desk.
- Six fictional demo members: Aarav, Meera, Rohan, Sara, Kabir, and Ishita. Each starts with 10 credits.
- 12 sample offers with search, category/level filters, cost/rating sorting, mentor, skill level, duration, rating, open slots, and Fully Booked state.
- Booking validation: no self-booking, taken or past slots, insufficient credits, 3-active-booking limit, and overlapping sessions.
- Unique booking IDs, immediate learner debit, and a transaction ledger.
- Two-hour cancellation rule: full refund at least 2 hours before start; otherwise half refund rounded down. Cancelled future slots reopen.
- Mentor completion only after session start; mentor earns credits only when completing the booked session.
- One rating per completed booking, with live offer average updates.
- LocalStorage persistence, CSV ledger export, reset-demo control, responsive teal/coral UI.
- Credit accounting: active booking credits are shown as held in escrow; late-cancellation remainder is tracked in the community pool.

## Run locally
Open `index.html` in a browser. Alternatively:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Deploy to GitHub Pages
The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The workflow deploys the root folder on pushes to `main`.

## Submission
The landing page displays roll number **2601040065**. The app runs without sign-in and stores demo state in the current browser's LocalStorage.

## AI assistance
Built with assistance from ChatGPT. All member names and offer data are fictional sample data.
