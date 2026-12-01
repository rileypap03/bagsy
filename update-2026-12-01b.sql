-- Bagsy update, 1 Dec 2026 (part 2): your own order for what a payment covers first.
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run more than once.
-- cover_order: 0 = filled first, 1 = next… Empty means the default (bookings first, then by date).
alter table public.parts add column if not exists cover_order int;
