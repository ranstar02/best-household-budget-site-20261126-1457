// Hearth & Ledger — state, routing and wiring. Everything the family changes
// (a new transaction, a bill marked paid, money added to a goal, a budget
// number) is kept in localStorage, so it survives a reload; "Reset demo data"
// puts the seed figures back.

import { SEED, CATEGORIES } from './data.js';
import { drawDonut, drawBars } from './charts.js';
import {
  renderDashboard, renderBudget, renderTransactions, renderBills,
  renderGoals, renderReports, renderTips, pageTitle, totals, spentByCategory,
} from './views.js';
import { shotMode, applyShotToState } from './shots.js';

const STORAGE_KEY = 'hearth-ledger-v1';
const app = document.getElementById('app');

function freshState() {
  return {
    transactions: SEED.transactions.map((t) => ({ ...t })),
    bills: SEED.bills.map((b) => ({ ...b })),
    goals: SEED.goals.map((g) => ({ ...g })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    lastMonth: { ...SEED.lastMonth },
    monthlySpend: SEED.monthlySpend.map((m) => ({ ...m })),
    tips: SEED.tips.map((t) => ({ ...t })),
    prefill: null,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const state = freshState();
    if (Array.isArray(saved.transactions)) state.transactions = saved.transactions;
    if (Array.isArray(saved.bills)) state.bills = saved.bills;
    if (Array.isArray(saved.goals)) state.goals = saved.goals;
    if (saved.budgets && typeof saved.budgets === 'object') {
      for (const c of CATEGORIES) {
        if (typeof saved.budgets[c.id] === 'number') state.budgets[c.id] = saved.budgets[c.id];
      }
    }
    return state;
  } catch {
    return freshState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      transactions: state.transactions,
      bills: state.bills,
      goals: state.goals,
      budgets: state.budgets,
    }));
  } catch {
    // Private mode or full storage: the site still works for the session.
  }
}

const state = loadState();
const shot = shotMode();
if (shot) applyShotToState(state, shot);

const ROUTES = {
  dashboard: renderDashboard,
  budget: renderBudget,
  transactions: renderTransactions,
  bills: renderBills,
  goals: renderGoals,
  reports: renderReports,
  tips: renderTips,
};

let txFilter = { category: 'all', query: '' };

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (shot && !window.location.hash) return shot.route;
  return ROUTES[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  document.title = pageTitle(route);
  document.querySelectorAll('nav.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + (route === 'dashboard' ? '' : route));
  });
  app.innerHTML = ROUTES[route](state, route === 'transactions' ? txFilter : undefined);

  // Charts are drawn after the HTML lands, so the canvases exist.
  if (route === 'dashboard' || route === 'reports') {
    const donut = document.getElementById('donut');
    if (donut) {
      const spent = spentByCategory(state);
      const size = route === 'dashboard' ? 170 : 220;
      drawDonut(donut, CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id], color: c.color })), { size, centreLabel: 'spent in Nov' });
    }
  }
  if (route === 'reports') {
    const bars = document.getElementById('bars');
    if (bars) {
      drawBars(bars, state.monthlySpend.map((m) => ({
        label: m.month, value: m.spent, highlight: m.month === 'Nov',
      })));
    }
  }
  window.scrollTo(0, 0);
}

function nextTxId() {
  return state.transactions.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

app.addEventListener('submit', (event) => {
  if (event.target.id !== 'tx-form') return;
  event.preventDefault();
  const date = document.getElementById('tx-date').value || SEED.family.today;
  const kind = document.getElementById('tx-kind').value;
  const desc = document.getElementById('tx-desc').value.trim();
  const category = document.getElementById('tx-cat').value;
  const amount = Number(document.getElementById('tx-amount').value);
  if (!desc || !(amount > 0)) return;
  state.transactions.push({
    id: nextTxId(), date, desc,
    category: kind === 'income' ? 'income' : category,
    amount: kind === 'income' ? amount : -amount,
  });
  saveState(state);
  render();
  const note = document.getElementById('tx-added');
  if (note) note.textContent = 'Added — the totals have updated everywhere.';
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.getAttribute('data-action');
  if (action === 'mark-paid' || action === 'unmark-paid') {
    const bill = state.bills.find((b) => b.id === button.getAttribute('data-bill'));
    if (bill) {
      bill.paid = action === 'mark-paid';
      saveState(state);
      render();
    }
  } else if (action === 'add-goal') {
    const goal = state.goals.find((g) => g.id === button.getAttribute('data-goal'));
    const amount = Number(button.getAttribute('data-amount'));
    if (goal && amount > 0) {
      goal.saved += amount;
      saveState(state);
      render();
    }
  } else if (action === 'reset-budgets') {
    for (const c of CATEGORIES) state.budgets[c.id] = c.budget;
    saveState(state);
    render();
  }
});

app.addEventListener('input', (event) => {
  const target = event.target;
  if (target.id === 'tx-filter') {
    txFilter.category = target.value;
    render();
    const select = document.getElementById('tx-filter');
    if (select) select.focus();
  } else if (target.id === 'tx-search') {
    txFilter.query = target.value;
    const pos = target.selectionStart;
    render();
    const search = document.getElementById('tx-search');
    if (search) {
      search.focus();
      search.setSelectionRange(pos, pos);
    }
  } else if (target.hasAttribute('data-budget-input')) {
    const id = target.getAttribute('data-budget-input');
    const value = Number(target.value);
    if (Number.isFinite(value) && value >= 0) {
      state.budgets[id] = value;
      saveState(state);
      render();
      const again = document.getElementById('budget-' + id);
      if (again) again.focus();
    }
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.bills = fresh.bills;
  state.goals = fresh.goals;
  state.budgets = fresh.budgets;
  txFilter = { category: 'all', query: '' };
  saveState(state);
  render();
});

window.addEventListener('hashchange', render);

// Expose the totals for a quick sanity check in the console.
window.hearthLedger = { totals: () => totals(state), state };

render();
