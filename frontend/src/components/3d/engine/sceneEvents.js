// ============================================================
// PONT REACT ↔ THREE.JS via CustomEvents
// ============================================================

export const SceneEvents = {
  start:  () => window.dispatchEvent(new CustomEvent('scene:start')),
  stop:   () => window.dispatchEvent(new CustomEvent('scene:stop')),
  goTo:   (preset) => window.dispatchEvent(
    new CustomEvent('scene:goto', { detail: { preset } })
  ),
  /** Remet la scène dans l'état initial (caméra A, route arrêtée) */
  reset:  () => window.dispatchEvent(new CustomEvent('scene:reset')),
  ready:  () => window.dispatchEvent(new CustomEvent('scene:ready')),
  onReady:(cb) => window.addEventListener('scene:ready', cb, { once: true }),
};