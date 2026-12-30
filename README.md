# Learning Systems Administrators Alliance — public website

A small static site (Astro). Replaces, for now, the full membership platform in
`~/Documents/assoc-of-lms-admins`, which is kept only as a guide.

## Where things live
- Name, Greenhouse sign-up address, contact email, policy date and launch flag: `src/lib/site.js`.
  The fixed answer lists for the form (roles, LMS, kind of school) are there too.
- Shared look (head, header, footer): `src/layouts/Base.astro`. Every page uses it.
  Styles: `src/styles/site.css`.
- Pages: `src/pages/index.astro` (home), `privacy.astro`, `terms.astro`.
- Sign-up form: `src/components/JoinForm.astro`.

## The sign-up form
Posts JSON from the visitor's browser to Greenhouse (`/api/signups/<entity id>`). There's no backend here.
- `kind`: `waitlist` (joining), `sponsor` or `contact` (a question). Only `email` is required.
  A question also needs a `message`.
- Members: `name`, `role` (from the fixed list), `organization` (school name), and
  `answers: { lms, school_type }`. Always send the exact wording from `src/lib/site.js`.
- Sponsors: `name`, `organization` (company), `message`.
- `website` is a hidden honeypot. `page` is the address the form was sent from.

## Before launch
- **Privacy and Terms are plain-language templates.** A CPA or lawyer must review them,
  and add what they need, such as which state's law applies and the company name once the LLC exists.
- Set `contactEmail` once LSAA has an email address. The policies then show it instead of the form.
- Point the domain at the Vercel project, then set `launched: true`. That lists the site on search
  engines and removes the "draft" note from the policies.

## Running and hosting
- Run locally: `pnpm install && pnpm dev`.
- Hosting: Vercel, Seedling Software team, project `learning-systems-admins-alliance`. Pushes to `main` deploy.
- Commits use the Seedling GitHub identity (`cleveland-ss`), never a Qwickly address.
