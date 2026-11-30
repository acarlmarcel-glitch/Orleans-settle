# Optional Supabase sync

Sync is off unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are supplied at build time. Use an existing project and run `supabase.sql` manually. The anon key is public by design and is safe only while row-level security is enabled. Never put a service-role key in this app. Free projects can pause after inactivity, so the device copy is always the source of truth. To share one copy, both adults sign in with the same account.
