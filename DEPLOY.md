# Putting the site live

You need four free accounts: GitHub (keeps the code), Neon (database), Render (runs the site) and Groq (AI).

## 1. Put the code on GitHub

In VS Code, open Source Control (the branch icon on the left), press **Publish Branch**, sign in to GitHub, and choose **private repository**. Your keys in `.env.local` are not uploaded.

## 2. Make the database

1. Sign up at neon.com and create a project. Choose the region **AWS Asia Pacific (Singapore)**; it cannot be changed later.
2. Press **Connect** and copy the connection string. It starts with `postgresql://`. Treat it like a password.

## 3. Create the site

1. Sign up at render.com with your GitHub account.
2. Choose **New**, then **Blueprint**, and pick your repository. Render reads `render.yaml`.
3. Fill in what it asks for:
   - `DATABASE_URL`: the Neon connection string
   - `GROQ_API_KEY`: a new key from console.groq.com/keys
   - `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`: for the Jobs page, from developer.adzuna.com. The page is hidden for now; set `JOBS_ON` to true in `src/lib/site.ts` to show it, after paying for Adzuna's plan. Its terms need the page to stay free and open to everyone, with the Adzuna label on every job
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: copy both from `.env.local`
   - `NEXT_PUBLIC_CONTACT_EMAIL`: an address visitors may see. It is shown on public pages.
4. Press **Apply**. When it finishes, Render shows the address, such as `https://resumesortedapp.onrender.com`.
5. In Google Cloud, open **Google Auth Platform**, then **Clients**, and open your client. Under **Authorized redirect URIs** add `https://YOUR-SITE/api/auth/callback/google`. Then open **Audience** and press **Publish app**, so everyone can log in and not only test users.

The tables are created at the first start. The log lists anything still missing.

## 4. Turn on payments

Until this is done, visitors can build resumes but **cannot download them**.

1. Sign up at razorpay.com. Get **test** keys first (`rzp_test_...`).
2. In Render, open the site, then **Environment**, and add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. In Razorpay, add a webhook: address `https://YOUR-SITE/api/pay/webhook`, events `order.paid` and `payment.captured`, and a secret you make up. Put the same secret in Render as `RAZORPAY_WEBHOOK_SECRET`.
4. Buy a resume on your own site with Razorpay's test details.
5. Finish Razorpay's identity check, then swap in the live keys and make a live webhook.

## 5. Before you tell customers

- **Keep it awake.** The free plan sleeps after 15 quiet minutes and takes about a minute to wake. Render says not to use it for a real business. In `render.yaml` change `plan: free` to `plan: 0.5c-512mb` ($7 a month) and push.
- **Your own domain.** Buy one, add it in Render under Settings, Custom Domains, add `https://yourdomain/api/auth/callback/google` in Google, get the domain approved in Razorpay, then set `BETTER_AUTH_URL` to `https://yourdomain`. The old `onrender.com` address then sends visitors to the new one. Its `/api` addresses keep working, so the webhook can stay as it is. Keep Render's own subdomain turned on.
- **Email.** Without it nobody can reset a password. Without your own domain: sign up at brevo.com, verify your address under Senders, make an API key, then set `BREVO_API_KEY` and `MAIL_FROM`, for example `ResumeSorted <you@gmail.com>`. With your own domain, which reaches the inbox more often: Sign up at resend.com, verify your domain, then set `RESEND_API_KEY` and `MAIL_FROM`, for example `ResumeSorted <hello@yourdomain>`. With Resend, new accounts must confirm their email.
- **Name.** Check nobody else owns the name "ResumeSorted". It is set in `src/lib/site.ts`; the logo is in `src/components/site/Logo.tsx` and `src/app/icon.svg`.
- **Legal pages.** Have someone qualified read `/privacy`, `/terms` and `/refunds`.
- **AI limit.** Groq's free plan allows 100 requests a day for the whole site.

## 6. Open the admin panel

1. In Render, open **Environment** and add `ADMIN_EMAILS` with your own email. For more people, put commas between the emails.
2. Deploy, then log out of the site and log in again with **Continue with Google**, using that email. A password login does not open it.
3. Go to `https://YOUR-SITE/admin`. Everyone else sees "page not found".

**Visitors** counts people per day, from the day it went live. Refunds are made in Razorpay, not here. To remove an admin, take the email out and deploy.

## 7. Show up in Google

1. Open search.google.com/search-console and add a property. Choose **URL prefix** and enter your full site address.
2. Pick **HTML tag**. Copy only the code inside `content="..."`.
3. In Render, add it as `GOOGLE_SITE_VERIFICATION`, then deploy the latest commit. Go back and press **Verify**.
4. Open **Sitemaps** and submit `sitemap.xml`.
5. Paste the home page and the main guides into **URL inspection** and press **Request indexing**.

If you buy a domain later, do this again for the new address. New pages people can find need `seo(...)`, private ones need `hidden(...)`, both in `src/lib/seo.ts`. Job examples are in `src/lib/examples.ts`.

## Later changes

Commit and push. Render updates the site by itself.
