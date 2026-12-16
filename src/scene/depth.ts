export function getWaterline() {
  const progress = Math.max(0, Math.min(1, (window.scrollY / window.innerHeight - .15) / .9))
  return 1.12 - progress * 1.3
}
