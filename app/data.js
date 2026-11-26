// Hearth & Ledger — the one source of truth for the Alvarez family demo data.
// Every number on every page is derived from these tables, so the dashboard
// totals, the budget envelopes, the ledger and the reports always agree.
// Month: November 2026. Demo "today": Wednesday 18 November 2026.
// Income $4,850.00, spent $3,412.00, left to budget $1,438.00.

export const FAMILY = {
  name: 'The Alvarez Family',
  members: 'Maya & Tom Alvarez, with Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthLabel: 'Nov 2026',
  today: '2026-11-18',
  todayLabel: 'Wednesday, 18 November 2026',
  income: 4850,
};

// Envelope budgets for November. "spent" is NOT stored here: it is computed
// from the transactions below, so the two can never drift apart.
export const CATEGORIES = [
  { id: 'housing',   name: 'Housing',       budget: 1450, color: '#4a7c59', icon: '⌂' },
  { id: 'groceries', name: 'Groceries',     budget: 640,  color: '#c96f4a', icon: '◍' },
  { id: 'transport', name: 'Transport',     budget: 320,  color: '#7a9e7e', icon: '➤' },
  { id: 'utilities', name: 'Utilities',     budget: 285,  color: '#5b7d9c', icon: '✦' },
  { id: 'dining',    name: 'Dining Out',    budget: 180,  color: '#d9a441', icon: '♨' },
  { id: 'kids',      name: 'Kids & School', budget: 240,  color: '#8a6fa8', icon: '✎' },
  { id: 'fun',       name: 'Fun',           budget: 150,  color: '#c25b7a', icon: '♪' },
  { id: 'savings',   name: 'Savings',       budget: 800,  color: '#4a7c59', icon: '⬢' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

// November transactions, newest last in the file; the ledger shows newest first.
// Income rows are positive, expenses negative. Expense rows sum per category to
// the spent figures the dashboard shows:
// housing 1450, groceries 512, transport 380, utilities 335, dining 196,
// kids 187, fun 152, savings 200  →  total spent $3,412.00.
export const TRANSACTIONS = [
  { id: 1,  date: '2026-11-01', desc: 'Paycheck — Maya (City Library)', category: 'income', amount: 2100.00 },
  { id: 2,  date: '2026-11-01', desc: 'November rent', category: 'housing', amount: -1450.00 },
  { id: 3,  date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'groceries', amount: -86.40 },
  { id: 4,  date: '2026-11-03', desc: 'Shell — petrol', category: 'transport', amount: -42.50 },
  { id: 5,  date: '2026-11-04', desc: 'School lunches — Sofia & Leo', category: 'kids', amount: -45.00 },
  { id: 6,  date: '2026-11-05', desc: 'Transfer to Emergency Fund', category: 'savings', amount: -200.00 },
  { id: 7,  date: '2026-11-05', desc: 'GreenMart weekly shop', category: 'groceries', amount: -74.25 },
  { id: 8,  date: '2026-11-06', desc: 'Pizza night — Tony’s', category: 'dining', amount: -48.60 },
  { id: 9,  date: '2026-11-07', desc: 'GreenMart weekly shop', category: 'groceries', amount: -92.10 },
  { id: 10, date: '2026-11-08', desc: 'Shell — petrol', category: 'transport', amount: -38.75 },
  { id: 11, date: '2026-11-09', desc: 'City power — electricity', category: 'utilities', amount: -132.00 },
  { id: 12, date: '2026-11-10', desc: 'GreenMart weekly shop', category: 'groceries', amount: -68.75 },
  { id: 13, date: '2026-11-10', desc: 'Metro monthly pass — Tom', category: 'transport', amount: -85.00 },
  { id: 14, date: '2026-11-11', desc: 'Book fair — Sofia’s reading list', category: 'kids', amount: -62.50 },
  { id: 15, date: '2026-11-12', desc: 'Shell — petrol', category: 'transport', amount: -45.20 },
  { id: 16, date: '2026-11-12', desc: 'Lunch out — Maya & Tom', category: 'dining', amount: -32.40 },
  { id: 17, date: '2026-11-13', desc: 'GreenMart weekly shop', category: 'groceries', amount: -54.30 },
  { id: 18, date: '2026-11-13', desc: 'Broadband — November', category: 'utilities', amount: -65.00 },
  { id: 19, date: '2026-11-14', desc: 'Soccer term fees — Leo', category: 'kids', amount: -55.00 },
  { id: 20, date: '2026-11-14', desc: 'Family dinner — Casa Rosa', category: 'dining', amount: -56.75 },
  { id: 21, date: '2026-11-15', desc: 'Paycheck — Tom (Workshop)', category: 'income', amount: 2100.00 },
  { id: 22, date: '2026-11-15', desc: 'Freelance — Maya’s weekend cataloguing', category: 'income', amount: 650.00 },
  { id: 23, date: '2026-11-15', desc: 'Water bill — November', category: 'utilities', amount: -48.00 },
  { id: 24, date: '2026-11-16', desc: 'GreenMart weekly shop', category: 'groceries', amount: -136.20 },
  { id: 25, date: '2026-11-16', desc: 'Takeaway — noodle bar', category: 'dining', amount: -28.90 },
  { id: 26, date: '2026-11-17', desc: 'Shell — petrol', category: 'transport', amount: -56.55 },
  { id: 27, date: '2026-11-17', desc: 'Movie night — cinema tickets', category: 'fun', amount: -34.00 },
  { id: 28, date: '2026-11-17', desc: 'Streaming — November', category: 'fun', amount: -15.99 },
  { id: 29, date: '2026-11-18', desc: 'Car insurance — November', category: 'transport', amount: -112.00 },
  { id: 30, date: '2026-11-18', desc: 'School supplies — Leo’s art kit', category: 'kids', amount: -24.50 },
  { id: 31, date: '2026-11-18', desc: 'Board game — Family Game Night', category: 'fun', amount: -42.00 },
  { id: 32, date: '2026-11-18', desc: 'Birthday gift — Leo’s friend', category: 'fun', amount: -60.01 },
  { id: 33, date: '2026-11-18', desc: 'Brunch — Sunday café', category: 'dining', amount: -29.35 },
  { id: 34, date: '2026-11-18', desc: 'Mobile — November', category: 'utilities', amount: -90.00 },
];

// Monthly bills. "paid" is the seed state; the Bills page lets the family
// mark each one paid, and the change is kept in localStorage.
export const BILLS = [
  { id: 'rent',      name: 'Rent',          amount: 1450.00, dueDay: 1,  paid: true,  note: 'Landlord — bank transfer' },
  { id: 'electric',  name: 'Electricity',   amount: 132.00,  dueDay: 12, paid: true,  note: 'City Power — direct debit' },
  { id: 'internet',  name: 'Internet',      amount: 65.00,   dueDay: 15, paid: true,  note: 'Broadband — direct debit' },
  { id: 'water',     name: 'Water',         amount: 48.00,   dueDay: 18, paid: false, note: 'City Water — due today' },
  { id: 'carins',    name: 'Car insurance', amount: 112.00,  dueDay: 22, paid: false, note: 'SafeDrive — auto-pay off' },
  { id: 'phone',     name: 'Mobile phones', amount: 90.00,   dueDay: 25, paid: false, note: 'Two lines — Maya & Tom' },
  { id: 'streaming', name: 'Streaming',     amount: 15.99,   dueDay: 28, paid: false, note: 'Family plan' },
];

// Savings goals. "monthly" is the planned contribution used to estimate
// how many months remain.
export const GOALS = [
  { id: 'emergency', name: 'Emergency Fund',       target: 6000, saved: 4250, monthly: 250, targetDate: 'Dec 2027', note: 'Six months of essentials, for the unexpected.' },
  { id: 'holiday',   name: 'Family Holiday',       target: 2400, saved: 1180, monthly: 150, targetDate: 'Jun 2027', note: 'A week by the coast — train, cottage, ice cream.' },
  { id: 'washer',    name: 'New Washing Machine', target: 750,  saved: 620,  monthly: 100, targetDate: 'Jan 2027', note: 'The old one rattles. Two more months and it is ours.' },
];

// Total spending for the previous six months, for the Reports bar chart.
export const MONTHLY_SPEND = [
  { month: 'Jun', spent: 3180 },
  { month: 'Jul', spent: 3305 },
  { month: 'Aug', spent: 3240 },
  { month: 'Sep', spent: 3480 },
  { month: 'Oct', spent: 3296 },
  { month: 'Nov', spent: 3412 },
];

// October spending per category, for the month-on-month comparison table.
export const LAST_MONTH = {
  housing: 1450, groceries: 470, transport: 296, utilities: 278,
  dining: 214, kids: 203, fun: 145, savings: 240,
};

// Six practical money tips, written for this family, with their own numbers.
export const TIPS = [
  {
    title: 'The 50 / 30 / 20 rule',
    body: 'Aim for roughly 50% needs, 30% wants and 20% savings of your income. This month the Alvarez family spent $3,412: $2,864 on needs (84%), $348 on wants (10%) and $200 straight to savings. Needs run heavy because rent is fixed — so the family keeps wants deliberately small instead of chasing the perfect split.',
    example: 'Needs $2,864 · Wants $348 · Saved $200 of $3,412 spent',
  },
  {
    title: 'Pay yourself first',
    body: 'Move savings on payday, before the money can be spent. The Alvarez family moves $200 to the Emergency Fund on the 5th of every month — it is already done for November, and the goal is 71% full.',
    example: '$200 moved on 5 Nov · Emergency Fund $4,250 of $6,000',
  },
  {
    title: 'Plan meals, then shop once',
    body: 'A weekly meal plan turns six wandering shops into one list. Groceries are $512 of a $640 envelope this month — $128 still in the envelope with two weeks to go, because the list is written before the shop, not in it.',
    example: 'Groceries $512 spent · $128 left · 6 shops so far',
  },
  {
    title: 'Audit the subscriptions',
    body: 'Once a quarter, list every recurring charge and ask: did we use it this month? Streaming at $15.99 is the family’s only subscription left after cancelling two unused ones in September — that is $31.98 a month back in the Fun envelope.',
    example: '1 subscription left · $15.99/mo · $31.98/mo saved by cancelling',
  },
  {
    title: 'Give every dollar an envelope',
    body: 'When money has a job, it stops disappearing. Each envelope on the Budget page shows spent, left and a status — watch the ones marked “watch” before they tip into “over”, the way Transport did this month after the insurance payment.',
    example: 'Transport $380 of $320 — over by $60 after car insurance',
  },
  {
    title: 'Sinking funds for big bills',
    body: 'Big, predictable costs should never be a surprise. Car insurance is $112 every month, so $28 a week tucked aside covers it. The same trick funds the New Washing Machine goal — $620 saved, $130 to go.',
    example: '$28 a week covers car insurance · Washer $620 of $750',
  },
];

export const SEED = {
  family: FAMILY,
  categories: CATEGORIES,
  transactions: TRANSACTIONS,
  bills: BILLS,
  goals: GOALS,
  monthlySpend: MONTHLY_SPEND,
  lastMonth: LAST_MONTH,
  tips: TIPS,
};

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
}

export function fmtDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
