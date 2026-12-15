/**
 * Loads the app modules (see modules.js) and boots the router.
 * Called once from <App /> after React has rendered the layout.
 */
let started = false;

export async function startApp() {
  if (started) return;
  started = true;
  const { boot } = await import('./modules.js');
  boot();
}
