# by.reikaa website

Two parts, one folder:

| Page | Who uses it | What it does |
|---|---|---|
| `index.html` | Clients (link in your Instagram bio) | Your photos, services and prices, reviews, FAQ. Clients pick services, a free date and a start time, see the full price and DP, agree to your terms, and send the request to your WhatsApp. Bahasa Indonesia / English. |
| `app.html` | You | Today, Calendar, Bookings, Clients, Money and Studio. Deposits, balances, quotes, receipts, reminders, reports and backups. |

## Try it now
Double-click `app.html` and choose **Look around with sample clients first**. Studio → **Preview my page** shows your booking page with your current settings.

## First setup (about 20 minutes)
In `app.html` → Studio:
1. **Services and prices**: put in your real prices from `MUA-Rate-Calculator.xlsx`. The prices in the app now are only examples.
2. **Profile page**: your WhatsApp number (requests go there), Instagram, cover photo and portfolio.
3. **Travel and extra fees**: your zones, the early-call fee and busy dates.
4. **Working hours and days off**.
5. **Getting paid**: bank account, QRIS picture, e-wallet.
6. **Booking page rules**: DP %, and terms that match `Kebijakan-Booking`.

## Put it online (free)
1. Studio → **Publish and share** → **Download studio.json**, and put it in this folder (replace the old one).
2. Go to app.netlify.com/drop and drag this whole `website` folder onto it. You get an address like `https://something.netlify.app`. You can rename it in Netlify's site settings.
3. Paste that address in Publish and share, and put it in your Instagram bio.
4. On your phone, open `https://your-address/app.html` and add it to your home screen. It then opens like an app and works offline.

**After new bookings or price changes**: download `studio.json` again and upload it the same way, so clients see your real free dates. The Today screen reminds you when the page is out of date.

## How a request becomes a booking
Client sends a request → it arrives on your WhatsApp → copy the message → app: **+ New booking → Paste the chat → Fill the booking** → check the amber boxes → Save. When the DP arrives, open the booking → **Record payment**, and the date becomes held.

## Where your data lives
Bookings, clients and money are saved **only in the browser on the device you use**. They are not online and not in `studio.json`. Anyone who opens `app.html` on another device sees an empty studio.
- Make a backup now and then: Money → Reports & export → **Download backup** (keep it in Google Drive).
- New phone: download a backup, open the app on the new phone, and choose **Restore from a backup file**.
- Clearing Safari or Chrome data deletes it, so back up first.

`studio.json` has only what the booking page needs: your profile, prices and busy dates and times. It never has client names, phone numbers or booking prices.

## Files
- `common.js`: price, free-date and request-message logic shared by both pages
- `public.js`, `public.css`: the booking page
- `app-core.js`, `app-screens.js`, `app-forms.js`, `app-studio.js`, `app.css`: the studio app
- `assets/`: your by.reikaa logo and app icons
- `sw.js`, `manifest.webmanifest`: home-screen and offline support
