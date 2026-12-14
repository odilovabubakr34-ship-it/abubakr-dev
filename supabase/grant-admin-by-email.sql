-- Run this AFTER creating the user in Supabase Dashboard > Authentication > Users.
-- Replace the email below with the exact email used on the admin login screen.
-- This grants admin access; it does NOT create or change the user's password.

insert into public.admins (user_id)
select id
from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL@example.com')
on conflict (user_id) do nothing;

-- Verify that the account has admin access:
select u.id, u.email, a.created_at as admin_added_at
from auth.users u
join public.admins a on a.user_id = u.id
where lower(u.email) = lower('YOUR_ADMIN_EMAIL@example.com');
