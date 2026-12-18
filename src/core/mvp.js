/**
 * MVP mode: the app opens straight into a pilot client workspace (Yasa Home by default,
 * ?ws=dunyo for Dunyo Family), with a live
 * sync status, no "demo" labels and one company identity in both modes. Add ?full=1
 * to the URL to get the original multi-industry product demo.
 */
export const MVP = typeof location === 'undefined' || !/[?&]full=1\b/.test(location.search);
if (MVP && typeof document !== 'undefined') document.documentElement.dataset.mvp = '1';

/** Picks the MVP wording when MVP mode is on, otherwise the demo wording. */
export const mv = (mvp, demo) => (MVP ? mvp : demo);
