# ABUBAKR.DEV — Admin login setup

The admin password is not a constant in this project. Supabase Auth owns the email/password credentials. The `public.admins` table only decides which authenticated user may enter the dashboard; its `user_id` column must contain the Auth user's UUID, never a password.

## A. Connect the project to Supabase

1. Copy `.env.example` to `.env.local` in the same folder as `package.json`.
2. Fill in `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or (for older projects) `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Do not use a `service_role` or secret key.
4. Stop the server with `Ctrl+C`, then run `npm run dev` again.

## B. Create the admin account

1. Supabase Dashboard → Authentication → Users → Add user.
2. Set the admin email and password there. Confirm the user in the dashboard if email confirmation is enabled.
3. In `supabase/grant-admin-by-email.sql`, replace both occurrences of `YOUR_ADMIN_EMAIL@example.com` with the same email.
4. Run that SQL in Supabase SQL Editor. Confirm that the final query returns the user.

Before granting admin access, make sure the main `supabase/schema.sql` has already been run.

## C. Login

Open `http://localhost:3000/admin/login` and use that Supabase email/password.

The login page now distinguishes these cases:
- Missing Supabase URL/key: configure `.env.local`.
- Wrong email/password: change/reset the password in Supabase Authentication → Users.
- Valid credentials but no admin access: run `supabase/grant-admin-by-email.sql`.
- Missing admins table: run `supabase/schema.sql`.

No default admin password is embedded in the code. This is intentional: a hard-coded password would be unsafe and would not authenticate against your Supabase project.
