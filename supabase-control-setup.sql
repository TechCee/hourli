-- ============================================================
-- Hourli — Control Panel Setup
-- ============================================================
-- Run this AFTER creating your Supabase auth account.
--
-- Steps:
--   1. Go to /control/login in the app
--   2. Sign in with your email/password
--      (you should get "Access denied" — that's expected)
--   3. Find your user ID by running the query below in
--      the Supabase SQL Editor:
--
--        select id, email from auth.users where email = 'your@email.com';
--
--   4. Copy the UUID from the result and replace
--      'YOUR_USER_ID_HERE' in the INSERT below, then run it.
--   5. Go back to /control/login and sign in — you'll now
--      have full access.
-- ============================================================

-- Grant control panel access to your account:
insert into public.superadmins (user_id)
values ('YOUR_USER_ID_HERE');

-- To verify it worked:
-- select * from public.superadmins;
