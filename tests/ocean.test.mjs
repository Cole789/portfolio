import test from 'node:test'
import assert from 'node:assert/strict'
import { oceanWaves, sampleOcean } from '../src/scene/ocean.ts'

test('Gerstner surface has bounded nonfolding displacement and matching tangents', () => {
  assert.ok(oceanWaves.reduce((sum, wave) => sum + wave.steepness, 0) < 1)
  const amplitude = oceanWaves.reduce((sum, wave) => sum + wave.amplitude, 0)
  for (let t = 0; t < 12; t += .3) {
    const x = 3.2, z = -6.7, h = .0001
    const surface = sampleOcean(x, z, t)
    assert.ok(Math.abs(surface.point.y) <= amplitude)
    for (const axis of ['x', 'y', 'z']) {
      const tx = (sampleOcean(x+h,z,t).point[axis]-sampleOcean(x-h,z,t).point[axis])/(2*h)
      const tz = (sampleOcean(x,z+h,t).point[axis]-sampleOcean(x,z-h,t).point[axis])/(2*h)
      assert.ok(Math.abs(tx-surface.tangent[axis]) < 1e-6)
      assert.ok(Math.abs(tz-surface.binormal[axis]) < 1e-6)
    }
  }
  assert.notEqual(sampleOcean(3, 4, 0).point.y, sampleOcean(3, 4, 1).point.y)
})
