-- Bagsy · 1 Dec 2026 (c): agreeing the split, and "set up in your bank".
-- Safe to run more than once.

-- who has agreed the split, and to which version of it: { "<user id>": { "at": "...", "sig": "..." } }
alter table public.trips add column if not exists agreed jsonb;

-- when someone said their standing order (or pot transfer) is set up in their bank
alter table public.parts add column if not exists bank_set_at timestamptz;

-- make the API see the new columns straight away
notify pgrst, 'reload schema';
