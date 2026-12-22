import { LS } from './utils.js';
import { S } from './state.js';

/* ==========================================================================
   Subscription plan — which modules the current company can open.
   Prototype only: the plan is kept in the browser. In production the server
   must decide it and refuse the data too, not just hide the page.
   Prices follow the pricing ladder of the financial model.
   ========================================================================== */
const PLANS = [
  { id: 'free', name: 'Free', price: '$0' },
  { id: 'lite', name: 'Lite', price: '$49' },
  { id: 'plus', name: 'Plus', price: '$149' },
  { id: 'pro', name: 'Pro', price: '$490' },
  { id: 'enterprise', name: 'Enterprise', price: '$3 000–10 000' }
];
const FEATURES = { fil: ['pro', 'enterprise'] }; // module → plans that include it

const known = id => PLANS.some(p => p.id === id);
const fromUrl = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('plan');
const saved = LS.get('plan', 'pro');
S.plan = known(fromUrl) ? fromUrl : known(saved) ? saved : 'pro';

const curPlan = () => PLANS.find(p => p.id === S.plan);
const hasFeature = f => !FEATURES[f] || FEATURES[f].includes(S.plan);
function savePlan(id) { if (!known(id)) return false; S.plan = id; LS.set('plan', id); return true; }

export { PLANS, FEATURES, curPlan, hasFeature, savePlan };
