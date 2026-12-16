import test from 'node:test'
import assert from 'node:assert/strict'
import { cameraLookOffset, interpolateDepth, isFloorStage, stages } from '../src/scene/depth.ts'
import { simulatePID } from '../src/simulations/pid.ts'
import { stepSchool } from '../src/simulations/boids.ts'

test('descent is continuous and crosses one persistent surface before open water', () => {
  assert.equal(interpolateDepth(-1), 8)
  assert.equal(interpolateDepth(20), -132)
  for (let i = 1; i < stages.length; i++) {
    assert.ok(stages[i].depth < stages[i - 1].depth)
    assert.ok(Math.abs(interpolateDepth(i + 1e-6) - interpolateDepth(i - 1e-6)) < .001)
  }
  assert.ok(interpolateDepth(0) > 0)
  assert.ok(interpolateDepth(1) < 0)
  assert.ok(Math.abs(cameraLookOffset(-1e-6) - cameraLookOffset(1e-6)) < .001)
})
test('the seabed stays hidden throughout the seven preceding stages', () => {
  for (let stage = 0; stage <= 6; stage++) assert.equal(isFloorStage(stage), false)
  assert.equal(isFloorStage(7), true)
})
test('PID responds to gains and a damped controller approaches the target', () => {
  assert.ok(simulatePID(0, 0, 0).every(point => point.position === 0))
  const damped = simulatePID(3, .3, 2)
  assert.ok(damped.every(point => Number.isFinite(point.position)))
  assert.ok(Math.abs(damped.at(-1).position - 1) < .1)
  const overshoot = gains => Math.max(...simulatePID(...gains).map(point => point.position))
  assert.ok(overshoot([8, 0, 6]) < overshoot([8, 0, 0]))
})
test('Boids separate close neighbors and remain finite with bounded speeds', () => {
  const fish = [{x:-.1,y:-10,z:-23,vx:1,vy:0,vz:0},{x:.1,y:-10,z:-23,vx:1,vy:0,vz:0}]
  stepSchool(fish, .1, -10)
  assert.ok(fish[1].x - fish[0].x > .2)
  for (let step = 0; step < 500; step++) stepSchool(fish, .02, -10)
  fish.forEach(item => { assert.ok(Object.values(item).every(Number.isFinite)); assert.ok(Math.hypot(item.vx,item.vy,item.vz) <= 3.2001) })
})
