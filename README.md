# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A responsive web app for the SkillSwap challenge. Students teach what they know, learn what they need, and exchange time credits instead of money.

## Included
- Marketplace with 12 fictional sample offers, search, category and level filters, cost/rating sorting, open-slot counts, and Fully Booked handling.
- Five demo members with 10 starting credits each and a member switcher.
- Credit wallet with a complete transaction ledger and CSV export.
- Booking validation: insufficient credits, own-offer prevention, taken/past slot, maximum 3 active bookings, and overlapping-session prevention.
- Unique booking IDs and immediate learner credit deduction.
- Cancellation refunds: full refund at least 2 hours before the start; otherwise 50%, rounded down. Cancelled slots reopen.
- Mentor desk to create valid offers and complete sessions only after their start time. Mentors earn credits only on completion.
- One rating per completed session; offer rating averages update.
- Local-storage persistence and a Reset demo control.

## Run locally
Open `index.html` in a browser, or run:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Deploy with GitHub Pages
The repository includes a GitHub Actions workflow. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Pushes to `main` will run the deployment workflow.

## Submission detail
The landing page displays roll number **2601040065**, as required by the challenge.

## AI assistance
Built with assistance from ChatGPT. Demo data is fictional and stored in browser local storage.
