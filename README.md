# Learning Systems Administrators Alliance — public website

A one-page static site (Astro). Replaces, for now, the full membership platform in
`~/Documents/assoc-of-lms-admins`, which is kept for later.

- Name, Greenhouse sign-up address and launch flag: `src/lib/site.js`. Until `launched`
  is true the page tells search engines not to list it.
- Page: `src/pages/index.astro`. Styles: `src/styles/site.css`.
- The join form posts to Greenhouse (`/api/signups/<entity id>`) as `waitlist` or `sponsor`. No backend here.
- Run locally: `pnpm install && pnpm dev`.
- Hosting: Vercel, Seedling Software team, project `learning-systems-admins-alliance`.
- Commits use the Seedling GitHub identity (`cleveland-ss`), never a Qwickly address.
