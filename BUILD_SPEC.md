# Orléans Settle: Build Specification

> **Instructions to the coding agent (Codex or Claude Code):**
> Build the complete application described here, end to end, in this repository.
> **Do not ask the owner any questions.** Every decision is made below. Where something is not specified, choose the simplest option that satisfies the requirements, write the choice in `docs/DECISIONS.md`, and continue.
> Work in the order given in section 14. Run the verification commands in section 15 before declaring the work done.

---

## 1. Purpose

A family of five is moving to Orléans (Ottawa), Ontario, Canada. The father is already there; his wife and three children (ages 12, 9 and 9) arrive around December 24, 2026. The father is buying and arranging everything needed to settle in.

The app helps him make better spending decisions and track progress:

- One checklist of everything needed: housing and lease, utilities, appliances, furniture, bedding, kitchenware, cleaning products, groceries, winter clothing, school, tech, safety, transport, paperwork.
- Every item has a **priority** (Critical, High, Medium, Optional) and a **timing** (before arrival, first week, first month, later).
- He can record planned cost, actual cost, store, status and notes, and see progress and money on a dashboard.
- He can compare rental homes with a weighted score and a lease checklist.
- It works on phone, tablet and laptop, offline, and **saves his progress automatically** on the device.

**Owner-facing language:** English UI by default. French UI is a stretch goal (section 13).
**Currency:** Canadian dollars (CAD). **Sales tax:** Ontario HST 13%, configurable.

## 2. Hard constraints

1. **No database and no server required.** The core app is a static single-page application. All data lives in the browser (`localStorage`) and can be exported and imported as a JSON file.
2. **Do not create a new Supabase project.** The owner's free Supabase plan is full. Supabase is an *optional* sync feature only (section 12), disabled unless environment variables are set. The app must be fully functional without it.
3. **No analytics, no trackers, no third-party network calls at runtime** except the optional Supabase sync. Fonts must be self-hosted or system fonts.
4. **No personal data in the repository.** The seed data contains only generic items. The owner's address, names and income must never be committed.
5. **Free hosting:** deploy to GitHub Pages with GitHub Actions (section 11).
6. Must work offline after the first load (PWA).

## 3. Tech stack (fixed)

| Concern | Choice |
|---|---|
| Build | Vite 5, TypeScript (strict) |
| UI | React 18, React Router (`HashRouter`, so GitHub Pages never returns 404) |
| State | Zustand with `persist` middleware to `localStorage` |
| Styling | Tailwind CSS 3 with CSS variables for light and dark themes |
| Charts | Hand-written SVG and CSS bars. No chart library. |
| PWA | `vite-plugin-pwa` (manifest, service worker, icons) |
| Tests | Vitest and React Testing Library. One Playwright smoke test is optional. |
| Lint and format | ESLint and Prettier |
| Package manager | npm |

Pin dependency versions in `package-lock.json`.

## 4. Repository layout

```
orleans-settle/
  BUILD_SPEC.md              (this file)
  README.md                  (how to run, deploy, back up data)
  docs/DECISIONS.md
  index.html
  package.json
  vite.config.ts             (base from env VITE_BASE, default "/orleans-settle/")
  tailwind.config.ts
  public/icons/              (192, 512 PNG generated from an SVG; simple house-and-checkmark mark)
  src/
    main.tsx
    App.tsx
    routes.tsx
    store/useStore.ts        (Zustand store and actions)
    store/schema.ts          (types, version, migrations)
    data/seed.csv            (from section 8; the single source of seed data)
    data/seed.ts             (parses seed.csv at build time with a Vite ?raw import)
    lib/money.ts             (tax, totals, formatting)
    lib/budgetPlanner.ts     (section 7.5)
    lib/homeScore.ts         (section 7.6)
    lib/exportImport.ts      (JSON, CSV)
    lib/supabaseSync.ts      (optional, section 12)
    components/              (Layout, NavBar, PriorityBadge, StatusSelect, ItemRow, ItemDrawer, Money, ProgressBar, EmptyState, Toast, ConfirmDialog)
    pages/                   (Dashboard, Items, NextToBuy, Homes, Lease, Budget, Settings)
    styles/index.css
  .github/workflows/deploy.yml
  tests/                     (unit tests for lib/*, store, import/export)
```

## 5. Data model

```ts
export type Priority = 'P1' | 'P2' | 'P3' | 'P4';
// P1 = Critical, P2 = High, P3 = Medium, P4 = Optional ("Good to have")

export type When = 'ARRIVAL' | 'WEEK1' | 'MONTH1' | 'LATER';
// ARRIVAL = before the family lands (about Dec 24); WEEK1 = first week; MONTH1 = first month; LATER = after

export type Status = 'todo' | 'researching' | 'ordered' | 'purchased' | 'skipped';
export type Recurring = 'once' | 'monthly' | 'yearly';
export type CategoryId =
  'HOUSE'|'UTIL'|'APPL'|'FURN'|'BED'|'KITCH'|'CLEAN'|'BATH'|'FOOD'|
  'WINTER'|'SCHOOL'|'TECH'|'SAFE'|'TRANS'|'ADMIN';

export interface Offer { id: string; store: string; unitPrice: number; url?: string; note?: string; used?: boolean }

export interface Item {
  id: string;                 // seed items keep their seed id; custom items get "c-<nanoid>"
  category: CategoryId;
  name: string;
  priority: Priority;
  when: When;
  qty: number;                // quantity needed
  unitCost: number;           // planned unit cost BEFORE tax (CAD)
  recurring: Recurring;
  status: Status;
  qtyBought: number;          // 0..qty (supports partial purchases)
  actualUnitCost?: number;    // BEFORE tax, set when bought
  taxExempt?: boolean;        // true for groceries, rent, utilities (no HST added by the app)
  store?: string;
  purchasedOn?: string;       // ISO date
  offers: Offer[];            // price comparison, max 5
  notes?: string;
  custom: boolean;            // true if created by the user
  archived?: boolean;
}

export interface CategoryBudget { category: CategoryId; budget: number }   // one-time budget only

export interface Settings {
  totalOneTimeBudget: number;       // default 12000
  monthlyBudget: number;            // default 5000
  taxRate: number;                  // default 0.13
  cashAvailableNow: number;         // used by Next-to-Buy planner, default 3000
  categoryBudgets: CategoryBudget[];
  theme: 'system' | 'light' | 'dark';
  lang: 'en' | 'fr';
}

export interface Home {
  id: string; label: string;            // e.g. "Townhouse on Street X" (local only)
  type: 'townhouse'|'semi'|'detached'|'condo'|'apartment';
  rent: number; beds: number; baths: number;
  basement: 'none'|'unfinished'|'finished';
  parking: number;                      // spaces
  laundry: 'in-unit'|'hookup'|'none';
  heating: 'gas'|'electric'|'heat-pump'|'other';
  utilitiesIncluded: { hydro: boolean; gas: boolean; water: boolean; internet: boolean };
  estUtilitiesMonthly: number;          // user estimate for the utilities NOT included
  minutesToSchool: number;
  schoolBusRoute: boolean;
  leaseMonths: number;
  moveInDate?: string;
  condition: 1|2|3|4|5;                 // 5 = excellent
  landlordTrust: 1|2|3|4|5;
  notes?: string; pros?: string; cons?: string;
  visitedOn?: string;
}

export interface LeaseCheck { id: string; text: string; done: boolean; custom: boolean }

export interface AppState {
  version: number;           // schema version, start at 1
  items: Item[];
  homes: Home[];
  leaseChecks: LeaseCheck[];
  weights: HomeWeights;      // section 7.6
  settings: Settings;
  updatedAt: string;         // ISO timestamp, set on every change
}
```

Persistence rules:
- Storage key: `orleans-settle:v1`. Every change is saved automatically (Zustand `persist`). Show "Saved on this device at HH:MM" in the footer.
- `schema.ts` exports `CURRENT_VERSION` and a `migrate(old)` function. Unknown newer versions are refused with a clear message and never overwrite data.
- First launch loads the seed (section 8) into `items` and the lease checklist (section 9) into `leaseChecks`.
- "Reset to defaults" in Settings requires a confirm dialog that says it deletes all saved progress, and offers to download a backup first.

## 6. Money rules (`lib/money.ts`, covered by unit tests)

- Tax: `lineBeforeTax = qty * unitCost`. If `taxExempt` is false and category is not `FOOD`/`UTIL`, `lineWithTax = lineBeforeTax * (1 + taxRate)`. Otherwise `lineWithTax = lineBeforeTax`. Default `taxExempt = true` for `FOOD`, `UTIL`, and the items whose name contains "rent" in category `HOUSE`.
- **Planned** = sum of `qty * unitCost` (with tax rule) over non-skipped, non-archived items.
- **Spent** = sum of `qtyBought * (actualUnitCost ?? unitCost)` (with tax rule) for items with `status` of `purchased`, plus partial purchases for `ordered`.
- **Remaining** = Planned minus Spent, never below 0 per item.
- One-time items (`recurring = 'once'`) feed the **one-time budget**. Monthly items feed the **monthly budget**, yearly items count as `cost/12` monthly.
- Round only for display. Format as `CA$1,234.56` using `Intl.NumberFormat('en-CA', {style:'currency', currency:'CAD'})`.
- A status change to `purchased` sets `qtyBought = qty` and `purchasedOn = today` if empty. A change back to another status leaves `qtyBought` unchanged.

## 7. Screens and behaviour

Navigation: bottom tab bar on phones, left sidebar from 768px up. Tabs: **Dashboard, Items, Next to buy, Homes, Lease, Budget, Settings**. Touch targets are at least 44px. All text meets WCAG AA contrast in both themes. All controls are keyboard operable with visible focus.

### 7.1 Dashboard
- Overall progress: purchased items divided by non-skipped items, as a ring and a percentage.
- Four **priority cards** (Critical, High, Medium, Optional), each with `done/total`, a bar and money left. Tapping a card opens Items filtered to that priority.
- **Money panel:** one-time budget vs planned vs spent vs remaining, and monthly budget vs recurring planned. Show a warning chip if planned exceeds budget.
- **Timeline panel:** the four `When` groups with counts remaining, with the arrival countdown ("N days to December 24, 2026").
- **Category bars:** each category planned vs spent.
- **"Do this next":** top 5 unfinished items by priority then timing.
- No charts libraries; build with SVG and CSS.

### 7.2 Items (main checklist)
- Grouped by category (collapsible) or flat list (toggle). Search box. Filters: priority, when, status, category, "not purchased", "over estimate". Sort: priority (default), when, cost, name.
- Row shows: checkbox (marks purchased), name, priority badge (colour plus text label, never colour alone), when chip, qty, planned total, actual total if bought.
- Tapping a row opens an **Item drawer** with every field editable, the offers table (add up to 5 stores; the lowest price is highlighted and its saving vs planned is shown), a "Used / second-hand OK" flag per offer, and a notes box.
- "Add item" creates a custom item. Custom items can be deleted; seed items can only be archived (and unarchived in Settings).
- Bulk actions: select several rows and set priority, when, or status.
- Everything edits in place and saves automatically.

### 7.3 Next to buy
- Input: "Money I can spend now" (defaults to `settings.cashAvailableNow`, editable here).
- Output (from `lib/budgetPlanner.ts`): an ordered shopping list of unfinished one-time items sorted by priority (P1 to P4), then `when`, then cost ascending, adding items while the running total fits the money entered. Show the running total, the money left, and a separate "Can't afford yet" list in the same order.
- Each row can be checked off from here. Skipped and archived items are excluded.

### 7.4 Budget
- Set total one-time budget, monthly budget, and one-time budget per category.
- Table: category, budget, planned, spent, difference, with red or green text **plus** an icon and the words "Over" or "Under".
- A "Cost of living per month" panel sums recurring items (rent, utilities, groceries, phone, internet, insurance) and shows the monthly total against the monthly budget.

### 7.5 Budget planner logic
`planPurchases(items, cash, taxRate)` returns `{ buy: Item[], later: Item[], total: number, left: number }`. Stable sort; items with unit cost 0 always go into `buy`. Unit tested with at least five cases including an exact-fit and an empty list.

### 7.6 Homes (rental comparison)
- Add and edit homes with the fields in the `Home` model. A home card shows total monthly cost (`rent + estUtilitiesMonthly`) and a 0 to 100 **score**.
- Weights (editable, sum shown, defaults): rent affordability 25, bedrooms and bathrooms fit 15, basement 10, school proximity and bus 20, utilities and total cost 10, condition 10, landlord trust 10.
- Scoring in `lib/homeScore.ts`:
  - Rent affordability: 100 if total monthly cost is at or below `homeBudgetMonthly` (setting, default 3000), falling linearly to 0 at 150% of it.
  - Fit: 100 if `beds >= 3` and `baths >= 2`, 60 if one of the two is met, else 20.
  - Basement: finished 100, unfinished 60, none 0.
  - School: 100 at 10 minutes or less, 0 at 45 minutes or more, linear between; add 10 (capped at 100) if a school bus route exists.
  - Utilities: 100 if all four utilities included, minus 25 per missing utility, minimum 0.
  - Condition and landlord trust: `(value - 1) / 4 * 100`.
  - Final score: weighted average rounded to an integer.
- Compare view: select up to 3 homes, side-by-side table with the best value in each row highlighted by bold text and an icon.
- Addresses are free text and stay local. Never send them anywhere.

### 7.7 Lease
- Checklist from section 9 (editable, add custom lines, tick done). Progress bar.
- A "Lease facts" notes area (rent, due date, term, included services, renewal terms) saved locally.
- A short static "Know your rights" panel with these points, each tagged *"Verify with the Landlord and Tenant Board before relying on this"* and a plain-text link to `tribunalsontario.ca/ltb`:
  Ontario residential leases normally use the province's standard lease form; landlords may ask for a last month's rent deposit but not a damage or security deposit; ask for written receipts; rent increases are limited and must follow notice rules.

### 7.8 Settings
- Budgets, tax rate, theme, cash available, language toggle (English only until section 13 is done).
- **Backup:** "Download backup (JSON)", "Restore from file" (validates schema and version, shows a preview of counts, requires confirmation), "Export items to CSV" (all columns).
- Show "Last saved", item counts, and app version.
- Optional Supabase sync card (section 12); hidden when env vars are absent.
- Archived items list with restore.

## 8. Seed data

Create `src/data/seed.csv` containing **exactly** the CSV below (header row included). All costs are **planning placeholders in CAD before tax**, not quotes; the owner will overwrite them. `unit_cost` is per unit. Parse with a small hand-written CSV parser that supports no quoted fields (no commas appear inside fields). `qty_bought`, `status`, `offers` start empty or `todo`.

Rules for seed parsing: `recurring` values are `once` or `monthly`. Items in categories `FOOD`, `UTIL`, and the "rent" lines in `HOUSE` default to `taxExempt = true`.

```csv
id,category,priority,when,qty,unit_cost,recurring,name,notes
H01,HOUSE,P1,ARRIVAL,1,0,once,Define must-haves and walk-away limits,3 bedrooms; 2 baths; basement; near school and bus; maximum rent
H02,HOUSE,P1,ARRIVAL,3,0,once,View and score at least 3 homes,Use the Homes comparison tool
H03,HOUSE,P1,ARRIVAL,1,0,once,Verify the listing and the landlord are real,Never send money before seeing the home in person
H04,HOUSE,P1,ARRIVAL,1,0,once,Prepare rental application package,ID; PR documents; employment letter; recent pay proof; references
H05,HOUSE,P1,ARRIVAL,1,0,once,Read the full lease before signing,Check term; rent due date; included services; renewal; subletting
H06,HOUSE,P1,ARRIVAL,1,2800,monthly,Monthly rent,Placeholder; replace with real rent
H07,HOUSE,P1,ARRIVAL,1,2800,once,Last month's rent deposit,Landlords may ask for last month's rent only; get a written receipt
H08,HOUSE,P1,ARRIVAL,1,0,once,Move-in inspection with dated photos,Photograph every room; send to landlord by email
H09,HOUSE,P1,ARRIVAL,1,0,once,Confirm which appliances are included,Fridge; stove; dishwasher; washer; dryer
H10,HOUSE,P1,ARRIVAL,1,35,monthly,Tenant insurance,Often required by landlords; get quotes from 3 insurers
H11,HOUSE,P1,ARRIVAL,1,0,once,Confirm lease start date matches the family's arrival,Target on or before December 24
H12,HOUSE,P2,WEEK1,1,0,once,Agree who handles snow clearing; lawn and garbage,Write it in the lease or by email
H13,HOUSE,P2,WEEK1,1,0,once,Get landlord's agreed repairs in writing before move-in,Dated email is enough
H14,HOUSE,P2,ARRIVAL,1,400,once,Moving and transport of belongings,Truck rental or movers; keep receipts
H15,HOUSE,P3,WEEK1,1,0,once,Confirm parking spaces and visitor parking,
H16,HOUSE,P3,WEEK1,2,15,once,Spare keys and fobs,
U01,UTIL,P1,ARRIVAL,1,160,monthly,Electricity account (Hydro Ottawa),Open account before move-in date
U02,UTIL,P1,ARRIVAL,1,130,monthly,Natural gas account (Enbridge) if gas heat,Winter bills are higher; confirm heating type
U03,UTIL,P2,WEEK1,1,70,monthly,Water and sewer (City of Ottawa) if billed to tenant,Confirm with landlord
U04,UTIL,P1,ARRIVAL,1,80,monthly,Home internet,Book installation early; remote work depends on it
U05,UTIL,P1,ARRIVAL,1,100,monthly,Mobile plans for two adults,
U06,UTIL,P3,MONTH1,1,30,monthly,Water heater rental fee if applicable,Ask who pays and the contract end date
U07,UTIL,P3,WEEK1,1,0,once,Learn garbage; recycling and green bin schedule,City of Ottawa calendar
A01,APPL,P1,ARRIVAL,1,900,once,Refrigerator (skip if included),Used is fine if clean and cold
A02,APPL,P1,ARRIVAL,1,700,once,Stove and oven (skip if included),
A03,APPL,P1,ARRIVAL,1,700,once,Washing machine (skip if included),
A04,APPL,P1,ARRIVAL,1,700,once,Dryer (skip if included),
A05,APPL,P2,WEEK1,1,120,once,Microwave,
A06,APPL,P3,MONTH1,1,600,once,Dishwasher (only if not included),
A07,APPL,P2,WEEK1,1,250,once,Dehumidifier for basement,Helps against damp
A08,APPL,P3,MONTH1,1,70,once,Humidifier,Dry winter air
A09,APPL,P2,WEEK1,1,200,once,Vacuum cleaner,
A10,APPL,P2,ARRIVAL,1,40,once,Electric kettle,
A11,APPL,P3,MONTH1,1,40,once,Toaster,
A12,APPL,P3,MONTH1,1,60,once,Coffee maker,
A13,APPL,P2,ARRIVAL,1,70,once,Rice cooker,
A14,APPL,P3,MONTH1,1,120,once,Pressure cooker,
A15,APPL,P3,MONTH1,1,70,once,Blender,
A16,APPL,P3,MONTH1,1,60,once,Iron and ironing board,
A17,APPL,P3,MONTH1,1,60,once,Safe space heater with thermostat,Use only if needed
A18,APPL,P4,LATER,1,100,once,Air fryer,
A19,APPL,P4,LATER,1,70,once,Slow cooker,
F01,FURN,P1,ARRIVAL,1,1100,once,Parents' bed frame and mattress,
F02,FURN,P1,ARRIVAL,3,450,once,Children's beds and mattresses,Bunk bed can fit two children
F03,FURN,P1,ARRIVAL,2,35,once,Shoe rack and boot tray for the entry,Winter slush
F04,FURN,P2,WEEK1,3,250,once,Dresser or storage for bedrooms,
F05,FURN,P2,WEEK1,1,900,once,Sofa or living room seating,Used is fine
F06,FURN,P2,WEEK1,1,600,once,Dining table with 5 chairs,
F07,FURN,P2,WEEK1,3,180,once,Study desks and chairs for homework,
F08,FURN,P2,ARRIVAL,1,300,once,Window blinds or curtains for privacy,Measure windows first
F09,FURN,P2,WEEK1,1,50,once,Coat hooks or rack,
F10,FURN,P3,MONTH1,4,80,once,Nightstands,
F11,FURN,P3,MONTH1,1,450,once,Television and stand,
F12,FURN,P3,MONTH1,2,100,once,Bookshelves,
F13,FURN,P3,MONTH1,1,500,once,Basement family area furniture,
F14,FURN,P3,MONTH1,1,150,once,Storage bins and shelves,
F15,FURN,P4,LATER,3,120,once,Area rugs,
F16,FURN,P4,LATER,2,100,once,Coffee table and side tables,
F17,FURN,P4,LATER,1,100,once,Wall decor and frames,
B01,BED,P1,ARRIVAL,10,35,once,Sheet sets (2 per person),
B02,BED,P1,ARRIVAL,5,70,once,Warm duvets or comforters,Ontario winters are cold
B03,BED,P1,ARRIVAL,10,15,once,Pillows,
B04,BED,P1,ARRIVAL,5,30,once,Extra warm blankets,
B05,BED,P2,WEEK1,5,30,once,Mattress protectors,
B06,BED,P1,ARRIVAL,10,15,once,Bath towels,
B07,BED,P2,WEEK1,10,6,once,Hand towels and washcloths,
B08,BED,P3,MONTH1,3,20,once,Bath mats,
B09,BED,P1,ARRIVAL,2,25,once,Shower curtain with liner and rings,
B10,BED,P2,WEEK1,3,15,once,Laundry baskets,
B11,BED,P2,WEEK1,1,25,once,Kitchen towels and dishcloths,
K01,KITCH,P1,ARRIVAL,1,180,once,Pots and pans set,
K02,KITCH,P1,ARRIVAL,2,50,once,Plates; bowls and mugs (set of 6),
K03,KITCH,P1,ARRIVAL,1,45,once,Cutlery set,
K04,KITCH,P1,ARRIVAL,1,70,once,Knives and cutting boards,
K05,KITCH,P1,ARRIVAL,1,35,once,Cooking utensils,
K06,KITCH,P1,ARRIVAL,2,35,once,Kitchen trash can and recycling bins,
K07,KITCH,P2,WEEK1,1,45,once,Food storage containers,
K08,KITCH,P2,WEEK1,1,40,once,Colander; can opener; peeler; grater,
K09,KITCH,P2,WEEK1,1,30,once,Dish drying rack,
K10,KITCH,P2,WEEK1,1,70,once,Large cooking pot for family meals,
K11,KITCH,P3,MONTH1,1,50,once,Baking sheets and pans,
K12,KITCH,P3,MONTH1,1,35,once,Mixing bowls and measuring set,
K13,KITCH,P3,MONTH1,1,30,once,Water glasses and pitcher,
C01,CLEAN,P1,ARRIVAL,1,15,once,Dish soap and sponges,
C02,CLEAN,P1,ARRIVAL,1,30,once,Laundry detergent and softener,
C03,CLEAN,P1,ARRIVAL,1,25,once,All-purpose and bathroom cleaner,
C04,CLEAN,P1,ARRIVAL,2,10,once,Toilet cleaner and brush,
C05,CLEAN,P1,ARRIVAL,1,25,once,Broom and dustpan,
C06,CLEAN,P1,ARRIVAL,1,35,once,Mop and bucket,
C07,CLEAN,P1,ARRIVAL,1,25,once,Trash bags (kitchen and large),
C08,CLEAN,P1,ARRIVAL,1,45,once,Paper towels and toilet paper in bulk,
C09,CLEAN,P1,ARRIVAL,1,20,once,Hand soap and sanitizer,
C10,CLEAN,P2,WEEK1,1,20,once,Disinfectant wipes and gloves,
C11,CLEAN,P2,ARRIVAL,1,150,once,Move-in deep clean (supplies or hired),
C12,CLEAN,P3,MONTH1,1,20,once,Glass cleaner and microfiber cloths,
C13,CLEAN,P3,MONTH1,1,15,once,Dishwasher tablets if applicable,
P01,BATH,P1,ARRIVAL,1,40,once,Toothbrushes and toothpaste,
P02,BATH,P1,ARRIVAL,1,40,once,Shampoo; body wash and soap,
P03,BATH,P1,ARRIVAL,1,35,once,First-aid kit,
P04,BATH,P1,ARRIVAL,1,25,once,Thermometer,
P05,BATH,P2,WEEK1,1,60,once,Moisturizer; lip balm and winter skin and hair care,Cold dry air
P06,BATH,P2,WEEK1,1,40,once,Over-the-counter medicines chosen with a pharmacist,Follow the package label or pharmacist advice
P07,BATH,P2,WEEK1,1,30,once,Other personal care supplies,
G01,FOOD,P1,ARRIVAL,1,300,once,First-week grocery shop on arrival,Have food ready the day they land
G02,FOOD,P1,ARRIVAL,1,150,once,Pantry staples: rice; beans; flour; oil; spices,
G03,FOOD,P1,ARRIVAL,1,60,once,Breakfast items: cereal; bread; eggs; milk,
G04,FOOD,P1,ARRIVAL,1,120,once,Proteins: chicken; fish; meat,
G05,FOOD,P1,ARRIVAL,1,70,once,Fresh produce and fruit,
G06,FOOD,P1,ARRIVAL,1,1100,monthly,Monthly groceries for 5 people,Adjust after the first month
G07,FOOD,P2,WEEK1,1,50,once,Frozen vegetables and freezer staples,
G08,FOOD,P2,WEEK1,1,30,once,Coffee and tea,
G09,FOOD,P2,WEEK1,1,40,once,School lunch supplies,
G10,FOOD,P3,MONTH1,1,100,once,Specialty or cultural groceries,
G11,FOOD,P3,MONTH1,1,40,once,Snacks and juice for the children,
W01,WINTER,P1,ARRIVAL,3,140,once,Children's winter coats rated for -30C,Check the label; used is fine
W02,WINTER,P1,ARRIVAL,3,90,once,Children's insulated waterproof boots,
W03,WINTER,P1,ARRIVAL,3,60,once,Children's snow pants,
W04,WINTER,P1,ARRIVAL,3,50,once,Children's hats; mittens and neck warmers,
W05,WINTER,P1,ARRIVAL,2,220,once,Adult winter coats,
W06,WINTER,P1,ARRIVAL,2,130,once,Adult winter boots,
W07,WINTER,P1,ARRIVAL,2,60,once,Adult hats; gloves and scarves,
W08,WINTER,P1,ARRIVAL,1,35,once,Snow shovel,
W09,WINTER,P1,ARRIVAL,1,25,once,Ice melt or salt,
W10,WINTER,P2,WEEK1,5,35,once,Thermal base layers,
W11,WINTER,P2,WEEK1,5,20,once,Warm socks (packs),
W12,WINTER,P2,WEEK1,1,20,once,Car ice scraper and snow brush,Only if buying a car
W13,WINTER,P3,MONTH1,5,15,once,Indoor slippers,
W14,WINTER,P4,LATER,1,40,once,Boot dryer,
S01,SCHOOL,P1,ARRIVAL,1,0,once,Complete school registration paperwork,Catholic French school; keep copies
S02,SCHOOL,P1,ARRIVAL,1,0,once,Gather immunization and school records,Ask Ottawa Public Health if anything is missing
S03,SCHOOL,P1,WEEK1,3,90,once,Uniforms if the school requires them,Confirm with the school first
S04,SCHOOL,P1,WEEK1,3,50,once,Backpacks,
S05,SCHOOL,P1,WEEK1,3,60,once,School supplies from the school's list,
S06,SCHOOL,P2,WEEK1,3,35,once,Indoor shoes for school,
S07,SCHOOL,P2,WEEK1,3,30,once,Lunch boxes and water bottles,
S08,SCHOOL,P2,WEEK1,1,0,once,Arrange school bus or transit for each child,
S09,SCHOOL,P3,MONTH1,3,40,once,Gym clothes,
S10,SCHOOL,P3,MONTH1,1,30,once,Calculator and geometry set for the oldest child,
S11,SCHOOL,P3,MONTH1,1,400,once,Laptop or tablet for homework,
T01,TECH,P1,ARRIVAL,1,600,once,Home office setup for remote work (desk; chair; monitor; headset),
T02,TECH,P2,WEEK1,1,150,once,Wi-Fi router or mesh if needed,
T03,TECH,P2,WEEK1,4,20,once,Power bars and surge protectors,
T04,TECH,P2,WEEK1,1,20,monthly,Backup internet (phone hotspot data),Protects remote work if home internet fails
T05,TECH,P3,MONTH1,1,60,once,Chargers and cables,
T06,TECH,P3,MONTH1,1,120,once,Printer or scanner for paperwork,
T07,TECH,P4,LATER,1,60,once,Streaming device for the TV,
X01,SAFE,P1,ARRIVAL,1,0,once,Test smoke and carbon monoxide alarms,Landlord must provide working alarms
X02,SAFE,P2,WEEK1,1,45,once,Fire extinguisher,
X03,SAFE,P2,WEEK1,1,30,once,Flashlights and spare batteries,
X04,SAFE,P2,WEEK1,1,0,once,Check basement for moisture or flood risk,
X05,SAFE,P3,MONTH1,1,80,once,Winter emergency kit: water; food; blankets; power bank,
X06,SAFE,P3,MONTH1,1,40,once,Draft stoppers and window insulation film,
X07,SAFE,P4,LATER,3,8,once,Night lights,
R01,TRANS,P1,ARRIVAL,1,0,once,Decide the car plan: rent; lease; buy used or new,Compare total monthly cost before choosing
R02,TRANS,P1,WEEK1,1,0,once,Get car insurance quotes from 3 insurers,Use real driving records
R03,TRANS,P1,WEEK1,1,800,once,Winter tires if buying a car,
R04,TRANS,P2,WEEK1,1,0,once,Exchange the US driver's licence,Check the fee and time limit with DriveTest
R05,TRANS,P2,WEEK1,1,0,once,Check booster seat rules for each child,Use the Ontario rules by age; weight and height
R06,TRANS,P3,MONTH1,1,0,once,Get Presto cards and learn OC Transpo,
R07,TRANS,P3,LATER,1,0,once,Vehicle purchase (enter real price if buying),
D01,ADMIN,P1,ARRIVAL,1,0,once,Apply for OHIP for each family member,In person; original documents
D02,ADMIN,P1,ARRIVAL,1,0,once,Open family bank accounts,
D03,ADMIN,P1,ARRIVAL,1,0,once,Keep originals in one folder; scan every document,
D04,ADMIN,P1,WEEK1,1,0,once,Update address with IRCC; bank; employer and CRA,
D05,ADMIN,P2,WEEK1,1,0,once,Register with a family doctor,
D06,ADMIN,P2,MONTH1,1,0,once,Apply for the Canada Child Benefit,
D07,ADMIN,P3,MONTH1,1,0,once,Find a dentist and book eye exams,
D08,ADMIN,P3,MONTH1,1,0,once,Enrol in free newcomer language classes,
D09,ADMIN,P3,MONTH1,1,0,once,Set up mail forwarding,
```

Display names for categories: HOUSE "Housing and lease", UTIL "Utilities and services", APPL "Appliances", FURN "Furniture", BED "Bedding and linens", KITCH "Kitchenware", CLEAN "Cleaning supplies", BATH "Bathroom and health", FOOD "Groceries", WINTER "Winter clothing and gear", SCHOOL "School", TECH "Tech and internet", SAFE "Safety and home care", TRANS "Transport", ADMIN "Paperwork and admin".
Priority display: P1 "Critical", P2 "High", P3 "Medium", P4 "Optional (good to have)". Colours: use distinct hues **and** the text label; never rely on colour alone.

## 9. Lease checklist seed (`leaseChecks`)

1. Rent amount, due date and payment method are written in the lease
2. Lease term and start date match the family's arrival
3. Landlord's full legal name and address for notices are listed
4. Included services are listed (heat; hydro; water; parking; internet)
5. Appliances included are listed
6. Only last month's rent deposit requested, with a written receipt
7. Rules on guests; pets; smoking and subletting are clear
8. Who clears snow and cuts grass is stated
9. Process for repairs and emergency contact are stated
10. Renewal terms and rent increase notice rules are understood
11. Tenant insurance requirement is understood
12. Move-in condition photos sent to landlord
13. A signed copy of the lease is saved and scanned
14. Keys; fobs and parking pass are received

## 10. Design and quality requirements

- Mobile first. No horizontal page scroll at 360px width. Wide tables scroll inside their own container.
- Light and dark themes via CSS variables, following the system by default, switchable in Settings. Neutrals are tinted toward the accent (a deep teal), not pure grey.
- Typography: system font stack; a clear scale; tabular numerals for money.
- Priority is shown by badge text plus colour. Status is shown by icon plus text.
- Every list has a useful empty state. Every destructive action has a confirmation. Every form validates numbers (no negatives; qty is a whole number of at least 1).
- Performance: first load under 200 kB gzip excluding icons; no layout shift on load.
- Accessibility: semantic HTML, labelled inputs, `aria-live` for the "Saved" toast, focus returns to the trigger when a drawer closes.
- All user text escaped by React. No `dangerouslySetInnerHTML`.

## 11. Deployment (GitHub Pages)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test -- --run
      - run: npm run build
        env:
          VITE_BASE: /${{ github.event.repository.name }}/
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

`README.md` must explain, in plain language: run locally (`npm install`, `npm run dev`), run tests, enable GitHub Pages (Settings, Pages, Source: GitHub Actions), install the app to the phone home screen, and **how to move data between devices using Download backup and Restore from file**.

## 12. Optional Supabase sync (feature-flagged, off by default)

Purpose: let the owner and his wife see the same data on two phones. This is **not required** for the app to work.

- Enabled only if both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` exist at build time. If missing, the Settings sync card is hidden and `supabaseSync.ts` is never loaded (dynamic import).
- Use the **existing** Supabase project the owner chooses (do not create one). Use one table; do not touch any other table. Auth: email magic link via `supabase-js`; no passwords stored.
- Data stored: one row per user holding the whole `AppState` JSON. Conflict rule: last write wins by `updatedAt`; before overwriting either side, show a confirmation with both timestamps.
- Provide `docs/supabase.sql` for the owner to run manually in the SQL editor:

```sql
create table if not exists public.settle_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.settle_state enable row level security;
create policy "own row select" on public.settle_state for select using (auth.uid() = user_id);
create policy "own row insert" on public.settle_state for insert with check (auth.uid() = user_id);
create policy "own row update" on public.settle_state for update using (auth.uid() = user_id);
create policy "own row delete" on public.settle_state for delete using (auth.uid() = user_id);
```

- Document in `docs/supabase.md`: the anon key is public by design and is safe **only** because row-level security is on; never use the service-role key in the front end; free-tier projects can be paused after inactivity, so the local copy is always the source of truth; to share with his wife, both sign in with the same account.

## 13. Stretch goals (do these only after everything else passes)

1. French UI (labels, buttons, headings) with a language toggle in Settings; item names stay English unless `name_fr` is added later.
2. Per-item "Buy used" hint card listing second-hand sources (marketplace apps; thrift stores; community give-away groups) with a short safety note: meet in public places and test appliances before paying.
3. Print-friendly stylesheet for the Items and Lease pages.
4. CSV import of custom items.

## 14. Build order

1. Scaffold Vite, React, TypeScript, Tailwind, ESLint, Prettier, Vitest, `vite-plugin-pwa`; set `HashRouter`.
2. Types, store, persistence, migrations, seed parsing from `seed.csv`.
3. `lib/money.ts` and `lib/budgetPlanner.ts` and `lib/homeScore.ts` with unit tests first.
4. Layout and navigation, theme, toast, confirm dialog.
5. Items page and Item drawer (offers, partial purchase).
6. Dashboard.
7. Next to buy.
8. Budget.
9. Homes and compare view.
10. Lease checklist.
11. Settings: backup, restore, CSV export, reset, archived items.
12. PWA manifest and icons; offline check.
13. GitHub workflow; README; docs.
14. Optional Supabase sync (section 12), then stretch goals (section 13).

## 15. Definition of done

Run and pass, and fix anything that fails:

```
npm ci
npm run lint
npm test -- --run
npm run build
npm run preview   # open and click through every page; check the console is clean
```

Acceptance checks (write them as tests where possible):
- First load shows the seed with every item `todo` and the dashboard at 0%.
- Marking an item purchased updates progress and spent totals immediately and survives a page reload.
- Changing the tax rate recalculates all totals; groceries, utilities and rent are never taxed.
- The Next-to-buy list changes correctly when the cash amount changes, and never lists skipped or archived items.
- Downloading a backup, resetting to defaults and restoring the file returns the exact same state.
- Importing a backup with a newer schema version is refused without changing data.
- The Homes score matches the formulas in section 7.6 for at least three test fixtures.
- The app is usable at 360px width, in dark mode, and offline after the first load.
- No network request leaves the page except to the host that serves it (verify in the browser network tab).
- `README.md` and `docs/DECISIONS.md` exist and are accurate.

When everything passes, commit with clear messages, push to `main`, and leave a short `docs/HANDOFF.md` listing what was built, what is optional and off, and the three commands the owner needs.
