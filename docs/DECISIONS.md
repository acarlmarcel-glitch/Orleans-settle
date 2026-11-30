# Decisions

- The app uses one compact React application with route-level pages and reusable UI helpers. This keeps the offline bundle small.
- The home budget is stored as `homeBudgetMonthly` in settings because the scoring formula requires it; its default is CA$3,000.
- Optional Supabase code is present but no sync interface is shown without both environment variables. Local data remains authoritative.
- Custom item CSV import and French translation remain stretch goals. Print styles and second-hand offer flags are included.
- Lease facts are stored as a small local object alongside the required state. No address, name, or income is seeded.
- Destructive item deletion is limited to custom items. Seed items are archived and restorable.
