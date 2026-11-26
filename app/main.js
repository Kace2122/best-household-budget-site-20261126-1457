// HomeLedger — router and wiring. Hash routes: #/ (dashboard),
// #/transactions, #/budget, #/goals, #/bills, #/reports.
//
// Every control on the page is handled here by delegation: adding and
// deleting transactions, saving the budget plan, contributing to a goal,
// marking a bill paid, filtering the ledger, and resetting the demo data.
// Each one mutates the stored state and re-renders, so the numbers move
// the moment the control is used.

import { loadState, saveState, resetState } from './data.js';
import { VIEWS } from './views.js';

let state = loadState();

const app = document.getElementById('app');

function route() {
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  const view = VIEWS[hash] || VIEWS[''];
  app.innerHTML = view(state);
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', target === hash);
  });
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  route();
}

// --- transactions ----------------------------------------------------------

function addTransaction(form) {
  const data = new FormData(form);
  const kind = data.get('kind');
  const tx = {
    id: 'u' + Date.now().toString(36),
    date: data.get('date') || '2026-11-26',
    desc: String(data.get('desc') || '').trim().slice(0, 80) || 'Untitled',
    category: kind === 'income' ? null : (data.get('category') || null),
    kind,
    amount: Math.round(Number(data.get('amount')) * 100) / 100,
  };
  if (!Number.isFinite(tx.amount) || tx.amount <= 0) return;
  state.transactions.push(tx);
  rerender();
  location.hash = '#/transactions';
}

// --- budget ----------------------------------------------------------------

function saveBudget(form) {
  const data = new FormData(form);
  for (const b of state.budgets) {
    const v = Number(data.get(b.id));
    if (Number.isFinite(v) && v >= 0) b.monthly = Math.round(v);
  }
  rerender();
  const note = document.getElementById('budget-saved');
  if (note) note.textContent = 'Saved — dashboard and reports updated.';
}

// --- goals -----------------------------------------------------------------

function contribute(form, goalId) {
  const amount = Math.round(Number(new FormData(form).get('amount')) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) return;
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  rerender();
}

// --- bills -----------------------------------------------------------------

function toggleBill(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) bill.paid = !bill.paid;
  rerender();
}

// --- filtering -------------------------------------------------------------

function filterLedger(select) {
  const mode = select.value;
  const rows = document.querySelectorAll('#tx-body tr');
  const all = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  rows.forEach((row, i) => {
    const t = all[i];
    let show = true;
    if (mode === 'income') show = t.kind === 'income';
    else if (mode === 'expense') show = t.kind === 'expense';
    else if (mode.startsWith('cat:')) show = t.category === mode.slice(4);
    row.style.display = show ? '' : 'none';
  });
}

// --- events ----------------------------------------------------------------

document.addEventListener('submit', (e) => {
  if (e.target.id === 'add-tx') {
    e.preventDefault();
    addTransaction(e.target);
  } else if (e.target.id === 'budget-form') {
    e.preventDefault();
    saveBudget(e.target);
  } else if (e.target.classList.contains('contrib')) {
    e.preventDefault();
    contribute(e.target, e.target.dataset.goal);
  }
});

document.addEventListener('click', (e) => {
  const del = e.target.closest('[data-delete]');
  if (del) {
    state.transactions = state.transactions.filter((t) => t.id !== del.dataset.delete);
    rerender();
    return;
  }
  const bill = e.target.closest('[data-bill]');
  if (bill) {
    toggleBill(bill.dataset.bill);
    return;
  }
  if (e.target.id === 'reset-demo') {
    state = resetState();
    rerender();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'tx-filter') filterLedger(e.target);
});

window.addEventListener('hashchange', route);
route();
