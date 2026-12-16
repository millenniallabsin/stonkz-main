# Stonkzz Daily: website + Razorpay checkout on Vercel

This folder is the complete Stonkzz Daily website (the Night version with the banknote paper, as approved on 10 December 2026) plus everything needed to take payments through your own Razorpay account and deploy it on your own Vercel account.

There is no build step and no npm packages to install. Vercel serves the site from `public/` and runs the small payment functions in `api/`. All keys live in Vercel's environment variables, never in the code.

Handed over by Millennial Labs, 16 December 2026.

---

## 1. Read this first: decide these before going live

These are places where the website copy and your 11 December legal policies say different things. The code supports either way; only the wording and one setting change.

1. **Does the plan renew automatically?**
   - The website says: *"No auto-renewal. Pay once for the period you choose."*
   - Your Terms (section 6) and Refund Policy (section 3) say: *"Paid plans renew automatically through UPI AutoPay."*
   - The package ships with `BILLING_MODE=onetime` (matches the website). To switch to auto-renew, set `BILLING_MODE=subscription` and create two Razorpay plans (section 6.4). The checkout then changes the lines below the paper to talk about renewal and cancelling. One line printed on the paper itself ("No auto-renewal · 5-day refund · Secure payment by Razorpay") is part of the hero artwork and needs Millennial Labs to update it.
   - If you keep one-time payments, the Terms and Refund Policy need updating to match.
2. **Refunds.** The website promises a *"5-day money-back guarantee"*. Your Refund Policy says Daily payments for the current period are *not refunded*. One of the two needs to change.
3. **Course links in the footer** point to `https://www.stonkzzschool.com/personal-finance/` and `/stock-market/`. Please confirm those pages exist on your live School site, or tell us the right links.
4. **Subscriber channel link.** Every paying reader gets the same invite link (`SUBSCRIBER_JOIN_LINK`). We suggest a Telegram channel with *"Approve new members"* switched on, so a forwarded link can't let in people who haven't paid (you can match join requests against the subscriber list in section 7). Personal one-time links would need a Telegram bot; we can add that later.
5. **Razorpay website review** asks for these links: About us, Contact us, Pricing, Terms, Privacy, Refunds. This site has Pricing (`/#pricing`), About (`/#team`), contact details in the footer, and the three policy pages under `/legal/`. If Razorpay's reviewer asks for separate About and Contact pages, tell us and we'll add them. Contact Us will need your registered office address.

---

## 2. What you need

| Account | Why | Cost |
|---|---|---|
| Vercel | Hosts the site and the payment functions | Hobby is free, but it is for personal, non-commercial use. A paid product site should be on **Pro** |
| Razorpay (activated, KYC done) | Takes the payments: UPI, cards, netbanking | Per-transaction fee |
| GitHub (recommended) | Vercel deploys from a GitHub repository | Free |
| Upstash Redis via the Vercel Marketplace (recommended) | Keeps the subscriber list (who paid, until when) | Free tier is enough to start |
| Resend (optional) | Emails the channel link to each buyer, and a copy of each sale to your team | Free tier is enough to start |
| Your domain's DNS login | To point your domain at Vercel | — |

---

## 3. What's in this folder

```
public/                  The website (what visitors see)
  index.html             The Stonkzz Daily page
  checkout.js / .css     The checkout sheet (name, email, mobile → Razorpay)
  shared/ fonts/ footer/ Images, fonts, footer
  legal/                 Terms, Privacy, Refund pages (your 11 Dec 2026 text)
api/                     Vercel Functions (run on the server)
  config.js              GET  /api/config            public settings for the checkout
  checkout/create.js     POST /api/checkout/create   creates the Razorpay order or subscription
  checkout/verify.js     POST /api/checkout/verify   checks the payment, returns the channel link
  webhooks/razorpay.js   POST /api/webhooks/razorpay Razorpay tells us about payments, refunds, renewals
  admin/subscribers.js   GET  /api/admin/subscribers your subscriber list (JSON or CSV)
lib/                     Shared server code (Razorpay, subscriber records, emails, prices)
tests/                   Offline tests for the payment logic (npm test)
.env.example             Every setting, with notes
vercel.json              Vercel settings
```

---

## 4. Deploy to Vercel

### Option A: from GitHub (recommended)

1. Create a **private** GitHub repository (for example `stonkzz-daily`) and upload the contents of this folder to it (the files, not the zip). Do not upload any `.env` file.
2. In Vercel, click **Add New → Project**, pick the repository, and click **Import**.
3. On the setup screen:
   - **Framework Preset:** Other
   - **Root Directory:** leave as is (the folder that holds `vercel.json`)
   - **Build and Output Settings:** leave as is. `vercel.json` already tells Vercel to serve `public/`.
4. Open **Environment Variables** on the same screen and add the variables from section 5 (start with Razorpay **test** keys).
5. Click **Deploy**. In about a minute you get a link like `stonkzz-daily.vercel.app`.

Every later push to the `main` branch redeploys automatically. Pushes to other branches create preview links.

### Option B: from your computer with the Vercel CLI

```bash
npm i -g vercel
cd stonkzz-daily
vercel           # first run links the folder to a new Vercel project
vercel --prod    # deploys to production
```
Add the environment variables in the Vercel dashboard (or with `vercel env add NAME`), then run `vercel --prod` again.

> After you add or change any environment variable, **redeploy** (Deployments → ⋯ → Redeploy). Running functions only see new values after a redeploy.

---

## 5. Environment variables

Set these in **Vercel → your project → Settings → Environment Variables**. `.env.example` has the same list.

| Name | Required | What to put |
|---|---|---|
| `RAZORPAY_KEY_ID` | Yes | Key Id from Razorpay. `rzp_test_…` while testing, `rzp_live_…` at launch |
| `RAZORPAY_KEY_SECRET` | Yes | Key Secret from Razorpay. Mark it **Sensitive** in Vercel |
| `RAZORPAY_WEBHOOK_SECRET` | Yes | The secret you type when creating the webhook (section 6.2). Mark **Sensitive** |
| `SUBSCRIBER_JOIN_LINK` | Yes | Invite link to the private subscriber channel |
| `BILLING_MODE` | No | `onetime` (default) or `subscription` (see section 1) |
| `RAZORPAY_PLAN_ID_MONTHLY` | Only for `subscription` | `plan_…` id of the monthly plan |
| `RAZORPAY_PLAN_ID_ANNUAL` | Only for `subscription` | `plan_…` id of the annual plan |
| `PRICE_MONTHLY_INR` | No | Default `199` (GST included) |
| `PRICE_ANNUAL_INR` | No | Default `999` (GST included) |
| `BRAND_NAME` | No | Default `Stonkzz Daily` (shown in the Razorpay window and emails) |
| `SUPPORT_EMAIL` | No | Default `contact@stonkzzschool.com` |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Recommended | Added for you when you connect Upstash (section 7) |
| `RESEND_API_KEY` | Optional | From resend.com, to email buyers their link |
| `EMAIL_FROM` | With Resend | e.g. `Stonkzz Daily <daily@stonkzzschool.com>` (domain verified in Resend) |
| `TEAM_EMAIL` | Optional | Gets a copy of every sale, refund and cancellation |
| `ADMIN_TOKEN` | Recommended | Long random string that protects the subscriber list |

Until the four required ones are set, the Subscribe buttons show *"Checkout opens here once payments are switched on"* instead of failing. Open `https://YOUR-SITE/api/config` to see what's still missing (it lists names only, never values).

If you change a price, also change the prices written on the page (`public/index.html`, search for `₹199` / `₹999`) and the paper artwork. The amount charged always comes from these variables, never from the page.

---

## 6. Razorpay setup

Do everything in **Test Mode** first (toggle at the top of the Razorpay Dashboard), then repeat steps 6.1–6.4 in **Live Mode**. Test and live have separate keys, webhooks and plans.

### 6.1 API keys
Dashboard → **Account & Settings** → **API Keys** → **Generate Key**. Copy the Key Id into `RAZORPAY_KEY_ID` and the Key Secret into `RAZORPAY_KEY_SECRET`. The secret is shown only once; keep it in a password manager, never in email or chat.

### 6.2 Webhook
Dashboard → **Account & Settings** → **Webhooks** (under *Website and app settings*) → **+ Add New Webhook**.
- **Webhook URL:** `https://YOUR-DOMAIN/api/webhooks/razorpay` (your `.vercel.app` link is fine while testing)
- **Secret:** make up a long random string; put the same string in `RAZORPAY_WEBHOOK_SECRET`
- **Alert email:** your team email
- **Active events:**
  - `payment.captured`, `order.paid`
  - `refund.processed`
  - `payment.dispute.created`
  - For auto-renew mode also: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.completed`, `subscription.halted`

The webhook is the safety net: if a buyer pays and closes the tab before the success screen, the webhook still records them. Razorpay retries failed deliveries for 24 hours, then switches the webhook off and emails the alert address.

### 6.3 Payment capture
Dashboard → **Account & Settings** → **Payment capture**: set to **Automatic** (usually the default). If it's manual, the site captures the payment itself on the success screen, so either works.

### 6.4 Plans (only for `BILLING_MODE=subscription`)
Dashboard → **Subscriptions** → **Plans** → **Create Plan**:
- Monthly: billing every **1 month**, amount **₹199**
- Annual: billing every **1 year** (or 12 months), amount **₹999**

Copy each `plan_…` id into `RAZORPAY_PLAN_ID_MONTHLY` / `RAZORPAY_PLAN_ID_ANNUAL`. Subscriptions need the Subscriptions product enabled on your Razorpay account; UPI AutoPay may need a separate approval from Razorpay.

### 6.5 Website details for activation
Dashboard → **Account & Settings** → **Business website detail**: add your live domain and the page links (see section 1, point 5). Razorpay only allows payments from the website it approved, so add the final domain before launch.

---

## 7. Subscriber list (Upstash Redis)

1. Vercel → your project → **Storage** (or **Marketplace**) → **Upstash** → **Redis** → create a database (pick the Mumbai/`ap-south-1` region) → connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
2. Redeploy.

Then, with `ADMIN_TOKEN` set:
- All active subscribers: `https://YOUR-DOMAIN/api/admin/subscribers?token=YOUR_ADMIN_TOKEN`
- As a spreadsheet: add `&format=csv`
- Plans ending in the next 3 days (for renewal reminders): add `&expiring=3`

Each record has name, email, mobile, plan, payment reference and the date access ends (IST). Treat the admin link like a password; don't share it in group chats.

Without Upstash, payments still work and each sale is written to the Vercel logs (**Logs**, search `[subscriber]`), and Razorpay's dashboard still has every payment with the buyer's name, email and mobile in its *Notes*. But you won't have a ready list of who is active.

---

## 8. Emails (optional, Resend)

1. Create a Resend account, add and verify your sending domain (DNS records it gives you).
2. Create an API key → `RESEND_API_KEY`. Set `EMAIL_FROM` (an address on the verified domain) and `TEAM_EMAIL`.
3. Redeploy.

Buyers then get a welcome email with the channel link and their access end date; your team gets a copy of each sale, refund and cancellation. If email isn't set up, the success screen tells buyers to keep the link and write to the support email if they lose it.

---

## 9. Custom domain

Vercel → project → **Settings → Domains** → **Add** (for example `daily.stonkzzschool.com`). Vercel shows the DNS record to add at your domain provider: a **CNAME** to Vercel for a subdomain, or an **A** record for a root domain. HTTPS is issued automatically once DNS updates (minutes to a few hours).

After the domain works:
- Update the Razorpay webhook URL to the new domain (test and live).
- Add the domain in Razorpay **Business website detail**.

---

## 10. How paid access works

1. A reader taps **Start monthly** or **Choose annual**, enters name, email and mobile, and agrees to the Terms and Refund Policy.
2. `/api/checkout/create` checks the details and creates the Razorpay order (or subscription) on the server. The price comes from the environment variables, so nobody can change it in the browser. The buyer's details are saved on the Razorpay order as notes.
3. Razorpay's own checkout window opens (UPI, cards, netbanking). The page never sees card or UPI details.
4. When Razorpay reports success, `/api/checkout/verify` checks Razorpay's signature with your secret key and fetches the payment from Razorpay to confirm it was captured and belongs to that order. **Only then** does it return the channel link and record the subscriber with an access end date (same date next month or next year, end of day IST).
5. Separately, Razorpay calls the webhook. Its signature is checked against `RAZORPAY_WEBHOOK_SECRET`, and the same record is created if the browser step didn't happen. A **refund** or **dispute** marks the subscriber as removed and drops them from the active list. In auto-renew mode each renewal moves the end date forward, and a cancelled plan keeps access until the paid period ends.

The channel link is never in the page's code; it is only sent after a verified payment. What the site can't do on its own is remove someone from the Telegram/WhatsApp channel when their plan ends. Use the `?expiring=` list to send reminders and remove expired members, or ask us for a bot that does it automatically.

---

## 11. Testing checklist (Test Mode)

Use test keys (`rzp_test_…`) and the test webhook.

- [ ] `https://YOUR-SITE/api/config` shows `"ready": true` and `"missing": []`.
- [ ] The page loads on a laptop and on a phone; the paper unfolds and turns as before.
- [ ] Tap **Start monthly**: the sheet shows *Monthly plan, ₹199*. Try submitting empty, a bad email and a 5-digit mobile: each shows a clear message.
- [ ] Fill the form, tap **Pay ₹199**: the Razorpay window opens with your name, email and mobile filled in.
- [ ] Pay with UPI ID `success@razorpay`: the sheet shows *"You're in"*, the end date, and **Join the subscriber channel** opens your channel.
- [ ] Repeat with **Choose annual** (₹999, end date one year ahead).
- [ ] Pay with `failure@razorpay`: an error shows and you can try again. Close the Razorpay window instead: *"Payment cancelled. You have not been charged."*
- [ ] Razorpay → Payments shows the test payments with the buyer details in *Notes*.
- [ ] Razorpay → Webhooks → your webhook → recent deliveries show **200** responses.
- [ ] `/api/admin/subscribers?token=…` lists both test buyers (if Upstash is connected).
- [ ] Refund one test payment in Razorpay: after a minute it disappears from the active list.
- [ ] If Resend is set up: the welcome email arrives (check spam) and the team copy arrives.
- [ ] Footer links (Terms, Privacy, Refund, Disclaimer) open the policy pages.
- [ ] Optional for developers: `npm test` runs the offline payment tests (no keys or network needed).

Auto-renew mode: Razorpay's test mode can simulate UPI AutoPay; see Razorpay's "UPI recurring test mode" docs. Note that cancelling a UPI payment in test mode counts as a success, so cancellation can only be truly tested in live mode.

---

## 12. Go-live checklist

- [ ] The decisions in section 1 are made and the copy/policies match.
- [ ] Razorpay account is activated, and the live domain is approved in Business website detail.
- [ ] In Razorpay **Live Mode**: new API keys generated, webhook created with the live domain and the events in 6.2 (and plans created, if auto-renew).
- [ ] In Vercel (Production environment): `RAZORPAY_KEY_ID` = `rzp_live_…`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` = the live values, plan ids = live plan ids.
- [ ] `SUBSCRIBER_JOIN_LINK` is the real channel; *Approve new members* is on.
- [ ] Custom domain is live with HTTPS.
- [ ] Redeployed after changing the variables.
- [ ] One real ₹199 payment made by your team on a phone, link received, then refunded from Razorpay; it leaves the active list.
- [ ] Webhook deliveries show 200; the alert email on the webhook is a monitored inbox.
- [ ] Someone on the team owns daily checks: new subscribers added to the channel, expired ones removed, refunds handled within the promised days.

---

## 13. Everyday tasks

- **Refund someone:** Razorpay → Payments → find the payment (search by email or mobile) → **Refund**. Access is removed automatically through the webhook.
- **Change the channel link:** update `SUBSCRIBER_JOIN_LINK` and redeploy. Existing subscribers keep the old link, so send them the new one.
- **Change prices:** update `PRICE_MONTHLY_INR` / `PRICE_ANNUAL_INR` (and the Razorpay plans in auto-renew mode), update the page copy, redeploy.
- **See errors:** Vercel → project → **Logs**. Payment lines start with `[checkout/…]`, `[webhook]` or `[subscriber]`.
- **Roll back a bad deploy:** Vercel → Deployments → pick the last good one → **Promote to Production**.

## 14. Troubleshooting

| Symptom | Likely cause |
|---|---|
| Buttons say "Checkout opens here once payments are switched on" | A required variable is missing (see `/api/config`), or you didn't redeploy after adding it |
| Razorpay window shows "Authentication failed" | Key Id and Secret are from different modes (test vs live) or mistyped |
| Payment succeeded but the sheet says "Payment received… still confirming" | The bank was slow to confirm. The webhook records the buyer when it arrives; check Razorpay → Webhooks deliveries |
| Webhook deliveries fail with 401 | `RAZORPAY_WEBHOOK_SECRET` doesn't match the secret on the webhook in Razorpay |
| Payments blocked with a website/domain error | The domain isn't approved in Razorpay Business website detail |
| Admin list says "Connect Upstash Redis" | Upstash isn't connected, or no redeploy since connecting |

---

## Security notes

- Never put the Key Secret, webhook secret, admin token or Resend key in the code, in GitHub, or in chat. They belong only in Vercel's environment variables (mark them Sensitive).
- If a secret leaks: regenerate it in Razorpay (or Resend), update Vercel, redeploy.
- The browser only ever receives the public Key Id.

Questions about this package: Millennial Labs.
