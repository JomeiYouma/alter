// ============================================================
// REACT ↔ THREE.JS BRIDGE via CustomEvents
// ============================================================

export const SceneEvents = {
  start:  () => window.dispatchEvent(new CustomEvent('scene:start')),
  stop:   () => window.dispatchEvent(new CustomEvent('scene:stop')),
  goTo:   (preset) => window.dispatchEvent(
    new CustomEvent('scene:goto', { detail: { preset } })
  ),
  /** Reset the scene to its initial state (camera A, road stopped) */
  reset:  () => window.dispatchEvent(new CustomEvent('scene:reset')),
  ready:  () => window.dispatchEvent(new CustomEvent('scene:ready')),
  onReady:(cb) => window.addEventListener('scene:ready', cb, { once: true }),
};