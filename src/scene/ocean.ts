// Deep-water Gerstner waves: omega² = gravity * wave number.
// Sum of steepness values stays below 1, preventing folded surface loops.
export const oceanWaves = [
  { direction: [1, .28], wavelength: 30, amplitude: .48, steepness: .08 },
  { direction: [.72, -.69], wavelength: 17, amplitude: .24, steepness: .07 },
  { direction: [-.3, 1], wavelength: 9, amplitude: .11, steepness: .05 },
  { direction: [.92, .4], wavelength: 4.6, amplitude: .045, steepness: .04 },
]

export function sampleOcean(x: number, z: number, time: number) {
  const point = { x, y: 0, z }
  const tangent = { x: 1, y: 0, z: 0 }, binormal = { x: 0, y: 0, z: 1 }
  for (const wave of oceanWaves) {
    const length = Math.hypot(...wave.direction)
    const dx = wave.direction[0] / length, dz = wave.direction[1] / length
    const k = 2 * Math.PI / wave.wavelength
    const phase = k * (dx * x + dz * z) - Math.sqrt(9.81 * k) * time
    const sin = Math.sin(phase), cos = Math.cos(phase), q = wave.steepness
    point.x += dx * q / k * cos
    point.y += wave.amplitude * sin
    point.z += dz * q / k * cos
    tangent.x -= q * dx * dx * sin
    tangent.y += wave.amplitude * k * dx * cos
    tangent.z -= q * dx * dz * sin
    binormal.x -= q * dx * dz * sin
    binormal.y += wave.amplitude * k * dz * cos
    binormal.z -= q * dz * dz * sin
  }
  return { point, tangent, binormal }
}

export const oceanGLSL = `
void addWave(vec2 direction, float wavelength, float amplitude, float steepness,
             vec2 origin, float time, inout vec3 p, inout vec3 tx, inout vec3 tz) {
  vec2 d=normalize(direction);
  float k=6.28318530718/wavelength;
  float phase=k*dot(d,origin)-sqrt(9.81*k)*time;
  float s=sin(phase),c=cos(phase);
  p+=vec3(d.x*steepness/k*c,amplitude*s,d.y*steepness/k*c);
  tx+=vec3(-steepness*d.x*d.x*s,amplitude*k*d.x*c,-steepness*d.x*d.y*s);
  tz+=vec3(-steepness*d.x*d.y*s,amplitude*k*d.y*c,-steepness*d.y*d.y*s);
}
void oceanSurface(vec2 origin,float time,out vec3 p,out vec3 normal) {
  p=vec3(origin.x,0.0,origin.y);
  vec3 tx=vec3(1.0,0.0,0.0),tz=vec3(0.0,0.0,1.0);
  ${oceanWaves.map(w => `addWave(vec2(${w.direction.map(n => n.toFixed(3)).join(',')}),${w.wavelength.toFixed(3)},${w.amplitude.toFixed(3)},${w.steepness.toFixed(3)},origin,time,p,tx,tz);`).join('\n')}
  normal=normalize(cross(tz,tx));
}`
