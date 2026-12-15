/**
 * Shared registry for late-bound references.
 * Some modules call functions that live in modules loaded after them
 * (e.g. core/actions.js closes overlays defined in core/overlays.js).
 * Importing those directly would create circular imports and change the load
 * order, so the later module registers them here and callers use G.name at
 * call time.
 */
export const G = {};
