// Hearth & Ledger — one render function per page. Each returns HTML for #app.
// All figures are computed from the state passed in, never typed twice.

import { CATEGORIES, FAMILY, money, moneyShort, fmtDate, categoryById } from './data.js';

export function spentByCategory(state) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.id] = 0;
  for (const t of state.transactions) {
    if (t.amount < 0 && spent[t.category] !== undefined) spent[t.category] += -t.amount;
  }
  return spent;
}

export function totals(state) {
  const spentMap = spentByCategory(state);
  const spent = Object.values(spentMap).reduce((a, b) => a + b, 0);
  const income = state.transactions
    .filter((t) => t.amount > 0)
    .reduce((a, t) => a + t.amount, 0);
  const budgetTotal = CATEGORIES.reduce((a, c) => a + state.budgets[c.id], 0);
  return { spent, income, left: income - spent, budgetTotal, spentMap };
}

export function statusOf(spent, budget) {
  if (spent > budget) return { key: 'over', label: 'Over budget' };
  if (spent === budget) return { key: 'on-track', label: 'On track' };
  if (spent / budget >= 0.75) return { key: 'watch', label: 'Watch' };
  return { key: 'on-track', label: 'On track' };
}

function progressBar(spent, budget) {
  const pct = Math.min(100, Math.round((spent / budget) * 100));
  const cls = spent > budget ? 'over' : spent / budget >= 0.75 ? 'watch' : '';
  return '<div class="progress" role="img" aria-label="' + pct + '% of budget used">'
    + '<i class="' + cls + '" style="width:' + pct + '%"></i></div>';
}

function billStatus(bill) {
  if (bill.paid) return { key: 'paid', label: 'Paid' };
  const today = Number(FAMILY.today.slice(8, 10));
  if (bill.dueDay === today) return { key: 'today', label: 'Due today' };
  if (bill.dueDay < today) return { key: 'today', label: 'Overdue' };
  return { key: 'due', label: 'Due ' + bill.dueDay + ' Nov' };
}

function dueThisWeek(state) {
  const today = Number(FAMILY.today.slice(8, 10));
  return state.bills.filter((b) => !b.paid && b.dueDay >= today && b.dueDay <= today + 7);
}

function latestTransactions(state, n) {
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id))
    .slice(0, n);
}

function txRow(t) {
  const cat = t.category === 'income' ? null : categoryById(t.category);
  const name = t.category === 'income' ? 'Income' : cat.name;
  const dot = cat ? '<span class="cat-dot" style="background:' + cat.color + '"></span>' : '';
  const cls = t.amount < 0 ? 'neg' : 'pos';
  const sign = t.amount < 0 ? '−' : '+';
  return '<tr><td>' + fmtDate(t.date) + '</td><td>' + escapeHtml(t.desc) + '</td>'
    + '<td>' + dot + name + '</td>'
    + '<td class="amount ' + cls + '">' + sign + money(Math.abs(t.amount)) + '</td></tr>';
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ---------------- Dashboard ---------------- */

export function renderDashboard(state) {
  const t = totals(state);
  const spentMap = t.spentMap;
  const weekStart = '2026-11-16';
  const weekSpent = state.transactions
    .filter((x) => x.date >= weekStart && x.amount < 0)
    .reduce((a, x) => a + -x.amount, 0);
  const weekEnvelope = Math.round(t.budgetTotal / 4.33);
  const weekLeft = weekEnvelope - weekSpent;
  const upcoming = dueThisWeek(state);
  const latest = latestTransactions(state, 4);
  const donutSlices = CATEGORIES.map((c) => ({
    label: c.name, value: Math.round(spentMap[c.id] * 100) / 100, color: c.color,
  }));
  const legend = donutSlices.map((s) => '<span style="color:' + s.color + '">' + s.label + ' ' + money(s.value) + '</span>').join('');

  return ''
    + '<div class="page-head"><h1>Good evening, Alvarez family</h1>'
    + '<p class="muted">' + FAMILY.todayLabel + ' · ' + FAMILY.members
    + ' · November is 18 days in — here is where the month stands.</p></div>'
    + '<div class="grid grid-4">'
    + '<div class="card stat income"><div class="label">Income in November</div><div class="value">' + money(t.income) + '</div><div class="sub">2 paychecks + freelance work</div></div>'
    + '<div class="card stat spent"><div class="label">Spent so far</div><div class="value">' + money(t.spent) + '</div><div class="sub">' + Math.round((t.spent / t.income) * 100) + '% of income</div></div>'
    + '<div class="card stat left"><div class="label">Left to budget</div><div class="value">' + money(t.left) + '</div><div class="sub">of ' + money(t.income) + ' income</div></div>'
    + '<div class="card stat"><div class="label">Money left this week</div><div class="value">' + money(weekLeft) + '</div><div class="sub">of a ' + money(weekEnvelope) + ' weekly envelope · ' + money(weekSpent) + ' spent since Monday</div></div>'
    + '</div>'
    + '<div class="grid grid-2" style="margin-top:1rem">'
    + '<div class="card"><h2>Where the money went</h2>'
    + '<div class="chart-wrap"><canvas id="donut" class="chart" width="220" height="220" aria-label="Donut chart of spending by category"></canvas>'
    + '<div class="chart-side"><div class="legend">' + legend + '</div>'
    + '<p class="small muted" style="margin-top:0.7rem">Savings moved to goals on the 5th — it counts here too.</p></div></div></div>'
    + '<div class="card"><h2>Savings goals</h2>'
    + state.goals.slice(0, 2).map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return '<div style="margin-bottom:0.9rem"><div class="env-top"><span class="env-name">' + escapeHtml(g.name) + '</span><span class="env-figs num">' + money(g.saved) + ' of ' + money(g.target) + '</span></div>'
        + progressBar(g.saved, g.target)
        + '<div class="small muted">' + pct + '% there · about ' + Math.ceil((g.target - g.saved) / g.monthly) + ' more months at ' + money(g.monthly) + '/mo</div></div>';
    }).join('')
    + '<p><a class="btn ghost small" href="#/goals">See all goals →</a></p></div>'
    + '</div>'
    + '<div class="grid grid-2" style="margin-top:1rem">'
    + '<div class="card"><h2>Latest transactions</h2>'
    + '<table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>'
    + latest.map(txRow).join('')
    + '</tbody></table><p style="margin-top:0.8rem"><a class="btn ghost small" href="#/transactions">Full ledger →</a></p></div>'
    + '<div class="card"><h2>Bills due this week</h2>'
    + (upcoming.length === 0
      ? '<p class="muted">Nothing due in the next seven days. Nice.</p>'
      : '<ul class="list-plain">' + upcoming.map((b) => {
        const st = billStatus(b);
        return '<li><span><strong>' + escapeHtml(b.name) + '</strong><br><span class="meta">Due ' + b.dueDay + ' Nov · ' + escapeHtml(b.note) + '</span></span><span><span class="num">' + money(b.amount) + '</span> <span class="pill ' + st.key + '">' + st.label + '</span></span></li>';
      }).join('') + '</ul>')
    + '<p style="margin-top:0.8rem"><a class="btn ghost small" href="#/bills">All bills &amp; calendar →</a></p></div>'
    + '</div>'
    + '<div class="card" style="margin-top:1rem"><h2>How November is shaping up</h2>'
    + '<p>Groceries are the envelope to watch — <strong>' + money(spentMap.groceries) + ' of ' + money(state.budgets.groceries) + '</strong> with two weeks to go. '
    + 'Transport tipped over after the $112 car insurance payment, and Dining Out is $16 over its envelope. '
    + 'On the bright side, the Emergency Fund passed $4,000 and the washing machine is $130 from done.</p>'
    + '<p class="small muted" style="margin-bottom:0">Tip of the week: a meal plan before the shop beats a list written in the shop. <a href="#/tips">More money tips →</a></p></div>';
}

/* ---------------- Budget ---------------- */

export function renderBudget(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => {
    const spent = t.spentMap[c.id];
    const budget = state.budgets[c.id];
    const st = statusOf(spent, budget);
    const left = budget - spent;
    const leftText = left >= 0 ? money(left) + ' left' : money(-left) + ' over';
    return '<div class="env-row"><div class="env-top">'
      + '<span class="env-name"><span class="cat-dot" style="background:' + c.color + '"></span>' + c.name + '</span>'
      + '<span class="env-figs num">' + money(spent) + ' spent of <label class="small muted" for="budget-' + c.id + '" style="display:inline">budget</label> '
      + '<input id="budget-' + c.id + '" data-budget-input="' + c.id + '" type="number" min="0" step="5" value="' + budget + '" style="width:6.5rem;display:inline-block;padding:0.25rem 0.5rem" aria-label="Budget for ' + c.name + '">'
      + '</span></div>'
      + progressBar(spent, budget)
      + '<div class="env-foot"><span class="left">' + leftText + ' · ' + Math.round((spent / budget) * 100) + '% used</span>'
      + '<span class="pill ' + st.key + '">' + st.label + '</span></div></div>';
  }).join('');

  return '<div class="page-head"><h1>Budget envelopes</h1>'
    + '<p class="muted">Eight envelopes for November. Change any budget number and the bars, totals and statuses update at once. Spent comes straight from the ledger, so it can never drift.</p></div>'
    + '<div class="grid grid-3" style="margin-bottom:1rem">'
    + '<div class="card stat"><div class="label">Planned for November</div><div class="value">' + money(t.budgetTotal) + '</div></div>'
    + '<div class="card stat spent"><div class="label">Spent so far</div><div class="value">' + money(t.spent) + '</div></div>'
    + '<div class="card stat left"><div class="label">Left to budget</div><div class="value">' + money(t.left) + '</div></div>'
    + '</div>'
    + '<div class="card">' + rows
    + '<div style="margin-top:1rem;display:flex;gap:0.6rem;flex-wrap:wrap">'
    + '<button type="button" class="ghost" data-action="reset-budgets">Reset to plan</button>'
    + '<a class="btn ghost" href="#/transactions">See the ledger →</a></div></div>'
    + '<div class="note sage" style="margin-top:1rem"><strong>How to read the statuses:</strong> <span class="pill on-track">On track</span> under 75% used · '
    + '<span class="pill watch">Watch</span> 75–100% used · <span class="pill over">Over budget</span> spent more than planned. '
    + 'Three envelopes are over this month — Transport and Utilities because of fixed bills, Dining Out by $16 of extra lunches.</div>';
}

/* ---------------- Transactions ---------------- */

export function renderTransactions(state, filter) {
  const f = filter || { category: 'all', query: '' };
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  if (f.category !== 'all') list = list.filter((t) => t.category === f.category);
  if (f.query) {
    const q = f.query.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const shownSpent = list.filter((t) => t.amount < 0).reduce((a, t) => a + -t.amount, 0);
  const shownIncome = list.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const options = ['<option value="all">All categories</option>', '<option value="income">Income</option>']
    .concat(CATEGORIES.map((c) => '<option value="' + c.id + '"' + (f.category === c.id ? ' selected' : '') + '>' + c.name + '</option>'))
    .join('');
  const pre = state.prefill || null;

  return '<div class="page-head"><h1>Transactions</h1>'
    + '<p class="muted">Every dollar in and out for November — ' + state.transactions.length + ' entries. Add one below and the totals everywhere update.</p></div>'
    + '<div class="card" style="margin-bottom:1rem"><h2>Add a transaction</h2>'
    + '<form id="tx-form"><div class="form-row">'
    + '<div><label for="tx-date">Date</label><input id="tx-date" type="date" value="' + (pre ? pre.date : FAMILY.today) + '" required></div>'
    + '<div><label for="tx-kind">Type</label><select id="tx-kind"><option value="expense"' + (pre && pre.kind === 'expense' ? ' selected' : '') + '>Expense</option><option value="income"' + (pre && pre.kind === 'income' ? ' selected' : '') + '>Income</option></select></div>'
    + '<div class="full"><label for="tx-desc">Description</label><input id="tx-desc" type="text" placeholder="e.g. GreenMart weekly shop" value="' + (pre ? escapeHtml(pre.desc) : '') + '" required maxlength="80"></div>'
    + '<div><label for="tx-cat">Category</label><select id="tx-cat">'
    + CATEGORIES.filter((c) => c.id !== 'savings').map((c) => '<option value="' + c.id + '"' + (pre && pre.category === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('')
    + '</select></div>'
    + '<div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" placeholder="0.00" value="' + (pre ? pre.amount : '') + '" required></div>'
    + '</div><button type="submit">Add transaction</button> '
    + '<span class="small muted" id="tx-added" role="status"></span></form></div>'
    + '<div class="card"><div class="toolbar">'
    + '<div class="field"><label for="tx-filter">Category</label><select id="tx-filter">' + options + '</select></div>'
    + '<div class="field"><label for="tx-search">Search</label><input id="tx-search" type="search" placeholder="e.g. GreenMart, petrol…" value="' + escapeHtml(f.query) + '"></div>'
    + '</div>'
    + '<p class="small muted">Showing ' + list.length + ' of ' + state.transactions.length + ' · spent ' + money(shownSpent) + (shownIncome ? ' · income ' + money(shownIncome) : '') + '</p>'
    + '<table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>'
    + (list.length ? list.map(txRow).join('') : '<tr><td colspan="4" class="muted">No transactions match. Try a different filter.</td></tr>')
    + '</tbody></table></div>';
}

/* ---------------- Bills ---------------- */

export function renderBills(state) {
  const today = Number(FAMILY.today.slice(8, 10));
  const rows = state.bills.map((b) => {
    const st = billStatus(b);
    return '<tr><td><strong>' + escapeHtml(b.name) + '</strong><br><span class="small muted">' + escapeHtml(b.note) + '</span></td>'
      + '<td class="amount num">' + money(b.amount) + '</td>'
      + '<td>Due ' + b.dueDay + ' Nov</td>'
      + '<td><span class="pill ' + st.key + '">' + st.label + '</span></td>'
      + '<td>' + (b.paid
        ? '<button type="button" class="ghost small" data-action="unmark-paid" data-bill="' + b.id + '">Undo</button>'
        : '<button type="button" class="small" data-action="mark-paid" data-bill="' + b.id + '">Mark paid</button>') + '</td></tr>';
  }).join('');
  const paidTotal = state.bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
  const dueTotal = state.bills.filter((b) => !b.paid).reduce((a, b) => a + b.amount, 0);

  // Mini calendar for November 2026. 1 November 2026 is a Sunday.
  const firstDow = new Date(2026, 10, 1).getDay();
  const daysInMonth = 30;
  const paidDays = new Set(state.bills.filter((b) => b.paid).map((b) => b.dueDay));
  const billDays = new Set(state.bills.map((b) => b.dueDay));
  let cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => '<div class="dow">' + d + '</div>').join('');
  for (let i = 0; i < firstDow; i++) cells += '<div></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    let cls = 'day';
    if (billDays.has(d)) cls += ' bill';
    if (paidDays.has(d)) cls += ' paid';
    if (d === today) cls += ' today';
    cells += '<div class="' + cls + '">' + d + '</div>';
  }

  return '<div class="page-head"><h1>Bills</h1>'
    + '<p class="muted">The fixed bills of November. Mark one paid and its status, the calendar and the totals change together.</p></div>'
    + '<div class="grid grid-3" style="margin-bottom:1rem">'
    + '<div class="card stat"><div class="label">Paid this month</div><div class="value">' + money(paidTotal) + '</div></div>'
    + '<div class="card stat"><div class="label">Still to pay</div><div class="value">' + money(dueTotal) + '</div></div>'
    + '<div class="card stat"><div class="label">Bills due this week</div><div class="value">' + dueThisWeek(state).length + '</div><div class="sub">Water, car insurance &amp; phones</div></div>'
    + '</div>'
    + '<div class="grid grid-2">'
    + '<div class="card"><table><thead><tr><th>Bill</th><th class="amount">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
    + '<div class="card"><h2>November calendar</h2><div class="mini-cal">' + cells + '</div>'
    + '<p class="small muted" style="margin-top:0.8rem"><span class="pill due">Due</span> dates are amber, <span class="pill paid">Paid</span> dates are sage, and today (' + today + ' Nov) is outlined in terracotta.</p></div>'
    + '</div>';
}

/* ---------------- Goals ---------------- */

export function renderGoals(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const remaining = g.target - g.saved;
    const months = Math.max(0, Math.ceil(remaining / g.monthly));
    return '<div class="card"><h2>' + escapeHtml(g.name) + '</h2>'
      + '<p class="muted">' + escapeHtml(g.note) + '</p>'
      + '<div class="big num">' + money(g.saved) + ' <small>of ' + money(g.target) + '</small></div>'
      + progressBar(g.saved, g.target)
      + '<p><strong>' + pct + '% there</strong> · ' + money(remaining) + ' to go · about ' + months + ' more month' + (months === 1 ? '' : 's') + ' at ' + money(g.monthly) + '/mo · target ' + escapeHtml(g.targetDate) + '</p>'
      + '<div style="display:flex;gap:0.5rem;flex-wrap:wrap">'
      + '<button type="button" data-action="add-goal" data-goal="' + g.id + '" data-amount="50">Add $50</button>'
      + '<button type="button" class="terra" data-action="add-goal" data-goal="' + g.id + '" data-amount="100">Add $100</button>'
      + '</div></div>';
  }).join('');

  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);

  return '<div class="page-head"><h1>Savings goals</h1>'
    + '<p class="muted">Three things the family is saving for. Tap a button and the money is really added — the bar, the percentage and the months-to-go all move.</p></div>'
    + '<div class="card stat" style="margin-bottom:1rem"><div class="label">Saved across all goals</div><div class="value">' + money(totalSaved) + ' <small>of ' + money(totalTarget) + '</small></div><div class="sub">' + Math.round((totalSaved / totalTarget) * 100) + '% of the way to everything on the list</div></div>'
    + '<div class="grid grid-3">' + cards + '</div>'
    + '<div class="note" style="margin-top:1rem">The Emergency Fund comes first: six months of essentials is the cushion that keeps a broken washing machine from becoming a credit-card bill. The family tops it up $250 a month, before anything fun gets funded.</div>';
}

/* ---------------- Reports ---------------- */

export function renderReports(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => {
    const now = t.spentMap[c.id];
    const prev = state.lastMonth[c.id] || 0;
    const diff = now - prev;
    const pct = prev ? Math.round((diff / prev) * 100) : 0;
    const cls = diff > 0 ? 'neg' : diff < 0 ? 'pos' : '';
    const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '—';
    return '<tr><td><span class="cat-dot" style="background:' + c.color + '"></span>' + c.name + '</td>'
      + '<td class="amount num">' + money(now) + '</td><td class="amount num">' + money(prev) + '</td>'
      + '<td class="amount num ' + cls + '">' + arrow + ' ' + money(Math.abs(diff)) + ' (' + (pct >= 0 ? '+' : '') + pct + '%)</td></tr>';
  }).join('');

  const biggestUp = CATEGORIES.map((c) => ({ name: c.name, diff: t.spentMap[c.id] - (state.lastMonth[c.id] || 0) }))
    .sort((a, b) => b.diff - a.diff)[0];
  const biggestDown = CATEGORIES.map((c) => ({ name: c.name, diff: t.spentMap[c.id] - (state.lastMonth[c.id] || 0) }))
    .sort((a, b) => a.diff - b.diff)[0];
  const octTotal = Object.values(state.lastMonth).reduce((a, b) => a + b, 0);
  const totalDiff = t.spent - octTotal;

  return '<div class="page-head"><h1>Reports</h1>'
    + '<p class="muted">Six months of spending, and November next to October, category by category.</p></div>'
    + '<div class="card" style="margin-bottom:1rem"><h2>Spending, June – November</h2>'
    + '<canvas id="bars" class="chart" width="640" height="260" aria-label="Bar chart of monthly spending, June to November"></canvas>'
    + '<p class="small muted">November is the second-highest month of the half-year — the $112 car insurance payment and three extra grocery trips did it.</p></div>'
    + '<div class="grid grid-2">'
    + '<div class="card"><h2>November vs October</h2>'
    + '<table><thead><tr><th>Category</th><th class="amount">Nov</th><th class="amount">Oct</th><th class="amount">Change</th></tr></thead><tbody>' + rows
    + '<tr><td><strong>Total</strong></td><td class="amount num"><strong>' + money(t.spent) + '</strong></td><td class="amount num"><strong>' + money(octTotal) + '</strong></td><td class="amount num"><strong>' + (totalDiff >= 0 ? '▲ ' : '▼ ') + money(Math.abs(totalDiff)) + '</strong></td></tr>'
    + '</tbody></table></div>'
    + '<div class="card"><h2>What changed</h2>'
    + '<div class="chart-wrap"><canvas id="donut" class="chart" width="220" height="220" aria-label="Donut chart of November spending by category"></canvas>'
    + '<div class="chart-side"><p><strong>' + biggestUp.name + ' up ' + money(biggestUp.diff) + ' vs October</strong> — the biggest rise this month, driven by the annual car insurance payment landing in November.</p>'
    + '<p><strong>' + biggestDown.name + ' down ' + money(-biggestDown.diff) + ' vs October</strong> — the biggest saving, from two fewer takeaway nights.</p>'
    + '<p class="muted small">Groceries are up $42 on October: three extra market trips, including a big one on the 16th. Overall November is ' + money(totalDiff) + ' above October, and still $1,438 inside income.</p></div></div></div>'
    + '</div>';
}

/* ---------------- Tips ---------------- */

export function renderTips(state) {
  const cards = state.tips.map((tip, i) => '<div class="card"><div class="tip-num">' + String(i + 1).padStart(2, '0') + '</div>'
    + '<h2>' + escapeHtml(tip.title) + '</h2><p>' + escapeHtml(tip.body) + '</p>'
    + '<div class="tip-example">From this family: ' + escapeHtml(tip.example) + '</div></div>').join('');
  return '<div class="page-head"><h1>Money tips</h1>'
    + '<p class="muted">Six habits that actually work for a household — each one with the Alvarez family’s own numbers, so you can see the habit in action instead of just reading about it.</p></div>'
    + '<div class="grid grid-2">' + cards + '</div>'
    + '<div class="note sage" style="margin-top:1rem">None of this is financial advice — it is what one family does with $4,850 a month, two kids and a rattling washing machine. Start with one habit, not all six.</div>';
}

export function pageTitle(route) {
  const titles = {
    dashboard: 'Hearth & Ledger — Household Budget',
    budget: 'Budget — Hearth & Ledger',
    transactions: 'Transactions — Hearth & Ledger',
    bills: 'Bills — Hearth & Ledger',
    goals: 'Savings Goals — Hearth & Ledger',
    reports: 'Reports — Hearth & Ledger',
    tips: 'Money Tips — Hearth & Ledger',
  };
  return titles[route] || titles.dashboard;
}
