export const stages = [
  { id: 'home', label: 'Home', depth: 8, zone: 'Shoreline' },
  { id: 'about', label: 'About', depth: -.8, zone: 'Through the surface' },
  { id: 'education', label: 'Education', depth: -8, zone: 'Sunlit water' },
  { id: 'projects', label: 'Projects', depth: -25, zone: 'Open water' },
  { id: 'experience', label: 'Experience', depth: -47, zone: 'Blue water' },
  { id: 'skills', label: 'Skills', depth: -73, zone: 'The twilight' },
  { id: 'contact', label: 'Contact', depth: -101, zone: 'The deep' },
  { id: 'playground', label: 'Engineering Playground', depth: -132, zone: 'Ocean floor' },
] as const

export function interpolateDepth(progress: number) {
  const index = Math.max(0, Math.min(stages.length - 1, progress))
  const lower = Math.floor(index)
  const upper = Math.min(stages.length - 1, lower + 1)
  const t = index - lower
  return stages[lower].depth + (stages[upper].depth - stages[lower].depth) * t
}

export function isFloorStage(progress: number) { return progress >= 6.55 }

export function cameraLookOffset(depth: number) {
  const t = Math.max(0, Math.min(1, (2 - depth) / 4))
  return -3.5 + 2.8 * t * t * (3 - 2 * t)
}

export function getVoyage() {
  const anchors = stages.map(stage => {
    const element = document.getElementById(stage.id)
    return element ? element.offsetTop + element.offsetHeight * .44 - innerHeight * .5 : 0
  })
  const scroll = scrollY
  let progress = 0
  for (let i = 0; i < anchors.length - 1; i++) {
    if (scroll >= anchors[i]) progress = i + Math.min(1, Math.max(0, (scroll - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i])))
  }
  return { progress, depth: interpolateDepth(progress), index: Math.min(7, Math.round(progress)) }
}
