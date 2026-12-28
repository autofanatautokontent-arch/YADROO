/**
 * Every app module, in load order. Data packs and pages register themselves
 * (PAGES.x = …, A.x = …) when imported, so keep this order when adding files.
 */
import '../core/utils.js';
import '../core/icons.js';
import '../core/state.js';
import '../core/actions.js';
import '../core/toasts.js';
import '../core/overlays.js';
import '../core/table.js';
import '../i18n/i18n.js';
import '../i18n/uz-dictionary.js';
import '../core/charts.js';
import '../data/demo-nova-retail.js';
import '../data/industry-packs.js';
import '../data/qsr-nova-kitchen.js';
import '../data/fmcg-nova-foods.js';
import '../data/retail-nova-retail.js';
import '../layout/shell.js';
import '../pages/expert/overview.js';
import '../pages/expert/data-sources.js';
import '../pages/expert/pipelines.js';
import '../pages/expert/lakehouse.js';
import '../pages/expert/sql-workspace.js';
import '../pages/expert/dashboards.js';
import '../pages/expert/ai-intelligence.js';
import '../pages/expert/data-catalog.js';
import '../pages/expert/data-quality.js';
import '../pages/expert/governance.js';
import '../pages/expert/settings.js';
import '../pages/executive/core.js';
import '../pages/executive/home.js';
import '../pages/executive/reports.js';
import '../pages/executive/ai-assistant.js';
import '../pages/executive/connections.js';
import '../pages/executive/alerts-telegram.js';
import '../pages/executive/settings.js';
import '../pages/executive/debts.js';
import '../pages/pilot/yasa-home.js';
import '../pages/pilot/dunyo-family.js';
import '../pages/pilot/vintex.js';
import '../pages/pilot/roi-calculator.js';
import '../features/guided-tour.js';
import '../pages/pilot/mvp.js';
export { boot } from './boot.js';
