-- Bagsy update, 1 Dec 2026: staggered booking payments and planned one-offs.
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run more than once. Nothing to fill in.
-- Adds two optional columns to parts. Nothing existing changes.

-- payments before the final one, in order: [{"amount":150,"due":"2027-01-20"}, {"amount":400,"due":"2027-02-01"}]
-- (the rest of the cost is due on the part's own date)
alter table public.parts add column if not exists instalments jsonb;

-- one-offs a person is planning to put in, e.g. a bonus: [{"amount":300,"date":"2027-03-31"}]
-- stored on each of that person's parts in the trip, like their regular payment
alter table public.parts add column if not exists oneoffs jsonb;
