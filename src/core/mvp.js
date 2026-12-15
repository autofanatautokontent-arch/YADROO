/**
 * MVP mode: the app opens as Yasa Home's own workspace (login, live sync status,
 * only the Yasa Home pilot). Add ?full=1 to the URL to get the full multi-industry
 * product demo with Expert mode.
 */
export const MVP = typeof location === 'undefined' || !/[?&]full=1\b/.test(location.search);
if (MVP && typeof document !== 'undefined') document.documentElement.dataset.mvp = '1';

/** Picks the MVP wording when MVP mode is on, otherwise the demo wording. */
export const mv = (mvp, demo) => (MVP ? mvp : demo);
