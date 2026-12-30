# LSAA Weekly — how each issue is made

One issue a week, sent on **Wednesday**. Claude drafts on Monday, the owner reviews on Tuesday,
and the **owner presses Send** in the Greenhouse Mac app. Nothing is sent without the owner.

## Monday: Claude drafts (in a Claude Code session; no paid Claude API)
1. Copy the last issue to `newsletter/issues/<next Wednesday's date>.md`. Bump `number` and keep `published: false`.
2. Read the sources for anything new since the last issue:
   - **Canvas:** https://community.instructure.com/en/categories/canvas-release-notes. Release notes are monthly; deploys are on the 2nd and 4th Fridays.
   - **Blackboard:** https://help.anthology.com/blackboard/administrator/en/whats-new.html. Monthly; each release reaches Test and Stage 3–4 weeks before production.
   - **D2L Brightspace:** https://community.d2l.com/brightspace/kb/categories/35-release-notes. Monthly; check for items marked "Updated".
   - **Moodle:** https://moodledev.io/general/releases. moodle.org blocks automated tools.
   - **Schoology:** https://uc.powerschool-docs.com/en/schoology/latest/ (the release notes page for the year).
   - **Also:** status.instructure.com and status.blackboard.com for incidents worth knowing about.
3. Write the issue in this order:
   - **This week in your LMS:** one `###` per platform, 1–3 items each.
   - **Coming up.**
   - **One tip.**
4. Check the draft before handing it over:
   - Every item is **in our own words**, never copied text, and links to the vendor's page.
   - Every item says when the change reaches production, and whether admins need to act.
   - No rumors or opinions about vendors.
   - No jobs section until the job board exists.
   - **Nothing about Qwickly or its competitors**, until the lawyer says how to handle it.
   - Sponsored content, when there is any, is labeled "Sponsored", and the sponsor never sees the list.
   - Plain Markdown only (no HTML). Links are full `https://` addresses.
5. Run `pnpm newsletter <date>`. It checks the issue and writes `newsletter/out/<date>.json`, plus a `.html` to look at.
6. Tell the owner the draft is ready, with a list of what was checked.

## Tuesday: the owner reviews (about 20–30 minutes)
- Read `newsletter/out/<date>.html`, or the draft at `/newsletter/<date>` when the site runs locally.
- Ask for changes. Claude edits the `.md` and runs `pnpm newsletter <date>` again.

## Wednesday: the owner sends (about 5 minutes)
1. In the Greenhouse Mac app, import `newsletter/out/<date>.json`.
2. Send a test to yourself and read it. Any edit after the test means testing again.
3. Press Send.
4. After it's sent: set `published: true` in the issue's `.md`, commit and push. The issue then appears in the archive on the site.

## Rules the email has to meet (Greenhouse checks these too)
- The html and text both contain `{{unsubscribe_url}}` and `{{postal_address}}`. The template adds them.
- The html stays under about 100 KB. Gmail cuts off longer emails.
- No scripts, forms or tracking images. There's no open or click tracking.
