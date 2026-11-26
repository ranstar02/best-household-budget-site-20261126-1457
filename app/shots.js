// Hearth & Ledger — deterministic screenshot mode.
//
// The site is fully interactive, but screenshots need the same picture every
// time. A URL such as /?shot=transactions switches the site to that route
// before anything renders, and the transactions shot pre-fills the add form
// with a realistic example (the form is filled in, nothing is submitted, so
// the totals stay the family's real ones).

const SHOTS = {
  dashboard: { route: 'dashboard', prefill: null },
  budget: { route: 'budget', prefill: null },
  transactions: {
    route: 'transactions',
    prefill: {
      date: '2026-11-18', kind: 'expense', desc: 'GreenMart weekly shop',
      category: 'groceries', amount: '74.25',
    },
  },
  phone: { route: 'dashboard', prefill: null },
};

export function shotMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !SHOTS[shot]) return null;
  return SHOTS[shot];
}

export function applyShotToState(state, shot) {
  if (!shot) return state;
  if (shot.prefill) state.prefill = shot.prefill;
  return state;
}
