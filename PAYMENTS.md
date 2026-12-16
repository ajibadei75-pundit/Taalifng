# Guide: accepting online payments (Paystack) on Taalif NG

Today a paid programme shows your bank details after registration and you click "Mark paid" yourself. This guide adds card, bank and USSD payment through Paystack, with seats confirmed automatically. The code is already in this package; you only need to deploy it and switch it on.

> **Status:** the three functions (`paystack-init`, `paystack-verify`, `paystack-webhook`) are already deployed to the Taalif NG Supabase project (gtggukglyxhrrjlduduk). You only need steps 1, 2, 4, 5 and 6 below. Skip step 3.

## How it works
1. A visitor reserves a seat on a paid programme. The registration is saved as *pending*.
2. They click **Pay online**. The site calls the `paystack-init` function. It reads the price from your database (never from the browser) and asks Paystack for a payment page.
3. The visitor pays on Paystack and returns to your site. The `paystack-verify` function asks Paystack whether the payment really succeeded, checks the amount is correct, and marks the registration **paid**.
4. If they close the page early, Paystack still calls `paystack-webhook`, which does the same check. Running twice is safe.

Your **secret key never goes in the website**. It lives only in Supabase as a secret.

## What you need
- A Paystack account (paystack.com) and, to go live, completed business verification and a settlement bank account.
- Your Supabase project (already set up). The database columns for payments are already added.
- The Supabase CLI (`npm i -g supabase`) or the Supabase dashboard for deploying functions.

## Steps
**1. Start in test mode.** In Paystack, switch to Test mode and copy the Test **secret** key (starts with `sk_test_`).

**2. Save secrets in Supabase.** Replace the values, then run:
```
supabase login
supabase link --project-ref gtggukglyxhrrjlduduk
supabase secrets set PAYSTACK_SECRET_KEY=sk_test_xxxxxxxx SITE_URL=https://taalifng.vercel.app
```
(Or Dashboard > Edge Functions > Secrets.) `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically.

**3. Deploy the three functions** (from this folder):
```
supabase functions deploy paystack-init
supabase functions deploy paystack-verify
supabase functions deploy paystack-webhook --no-verify-jwt
```
The webhook needs `--no-verify-jwt` because Paystack does not send a Supabase login; it is protected by Paystack's signature instead.

**4. Set the webhook in Paystack.** Settings > API Keys and Webhooks > Test Webhook URL:
`https://gtggukglyxhrrjlduduk.supabase.co/functions/v1/paystack-webhook`

**5. Switch it on.** In `js/config.js` set `onlinePayment:true`, then redeploy the site.

**6. Test.** Create a paid programme, register, click **Pay online**, and pay with a Paystack test card (see Paystack's "Test payments" page for current test card numbers and PINs). The registration should change to **paid** in the admin Registrations list.

## Going live
1. Finish Paystack business verification and add your settlement account.
2. Switch Paystack to Live mode, copy the Live secret key (`sk_live_`).
3. Run `supabase secrets set PAYSTACK_SECRET_KEY=sk_live_xxxx` and set the **Live** webhook URL to the same function address.
4. Make one small real payment yourself and confirm it shows as paid, then refund it from the Paystack dashboard if you wish.
5. Check Paystack's current fees and settlement times, and publish your refund and cancellation policy.

## Safety rules (already followed by the code)
- The price is read on the server; a visitor cannot change the amount.
- Every payment is verified with Paystack before a seat is marked paid, and the amount and currency (NGN) are compared.
- The webhook checks Paystack's signature and is safe to run twice.
- Never paste `sk_` keys into `config.js`, GitHub or the browser. Only the Supabase anon key belongs there.
- Reconcile weekly: compare the Paystack transactions list with the admin Registrations list.

## Troubleshooting
- **"Could not start the payment":** check the secrets are set, the three functions are deployed, and `onlinePayment` is true.
- **Paid on Paystack but still pending:** check the webhook URL and that `paystack-webhook` was deployed with `--no-verify-jwt`; see Edge Functions > Logs.
- **Duplicate reference error:** the code adds a timestamp to every attempt, so retrying is safe.

## Without Paystack
Keep `onlinePayment:false`. Registrants see your bank details, and you mark them paid in Registrations once you have confirmed the transfer.
