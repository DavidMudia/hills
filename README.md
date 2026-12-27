# HILLS Trading and Co.

React, TypeScript, Vite, and Tailwind CSS site. The production build pre-renders the React page into `dist/index.html`, emits the client bundle and branded social image, and generates `robots.txt` plus a domain-based sitemap when configured.

## Local development

```powershell
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

`npm run dev` serves the Vite UI only. To exercise the Vercel serverless API locally, use the Vercel CLI with this project linked and configured, then run `vercel dev`. Without email configuration, the API intentionally returns `503` and the form shows an error rather than a false success.

## Configuration

Copy `.env.example` to `.env` for local values. `VITE_*` variables are public and embedded at build time; never put secrets in them.

Set `VITE_SITE_URL` to the final HTTPS origin (for example `https://www.your-real-domain.tld`, with no path). With that value, the production build emits the canonical URL, absolute social image metadata, JSON-LD URLs, and `sitemap.xml`. Without a site URL, it omits domain-specific metadata and the sitemap. A Vercel production build without a site URL is marked `noindex`; preview builds are also `noindex`.

The enquiry endpoint is `POST /api/enquiries`. In Vercel Project Settings → Environment Variables, configure server-only:

- `RESEND_API_KEY`: Resend API key.
- `ENQUIRY_TO_EMAIL`: the confirmed address that receives quotation enquiries.
- `RESEND_FROM_EMAIL`: a sender identity verified in the Resend account.

For the public contact card and Organization data, optionally set the matching `VITE_COMPANY_*` values and social profile URLs in `.env.example`. The public company email may be different from the server-side recipient.

The API uses a per-function-instance in-memory rate limit, a honeypot, same-origin checks, and Resend idempotency keys. Serverless instances do not share in-memory rate-limit state; configure Vercel Firewall or a shared rate-limit service if distributed enforcement is required.

## Vercel

Import the project into Vercel with the repository root as the project root. Vercel uses `vercel.json`, runs `npm run build`, serves `dist`, and deploys `api/enquiries.ts` as a Node function. Add the environment variables above before enabling production enquiries. Add `VITE_SITE_URL` for the production domain, then redeploy so the canonical URL, sitemap, robots sitemap directive, and absolute social image URLs are correct.

The eight site photographs are local WebP files sourced from Pexels. Pexels' published license permits commercial website use without attribution; check depicted marks or property for any separate restrictions. Manrope is loaded from Google Fonts.
