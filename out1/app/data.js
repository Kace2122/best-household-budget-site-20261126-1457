// HomeLedger — data layer for the Rivera household, November 2026.
//
// All money is in US dollars. The seed below is the household's real
// November figures: two salaries, market-stall income, and every expense
// the family logged so far this month. Totals on the site are always
// computed from these transactions, never typed in by hand, so the
// dashboard, budget bars and reports can never disagree with each other.
//
// State lives in localStorage under KEY, so adding a transaction, paying
// a bill or topping up a goal really changes the numbers and survives a
// reload. "Reset demo data" on the dashboard restores this seed.

export const MONTH = 'November 2026';
export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: ['Maya Rivera', 'Daniel Rivera', 'Sofia Rivera (12)', 'Leo Rivera (9)'],
  currency: 'USD',
};

export const INCOME_SOURCES = [
  { label: 'Salary — Maya Rivera (teacher)', amount: 4200 },
  { label: 'Salary — Daniel Rivera (mechanic)', amount: 2300 },
  { label: 'Weekend market stall', amount: 350 },
];

// Monthly spending plan. `monthly` is the plan; what was actually spent
// is summed from TRANSACTIONS, so an over-budget category shows up red
// on its own, with no hand editing.
export const BUDGETS = [
  { id: 'housing', name: 'Housing', monthly: 1850, color: '#2f6f5e', hint: 'Mortgage + home insurance' },
  { id: 'groceries', name: 'Groceries', monthly: 720, color: '#7a9e3f', hint: 'Supermarket + farmers market' },
  { id: 'transport', name: 'Transport', monthly: 410, color: '#3e7cb1', hint: 'Fuel, bus passes, parking' },
  { id: 'utilities', name: 'Utilities', monthly: 285, color: '#e0a458', hint: 'Electric, water, internet' },
  { id: 'dining', name: 'Dining Out', monthly: 240, color: '#c96f4a', hint: 'Restaurants + takeaway' },
  { id: 'entertainment', name: 'Entertainment', monthly: 160, color: '#8a6fb8', hint: 'Streaming, cinema, games' },
  { id: 'health', name: 'Health', monthly: 190, color: '#4aa3a2', hint: 'Pharmacy, dentist, vitamins' },
  { id: 'education', name: 'Education', monthly: 320, color: '#b85c8a', hint: 'School fees, tutoring, books' },
  { id: 'clothing', name: 'Clothing', monthly: 120, color: '#6b7c93', hint: 'Clothes + shoes for the kids' },
  { id: 'savings', name: 'Savings', monthly: 1000, color: '#2f6f5e', hint: 'Auto-transfer on payday' },
  { id: 'misc', name: 'Personal & Misc', monthly: 180, color: '#9a8b7a', hint: 'Repairs, gifts, odds and ends' },
];

// Every transaction the family logged in November. `kind` is 'income' or
// 'expense'; expenses carry the budget category they count against.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Salary — Maya Rivera', category: null, kind: 'income', amount: 4200 },
  { id: 't02', date: '2026-11-01', desc: 'Salary — Daniel Rivera', category: null, kind: 'income', amount: 2300 },
  { id: 't03', date: '2026-11-01', desc: 'Mortgage payment', category: 'housing', kind: 'expense', amount: 1850 },
  { id: 't04', date: '2026-11-01', desc: 'Auto-transfer to savings', category: 'savings', kind: 'expense', amount: 1000 },
  { id: 't05', date: '2026-11-02', desc: 'Supermarket — weekly shop', category: 'groceries', kind: 'expense', amount: 168.4 },
  { id: 't06', date: '2026-11-02', desc: 'School fees — Sofia', category: 'education', kind: 'expense', amount: 150 },
  { id: 't07', date: '2026-11-03', desc: 'Fuel — family car', category: 'transport', kind: 'expense', amount: 52 },
  { id: 't08', date: '2026-11-04', desc: 'Pharmacy — cold medicine', category: 'health', kind: 'expense', amount: 34.6 },
  { id: 't09', date: '2026-11-05', desc: 'Bus passes — Maya & Daniel', category: 'transport', kind: 'expense', amount: 64 },
  { id: 't10', date: '2026-11-06', desc: 'Family pizza night', category: 'dining', kind: 'expense', amount: 46.5 },
  { id: 't11', date: '2026-11-07', desc: 'Weekend market stall', category: null, kind: 'income', amount: 180 },
  { id: 't12', date: '2026-11-07', desc: 'Streaming subscription', category: 'entertainment', kind: 'expense', amount: 15.99 },
  { id: 't13', date: '2026-11-08', desc: 'Farmers market', category: 'groceries', kind: 'expense', amount: 64.25 },
  { id: 't14', date: '2026-11-09', desc: 'Supermarket — weekly shop', category: 'groceries', kind: 'expense', amount: 142.8 },
  { id: 't15', date: '2026-11-09', desc: 'Tutoring — Leo (maths)', category: 'education', kind: 'expense', amount: 120 },
  { id: 't16', date: '2026-11-10', desc: 'Fuel — family car', category: 'transport', kind: 'expense', amount: 48.5 },
  { id: 't17', date: '2026-11-10', desc: 'Household repairs — tap washer', category: 'misc', kind: 'expense', amount: 45 },
  { id: 't18', date: '2026-11-11', desc: 'Winter jackets — Sofia & Leo', category: 'clothing', kind: 'expense', amount: 89.99 },
  { id: 't19', date: '2026-11-12', desc: 'Electric bill', category: 'utilities', kind: 'expense', amount: 132.4 },
  { id: 't20', date: '2026-11-13', desc: 'Lunch out — Maya & Daniel', category: 'dining', kind: 'expense', amount: 38.25 },
  { id: 't21', date: '2026-11-14', desc: 'Weekend market stall', category: null, kind: 'income', amount: 170 },
  { id: 't22', date: '2026-11-14', desc: 'Cinema — family film', category: 'entertainment', kind: 'expense', amount: 32 },
  { id: 't23', date: '2026-11-15', desc: 'Supermarket — weekly shop', category: 'groceries', kind: 'expense', amount: 155.6 },
  { id: 't24', date: '2026-11-15', desc: 'Internet bill', category: 'utilities', kind: 'expense', amount: 79 },
  { id: 't25', date: '2026-11-16', desc: 'Dentist checkup — Leo', category: 'health', kind: 'expense', amount: 85 },
  { id: 't26', date: '2026-11-17', desc: 'Fuel — family car', category: 'transport', kind: 'expense', amount: 55 },
  { id: 't27', date: '2026-11-18', desc: 'Water bill', category: 'utilities', kind: 'expense', amount: 54.2 },
  { id: 't28', date: '2026-11-19', desc: 'School books — Sofia', category: 'education', kind: 'expense', amount: 42.3 },
  { id: 't29', date: '2026-11-20', desc: 'Takeaway — Friday treat', category: 'dining', kind: 'expense', amount: 42.8 },
  { id: 't30', date: '2026-11-21', desc: 'Board game — family night', category: 'entertainment', kind: 'expense', amount: 28.5 },
  { id: 't31', date: '2026-11-22', desc: 'Supermarket — weekly shop', category: 'groceries', kind: 'expense', amount: 149.3 },
  { id: 't32', date: '2026-11-23', desc: 'Vitamins — family pack', category: 'health', kind: 'expense', amount: 18.4 },
  { id: 't33', date: '2026-11-24', desc: 'Fuel — family car', category: 'transport', kind: 'expense', amount: 46.75 },
  { id: 't34', date: '2026-11-25', desc: 'Gift for Grandma Rosa', category: 'misc', kind: 'expense', amount: 32 },
  { id: 't35', date: '2026-11-25', desc: 'Supermarket — top-up shop', category: 'groceries', kind: 'expense', amount: 96.75 },
  { id: 't36', date: '2026-11-26', desc: 'Restaurant — anniversary dinner', category: 'dining', kind: 'expense', amount: 68.4 },
];

// What the family is saving for. `saved` grows when a contribution is
// added on the Goals page; the bar and the "left to go" figure follow.
export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, kept in a separate account', target: 8000, saved: 5240, color: '#2f6f5e' },
  { id: 'g2', name: 'Family vacation — Bali', note: 'Flights + a week by the beach, July 2027', target: 2400, saved: 1150, color: '#3e7cb1' },
  { id: 'g3', name: 'New car down payment', note: 'Replace the 2012 hatchback before next winter', target: 6000, saved: 2300, color: '#e0a458' },
  { id: 'g4', name: 'Kitchen renovation', note: 'New cupboards and a working oven fan', target: 4500, saved: 900, color: '#b85c8a' },
];

// Regular bills. `paid` flips on the Bills page; overdue is worked out
// from `due` against today (26 Nov 2026).
export const SEED_BILLS = [
  { id: 'b1', name: 'Mortgage', amount: 1850, due: '2026-11-01', paid: true, note: 'Auto-debit, 1st of the month' },
  { id: 'b2', name: 'Electric', amount: 132.4, due: '2026-11-12', paid: true, note: 'Metered — usage was up this month' },
  { id: 'b3', name: 'Internet', amount: 79, due: '2026-11-15', paid: true, note: 'Fibre 100 Mbps' },
  { id: 'b4', name: 'Water', amount: 54.2, due: '2026-11-18', paid: true, note: 'Quarterly meter reading' },
  { id: 'b5', name: 'Phone — family plan', amount: 96, due: '2026-11-20', paid: false, note: 'Four lines, unlimited calls' },
  { id: 'b6', name: 'Home insurance', amount: 210, due: '2026-11-25', paid: false, note: 'Annual premium, monthly slice' },
  { id: 'b7', name: 'Gym membership', amount: 45, due: '2026-11-28', paid: false, note: 'Maya & Daniel, off-peak' },
  { id: 'b8', name: 'Car insurance', amount: 132, due: '2026-11-30', paid: false, note: 'Due before the month ends' },
];

// Six months of totals for the Reports page. November is computed live
// from the transactions above; the earlier months are the closed books.
export const HISTORY = [
  { month: 'Jun 2026', income: 6720, spent: 4890 },
  { month: 'Jul 2026', income: 7010, spent: 5120 },
  { month: 'Aug 2026', income: 6900, spent: 4760 },
  { month: 'Sep 2026', income: 6850, spent: 5230 },
  { month: 'Oct 2026', income: 6780, spent: 4980 },
];

// ---------------------------------------------------------------------------
// Store: load / save / reset. A corrupt or missing store falls back to seed.
// ---------------------------------------------------------------------------

const KEY = 'homeledger-v1';

function seedState() {
  return {
    budgets: BUDGETS.map((b) => ({ id: b.id, monthly: b.monthly })),
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// ---------------------------------------------------------------------------
// Derived figures — every page reads these, so no page can drift apart.
// ---------------------------------------------------------------------------

export function totalIncome(state) {
  return state.transactions.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
}

export function totalSpent(state) {
  return state.transactions.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== 'expense' || !t.category) continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetFor(state, id) {
  const row = state.budgets.find((b) => b.id === id);
  return row ? row.monthly : 0;
}

export function totalBudget(state) {
  return state.budgets.reduce((s, b) => s + b.monthly, 0);
}

export function totalSaved(state) {
  return state.goals.reduce((s, g) => s + g.saved, 0);
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function niceDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
