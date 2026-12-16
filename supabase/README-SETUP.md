# Taalif NG database (live)

Project: Taalif NG, ID xnptrtdmcpwihyhwvavh, region eu-west-2 (London), organisation FreshNest Cleaning Services.

Applied so far (in order): 00_base.sql, then Phase 1 in four parts (tables, functions and triggers, security policies, hardening). The same SQL is in phase1_setup.sql.

Still to do:
1. Create your account on the website, confirm the email, then in SQL Editor run:
   insert into public.user_roles(user_id, role) select id, 'super_admin' from auth.users where email = 'YOUR_EMAIL';
2. Authentication > URL Configuration: Site URL = https://taalifng.vercel.app
3. Authentication > Providers > Email: enable leaked-password protection.
Never put the database password in the website or GitHub.
