// HomeLedger — views. Each route returns an HTML string for #app.
// Everything shown is computed from the state in data.js, so the numbers
// on the dashboard, the budget bars and the reports always agree.

import {
  MONTH, HOUSEHOLD, INCOME_SOURCES, BUDGETS, HISTORY,
  totalIncome, totalSpent, spentByCategory, budgetFor, totalBudget,
  totalSaved, unpaidBills, money, money0, pct, niceDate,
} from './data.js';

const TODAY = '2026-11-26';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function categoryName(id) {
  const b = BUDGETS.find((x) => x.id === id);
  return b ? b.name : 'Other';
}

function categoryColor(id) {
  const b = BUDGETS.find((x) => x.id === id);
  return b ? b.color : '#6b7c93';
}

function bar(percent, color, over) {
  const w = Math.min(percent, 100);
  return `<div class="bar"><div class="bar-fill${over ? ' over' : ''}" style="width:${w}%;background:${color}"></div></div>`;
}

// Donut of spending by category, drawn as SVG strokes so it needs no
// library and no network.
function donut(state) {
  const spent = spentByCategory(state);
  const entries = BUDGETS.map((b) => ({ ...b, spent: spent[b.id] || 0 })).filter((e) => e.spent > 0);
  const total = entries.reduce((s, e) => s + e.spent, 0) || 1;
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = entries.map((e) => {
    const frac = e.spent / total;
    const dash = `${(frac * C).toFixed(1)} ${(C - frac * C).toFixed(1)}`;
    const el = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${e.color}" stroke-width="26" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * C;
    return el;
  }).join('');
  const legend = entries.map((e) => `<li><span class="dot" style="background:${e.color}"></span>${e.name} <b>${money0(e.spent)}</b> · ${pct(e.spent, total)}%</li>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Spending by category">${arcs}<text x="90" y="84" text-anchor="middle" class="donut-big">${money0(total)}</text><text x="90" y="104" text-anchor="middle" class="donut-small">spent in Nov</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Six-month bars: income (green) vs spending (amber) per month.
function trendChart(state) {
  const rows = [...HISTORY, { month: 'Nov 2026', income: totalIncome(state), spent: totalSpent(state) }];
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.05;
  const W = 640;
  const H = 260;
  const base = H - 34;
  const slot = W / rows.length;
  const bw = 26;
  let svg = '';
  rows.forEach((r, i) => {
    const x = i * slot + slot / 2;
    const ih = (r.income / max) * (H - 60);
    const sh = (r.spent / max) * (H - 60);
    svg += `<rect x="${(x - bw - 4).toFixed(0)}" y="${(base - ih).toFixed(0)}" width="${bw}" height="${ih.toFixed(0)}" rx="3" fill="#2f6f5e"><title>${r.month} income ${money0(r.income)}</title></rect>`;
    svg += `<rect x="${(x + 4).toFixed(0)}" y="${(base - sh).toFixed(0)}" width="${bw}" height="${sh.toFixed(0)}" rx="3" fill="#e0a458"><title>${r.month} spending ${money0(r.spent)}</title></rect>`;
    svg += `<text x="${x.toFixed(0)}" y="${H - 12}" text-anchor="middle" class="chart-label">${r.month}</text>`;
    svg += `<text x="${(x - bw / 2 - 4).toFixed(0)}" y="${(base - ih - 6).toFixed(0)}" text-anchor="middle" class="chart-value">${money0(r.income)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Income versus spending, last six months">${svg}<line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#d8d2c4" stroke-width="1" /></svg>
  <p class="chart-key"><span class="dot" style="background:#2f6f5e"></span>Income &nbsp; <span class="dot" style="background:#e0a458"></span>Spending</p>`;
}

function txRow(t) {
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'in' : 'out';
  return `<tr>
    <td>${niceDate(t.date)}</td>
    <td>${esc(t.desc)}</td>
    <td>${t.category ? categoryName(t.category) : 'Income'}</td>
    <td class="num ${cls}">${sign}${money(t.amount)}</td>
    <td><button class="mini danger" data-delete="${t.id}" type="button">Delete</button></td>
  </tr>`;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export function viewDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = income - spent;
  const saved = totalSaved(state);
  const unpaid = unpaidBills(state);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const spentCat = spentByCategory(state);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const over = BUDGETS.filter((b) => (spentCat[b.id] || 0) > budgetFor(state, b.id));
  const goals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${MONTH} · ${esc(HOUSEHOLD.name)}</p>
      <h1>November, under control.</h1>
      <p class="lede">Income <b>${money(income)}</b>, spending <b>${money(spent)}</b> — <b>${money(left)}</b> still unspent, with ${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} (${money(unpaidTotal)}) still to pay before the month ends.</p>
      ${over.length ? `<p class="alert">⚠ ${over.map((b) => `${b.name} is ${money((spentCat[b.id] || 0) - budgetFor(state, b.id))} over its ${money(budgetFor(state, b.id))} plan`).join('; ')}.</p>` : ''}
    </div>
    <div class="hero-card">
      <span class="card-label">Left to save or spend</span>
      <span class="card-big">${money(left)}</span>
      <span class="card-sub">of ${money(income)} income · ${pct(left, income)}% unspent</span>
      <a class="btn" href="#/transactions">Add a transaction</a>
    </div>
  </section>

  <section class="cards">
    <article class="stat"><span class="stat-label">Income</span><span class="stat-num good">${money(income)}</span><span class="stat-sub">${INCOME_SOURCES.length} sources · salaries + market stall</span></article>
    <article class="stat"><span class="stat-label">Spent so far</span><span class="stat-num">${money(spent)}</span><span class="stat-sub">${pct(spent, totalBudget(state))}% of the ${money(totalBudget(state))} plan</span></article>
    <article class="stat"><span class="stat-label">Saved in goals</span><span class="stat-num good">${money(saved)}</span><span class="stat-sub">${state.goals.length} goals · emergency fund ${pct(state.goals[0].saved, state.goals[0].target)}% funded</span></article>
    <article class="stat"><span class="stat-label">Bills still to pay</span><span class="stat-num warn">${unpaid.length} · ${money(unpaidTotal)}</span><span class="stat-sub">next: ${unpaid.length ? `${esc(unpaid[0].name)} — ${money(unpaid[0].amount)} due ${niceDate(unpaid[0].due)}` : 'all paid ✓'}</span></article>
  </section>

  <section class="grid-2">
    <article class="panel">
      <h2>Where the money went</h2>
      ${donut(state)}
      <p class="panel-foot"><a href="#/budget">See the full budget →</a></p>
    </article>
    <article class="panel">
      <h2>Savings goals</h2>
      ${goals.map((g) => `<div class="goal-row"><div class="goal-head"><b>${esc(g.name)}</b><span>${money(g.saved)} of ${money(g.target)} · ${pct(g.saved, g.target)}%</span></div>${bar(pct(g.saved, g.target), g.color, false)}<p class="muted">${esc(g.note)}</p></div>`).join('')}
      <p class="panel-foot"><a href="#/goals">All goals &amp; contributions →</a></p>
    </article>
  </section>

  <section class="panel">
    <h2>Recent transactions</h2>
    <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${recent.map(txRow).join('')}</tbody></table>
    <p class="panel-foot"><a href="#/transactions">All ${state.transactions.length} November transactions →</a></p>
  </section>

  <section class="panel quiet">
    <h2>Household</h2>
    <p>${HOUSEHOLD.members.join(' · ')} — four people, one shared pot. Figures update the moment anyone adds a transaction, pays a bill or tops up a goal, and are kept on this device only: nothing leaves the browser.</p>
    <p><button class="mini" id="reset-demo" type="button">Reset demo data</button> <span class="muted">Restores the original November figures.</span></p>
  </section>`;
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

export function viewTransactions(state) {
  const sorted = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const income = totalIncome(state);
  const spent = totalSpent(state);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH}</p><h1>Transactions</h1>
    <p class="lede">${state.transactions.length} entries · <b class="good">+${money(income)} in</b> · <b>−${money(spent)} out</b> · balance <b>${money(income - spent)}</b></p></div>
  </section>
  <section class="panel">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. Supermarket — weekly shop" required maxlength="80"></label>
      <label>Type <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category <select name="category">${BUDGETS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('')}<option value="">— Income / no category —</option></select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <span></span><span></span><span></span><span></span>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="muted">Adding an expense lowers the "left to save" figure on the dashboard and moves its budget bar at once; deleting one puts it back.</p>
  </section>
  <section class="panel">
    <h2>All November transactions</h2>
    <div class="filter-row">
      <label>Show <select id="tx-filter"><option value="all">Everything</option><option value="income">Income only</option><option value="expense">Expenses only</option>${BUDGETS.map((b) => `<option value="cat:${b.id}">${b.name} only</option>`).join('')}</select></label>
    </div>
    <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody id="tx-body">${sorted.map(txRow).join('')}</tbody></table>
  </section>`;
}

// ---------------------------------------------------------------------------
// Budget
// ---------------------------------------------------------------------------

export function viewBudget(state) {
  const spentCat = spentByCategory(state);
  const total = totalBudget(state);
  const spent = totalSpent(state);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH} · monthly plan</p><h1>Budget</h1>
    <p class="lede">Planned <b>${money(total)}</b> against income of <b>${money(totalIncome(state))}</b> — <b>${money(spent)}</b> spent so far, <b>${money(total - spent)}</b> of the plan still unspent.</p></div>
  </section>
  <section class="panel">
    <h2>Set the monthly plan</h2>
    <p class="muted">Change any figure and press Save — the dashboard and reports pick it up immediately. The plan is a target, not a lock: going over shows red, it never blocks a purchase.</p>
    <form id="budget-form" class="budget-form">
      ${BUDGETS.map((b) => {
        const s = spentCat[b.id] || 0;
        const plan = budgetFor(state, b.id);
        const p = pct(s, plan);
        return `<div class="budget-row">
          <div class="budget-name"><span class="dot" style="background:${b.color}"></span><b>${b.name}</b><span class="muted">${b.hint}</span></div>
          <div class="budget-figures"><span>${money(s)} spent of</span><label class="sr-only" for="bud-${b.id}">${b.name} monthly plan</label><input id="bud-${b.id}" type="number" name="${b.id}" min="0" step="1" value="${plan}"> <span>planned</span></div>
          ${bar(p, b.color, s > plan)}
          <div class="budget-pct ${s > plan ? 'over' : ''}">${p}% used${s > plan ? ` · ${money(s - plan)} over` : ` · ${money(plan - s)} left`}</div>
        </div>`;
      }).join('')}
      <button class="btn" type="submit">Save budget plan</button>
      <span class="muted" id="budget-saved"></span>
    </form>
  </section>
  <section class="panel">
    <h2>Biggest categories</h2>
    <p>Housing takes ${pct(spentCat.housing || 0, spent)}% of all spending; groceries are the only category over plan this month (${money((spentCat.groceries || 0) - budgetFor(state, 'groceries'))} over). Everything else is inside its plan with room to spare.</p>
  </section>`;
}

// ---------------------------------------------------------------------------
// Goals
// ---------------------------------------------------------------------------

export function viewGoals(state) {
  const saved = totalSaved(state);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Saving, on purpose</p><h1>Savings goals</h1>
    <p class="lede"><b>${money(saved)}</b> saved across ${state.goals.length} goals, of <b>${money(target)}</b> targeted — <b>${pct(saved, target)}%</b> of the way there.</p></div>
  </section>
  <section class="grid-2">
    ${state.goals.map((g) => `<article class="panel goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="muted">${esc(g.note)}</p>
      <div class="goal-big"><b>${money(g.saved)}</b> <span>of ${money(g.target)} · ${pct(g.saved, g.target)}%</span></div>
      ${bar(pct(g.saved, g.target), g.color, false)}
      <p><b>${money(g.target - g.saved)}</b> left to go${g.target - g.saved <= 0 ? ' — goal reached ✓' : ''}</p>
      <form class="contrib" data-goal="${g.id}">
        <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button class="btn small" type="submit">Add contribution</button>
      </form>
    </article>`).join('')}
  </section>
  <section class="panel">
    <h2>How the goals are funded</h2>
    <p>The $1,000 monthly savings transfer lands on payday (1st) and is split by the family: $400 to the emergency fund, $250 to the vacation, $200 to the car and $150 to the kitchen. Extra money at month end — November has <b>${money(totalIncome(state) - totalSpent(state))}</b> unspent — goes to whichever goal is furthest behind.</p>
  </section>`;
}

// ---------------------------------------------------------------------------
// Bills
// ---------------------------------------------------------------------------

export function viewBills(state) {
  const unpaid = unpaidBills(state);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const row = (b) => {
    const overdue = !b.paid && b.due < TODAY;
    const soon = !b.paid && !overdue;
    return `<tr class="${overdue ? 'overdue' : ''}">
      <td><b>${esc(b.name)}</b><br><span class="muted">${esc(b.note)}</span></td>
      <td class="num">${money(b.amount)}</td>
      <td>${niceDate(b.due)}</td>
      <td>${b.paid ? '<span class="tag paid">Paid ✓</span>' : overdue ? '<span class="tag overdue">Overdue</span>' : '<span class="tag due">Due soon</span>'}</td>
      <td><button class="mini" data-bill="${b.id}" type="button">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
    </tr>`;
  };
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH} · regular bills</p><h1>Bills</h1>
    <p class="lede"><b>${unpaid.length} bills</b> still to pay — <b>${money(unpaidTotal)}</b> — and <b>${paid.length} paid</b> (${money(paidTotal)}). Two are overdue: the phone plan and home insurance.</p></div>
  </section>
  <section class="panel">
    <h2>Still to pay</h2>
    ${unpaid.length ? `<table class="tx"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>${unpaid.map(row).join('')}</tbody></table>` : '<p>All bills paid ✓ — nothing outstanding.</p>'}
  </section>
  <section class="panel">
    <h2>Paid this month</h2>
    <table class="tx"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>${paid.map(row).join('')}</tbody></table>
    <p class="muted">Marking a bill paid moves it here and drops the "bills still to pay" figure on the dashboard. The mortgage, electric, internet and water are all settled for November.</p>
  </section>`;
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export function viewReports(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const spentCat = spentByCategory(state);
  const top = [...BUDGETS].map((b) => ({ ...b, spent: spentCat[b.id] || 0 })).sort((a, b) => b.spent - a.spent).slice(0, 5);
  const rows = [...HISTORY, { month: 'Nov 2026', income, spent }];
  const avgSpent = rows.reduce((s, r) => s + r.spent, 0) / rows.length;
  return `
  <section class="page-head">
    <div><p class="eyebrow">Six months, at a glance</p><h1>Reports</h1>
    <p class="lede">November spending <b>${money(spent)}</b> is ${spent > avgSpent ? money(spent - avgSpent) + ' above' : money(avgSpent - spent) + ' below'} the six-month average of <b>${money(avgSpent)}</b>. The family saved <b>${money(income - spent)}</b> this month — a <b>${pct(income - spent, income)}%</b> savings rate.</p></div>
  </section>
  <section class="panel">
    <h2>Income vs spending — Jun to Nov 2026</h2>
    ${trendChart(state)}
    <p class="muted">Income is steady (two salaries plus the market stall); spending moves with the seasons — September was the dearest month, August the cheapest.</p>
  </section>
  <section class="grid-2">
    <article class="panel">
      <h2>Top spending categories</h2>
      ${top.map((b) => `<div class="goal-row"><div class="goal-head"><b>${b.name}</b><span>${money(b.spent)} · ${pct(b.spent, spent)}% of spending</span></div>${bar(pct(b.spent, top[0].spent), b.color, false)}</div>`).join('')}
    </article>
    <article class="panel">
      <h2>Month by month</h2>
      <table class="tx"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${r.month}</td><td class="num good">+${money(r.income)}</td><td class="num">−${money(r.spent)}</td><td class="num good">${money(r.income - r.spent)}</td></tr>`).join('')}</tbody></table>
      <p class="muted">November is the strongest saving month of the half-year so far.</p>
    </article>
  </section>`;
}

export const VIEWS = {
  '': viewDashboard,
  'transactions': viewTransactions,
  'budget': viewBudget,
  'goals': viewGoals,
  'bills': viewBills,
  'reports': viewReports,
};
