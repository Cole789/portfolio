export function simulatePID(kp: number, ki: number, kd: number) {
  const points: { time: number; position: number }[] = []
  let position = 0
  let velocity = 0
  let integral = 0
  const dt = .01
  for (let step = 0; step <= 800; step++) {
    const error = 1 - position
    const candidateIntegral = Math.max(-5, Math.min(5, integral + error * dt))
    const raw = kp * error + ki * candidateIntegral - kd * velocity
    const force = Math.max(-8, Math.min(8, raw))
    if (Math.abs(raw) <= 8 || Math.sign(error) !== Math.sign(raw)) integral = candidateIntegral
    velocity += (force - .8 * velocity) * dt
    position += velocity * dt
    if (step % 4 === 0) points.push({ time: step * dt, position })
  }
  return points
}
