export type Fish = { x: number; y: number; z: number; vx: number; vy: number; vz: number }

export function stepSchool(fish: Fish[], dt: number, centerY: number) {
  const acceleration = fish.map((a, index) => {
    let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0, count = 0
    fish.forEach((b, j) => {
      if (index === j) return
      const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z
      const distance2 = dx * dx + dy * dy + dz * dz
      if (distance2 < 90) {
        cx += b.x; cy += b.y; cz += b.z; vx += b.vx; vy += b.vy; vz += b.vz; count++
        if (distance2 < 7 && distance2 > .001) { ax += dx / distance2 * 3; ay += dy / distance2 * 3; az += dz / distance2 * 3 }
      }
    })
    if (count) { ax += (cx / count - a.x) * .12 + (vx / count - a.vx) * .7; ay += (cy / count - a.y) * .12 + (vy / count - a.vy) * .7; az += (cz / count - a.z) * .12 + (vz / count - a.vz) * .7 }
    ax -= a.x * .025; ay += (centerY - a.y) * .12; az += (-23 - a.z) * .05
    return [ax, ay, az]
  })
  fish.forEach((a, index) => {
    const f = acceleration[index]
    a.vx += f[0] * dt; a.vy += f[1] * dt; a.vz += f[2] * dt
    const speed = Math.hypot(a.vx, a.vy, a.vz)
    const desired = Math.min(3.2, Math.max(1.1, speed)) / Math.max(.001, speed)
    a.vx *= desired; a.vy *= desired; a.vz *= desired
    a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt
  })
}
