import { LS } from './utils.js';
import './mvp.js';

/* ==========================================================================
   App state
   ========================================================================== */
const S = {
  theme: LS.get('theme', 'light'),
  mode: LS.get('mode', 'exec'), // 'exec' = Rahbar (simple), 'pro' = Mutaxassis (full)
  collapsed: LS.get('collapsed', false),
  density: 'comfortable',
  workspace: 'prod',
  route: 'overview', params: [],
  user: { name: 'Aziza Karimova', first: 'Aziza', initials: 'AK', role: 'Head of Data & Analytics', email: 'aziza.karimova@novaretail.uz' },
  modal: null, drawer: null, pop: null
};
const WORKSPACES = [
  { id: 'prod', name: 'YADROO Demo Enterprise', org: 'Nova Retail Group', env: 'Production', logo: 'NR' },
  { id: 'stage', name: 'Nova Retail — Staging', org: 'Nova Retail Group', env: 'Staging', logo: 'NS' },
  { id: 'sandbox', name: 'Analytics Sandbox', org: 'Nova Retail Group', env: 'Sandbox', logo: 'SB' }
];
const curWS = () => WORKSPACES.find(w => w.id === S.workspace);

export { S, WORKSPACES, curWS };
