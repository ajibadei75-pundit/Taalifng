# Deploying Taalif NG

## Package
`taalifng-vercel-ready.zip` is the website (index.html at the top level). The database lives in Supabase project `xnptrtdmcpwihyhwvavh`.

## Steps
1. Unzip the package.
2. In GitHub repo `Taalifng`, replace the existing files with the unzipped contents, so index.html sits at the top level. Commit to main. Vercel redeploys.
3. Supabase, Authentication > URL Configuration: Site URL `https://taalifng.vercel.app`. Redirect URL the same.
4. Supabase, Authentication > Providers > Email: turn on leaked-password protection.
5. Sign up on the site, confirm the email, then in Supabase SQL Editor run:
   insert into public.user_roles(user_id, role) select id, 'super_admin' from auth.users where email = 'YOUR_EMAIL';

## Checks after deploy
- Sign up as a student, complete My profile, refresh: data persists.
- Open Education budget, enter figures, calculate.
- Sign in as administrator: Funder readiness and Site content load.

## Known limits
- Older programme, grant, resource, gallery and assignment features are not in this database yet. They show empty states in live mode.
- Budget figures are saved in the browser only.
- Keep js/config.js pointing at the live project; never add secret keys.

## Added in this release
- Assessment (8 dimensions, 27 items), results saved to assessment_results when signed in.
- Course Compass, Course Match and Job Compass (careers, search, field filter) with Skill Match per course.
- CBT practice: timed, question map, review, topic results, saved to cbt_attempts when signed in. Practice items are written for Taalif, not official papers.
- Resources table extended with kind (Video, PDF, File, Article, Template, Course) and a URL.
- Languages: English, Hausa and Yoruba switcher. Hausa and Yoruba text covers navigation and the Start Here section; have a native speaker review it before launch.
- Light and dark themes meet WCAG AA contrast (4.5:1 for text).
- Reminders: visitors turn on browser notifications; a new announcement triggers one. Background push needs a push server and VAPID keys (not yet connected).

## Database
Applied to project xnptrtdmcpwihyhwvavh: phase2_assessment_cbt_resources and resources_compat_columns. Access rules were tested: students see only their own results, visitors see only published resources.

## Still to do
- Translate the rest of the site (programmes, policies, portal) with a native reviewer.
- Server-side CBT timer (current timer runs in the browser).
- Background push via a server.

## Release: programmes, admin tools, bulk questions, backups, welcome
Database (project xnptrtdmcpwihyhwvavh), applied and tested:
- events and registrations with a seat counter. Full programmes are closed automatically; removing a registration reopens a seat; the same email cannot register twice.
- cbt_questions (question bank). Students see published questions; administrators manage all of them.
- Fixed: visitors could hit a permission error on the programmes list. Now visitors see only open programmes.

Edge function: admin-create-user (deployed, JWT required). Administrators create accounts with a temporary password; only super administrators can create administrators. The service key stays inside the function. Test it once after deploying: create a test account, sign in with the temporary password, and confirm you're asked to set a new password.

Admin pages added: CBT question bank (search, filter, add, edit, publish or archive, bulk CSV import with preview and row-level errors), Create accounts, Backup and export (CSV exports and a written backup plan).

Welcome: a short animated introduction on the first visit, skippable and shown once per browser.

Security note: five admin functions are callable by signed-in users, and each one checks the caller's role inside the database, so non-admins are refused.

Backups: the free plan has no automatic daily backups. Export the question bank and registrations weekly from Backup and export, and keep a full copy with pg_dump. Upgrading to Pro adds automatic backups.

## Release: results finder, resources, CBT timing, school directory
- Course finder (homepage and learner portal): enter WAEC/NECO/NABTEB grades, JAMB score and state. Credits (A1 to C6) are checked for every required subject, giving courses you qualify for, courses one subject away, and schools.
- Schools: shown only when an administrator has added them, checked them and recorded the source (Admin > School directory). The directory starts empty by design.
- Student Resources page: search and filter by type (Video, PDF, File, Article, Template, Course, Guide).
- Admin > CBT timing: set minutes per question and questions per test for each subject. Students see the time when they start.
- Database (xnptrtdmcpwihyhwvavh): cbt_settings and institutions tables, tested. Visitors see only verified schools.

Not included: AI-generated advice (needs a server key), salary ranges and student reviews (need verified sources and consent), and school data (needs verification by an administrator).

## Release: AI guidance (needs your key)
- Edge function ai-advisor is deployed. It is inactive until you add three secrets in Supabase (Edge Functions > Secrets): AI_PROVIDER, AI_API_KEY, AI_MODEL. See RESEARCH.md section 3.
- Buttons: "Explain this course with AI" (Course Match and Compass) and "Get AI advice on these results" (course finder). Students must sign in. Each student gets 10 AI requests per day.
- Privacy: only grades, interests, course data and the state preference are sent. No names, emails or phone numbers.
- Output is labelled as AI-generated guidance and asks students to confirm facts with JAMB or the institution.

## Checks run before this release
- Database security check: clean apart from the five admin functions that are callable by signed-in users (each checks the caller's role).
- Database performance: overlapping read rules merged, so each query checks one rule set. Unused-index notes are informational for a new app.
- Access rules re-tested after the merge: students see only their own grades and profile, and only published questions.
- Package scan: no service keys or live secret keys in the files (the only key in the site is the publishable key).
- Unit tests: budget, assessment, bulk import, finder (all pass). Browser tests: navigation, profile, budget, assessment, CBT, finder, language, AI button payload (all pass).

## Design system release
- One type system: Plus Jakarta Sans for headings and buttons, Inter for body text. Fraunces and Manrope removed.
- One icon set (24px grid, 2px stroke) for theme, arrows, back-to-top and checkmarks. Text symbols removed.
- A final design layer (css/system.css) sets the spacing scale, corner radii, button heights and focus rings.
- Logo used consistently in the header, footer and welcome screen.
- Checked: no horizontal overflow and no errors on desktop, phone and dark theme.

## Redesign (colour, header, layout)
- Palette: deep teal, warm gold and ivory, with light and dark themes. Contrast checked for text and buttons.
- Header: five main links (Programmes, Assessment, Course Match, Careers, Resources) and a More menu for the rest. Log in is one button. Below 1380px the links move into the menu.
- Fit checked at 1920, 1366, 1280, 390 (phone) and dark theme: no horizontal scroll, no page errors.
- Redeploy: the live site still shows the earlier build. Upload this zip to see the new design.

## Course Compass v2
- Search any course, career or skill. Filter by field. Tabs for overview, subjects, skills, roadmap and careers. Compare up to three courses.
- Tech skills and a 12-month roadmap for each field, using free resources (Khan Academy, freeCodeCamp, Google Digital Garage, Microsoft Learn, Kaggle Learn, Harvard CS50, MDN, Elements of AI). Check each resource page before sending students.
- Courses not in the list: "Get an unverified AI overview" (marked unverified) or "Request this course". Requests are saved to course_requests. An admin page for reviewing requests is not built yet.
- Database: course_requests table added, anyone can submit, only administrators can read.

## Page navigation
- The public site is organised into four pages: Home, Learn, Support and About. A bar under the header has page buttons, previous and next buttons, a page counter and a progress line. Arrow keys work on the page buttons, and Alt+Left and Alt+Right move between pages.
- Links and deep links (for example #compass or #contact) open the right page and scroll to the section. Sections without content stay hidden.
- Checked on desktop and phone: page switching, links, empty sections, no horizontal overflow, no errors.
