import { expect, it } from 'vitest'
import { Run } from '../../src/game'
import { dashPose, sample, hunterVisibility } from '../../src/motion'
import { leg, stride, poses } from '../../src/stride'

it('withdraws after the brief intro and only returns on damage or capture', () => {
  const show = (t: number, last = -Infinity, dead = false) =>
    hunterVisibility(t, last, dead)
  expect(show(0)).toBe(1)
  expect(show(1.4)).toBeCloseTo(0)
  expect(show(45)).toBe(0)
  expect(show(45.3, 45)).toBe(1)
  expect(show(46.81, 45)).toBe(0)
  expect(show(65, 45)).toBe(0)
  expect(show(65, 45, true)).toBe(1)
})
it('keeps the legs joined and plants each foot at wall speed', () => {
  for (let i = 0; i < poses; i++) {
    const p = i / poses,
      a = leg(p),
      b = leg(((i + 1) % poses) / poses)
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(7)
    expect(Math.hypot(a.kneeX, a.kneeY)).toBeCloseTo(22)
    expect(Math.hypot(a.kneeX - a.x, a.kneeY - a.y)).toBeCloseTo(22)
    if ((i + 1) / poses < 0.32) expect(a.x - b.x).toBeCloseTo(stride / poses)
  }
})
it('draws a continuous scroll at non-divisors of the 120Hz simulation', () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    const r = new Run(2)
    let last = 0
    for (let i = 0; i < hz; i++) {
      const speed = r.speed
      r.advance(1 / hz)
      const pos = sample(r)
      expect(Math.abs((pos.distance - last) * hz - speed)).toBeLessThan(0.25)
      last = pos.distance
    }
  }
})
it('shows the landing at the right wall even between fixed ticks', () => {
  const r = new Run(7)
  r.jump()
  for (let i = 0; i < 34; i++) r.advance(0.01)
  expect(sample(r).x).toBeCloseTo(456)
  r.advance(0.01)
  expect(sample(r).x).toBeCloseTo(456)
  expect(r.side).toBe(1)
})

it('points the leading fist up on both walls', () => {
  for (const side of [-1, 1] as const) {
    const pose = dashPose(side)
    const forward = pose.flipX ? -1 : 1
    expect(forward * Math.sin((pose.angle * Math.PI) / 180)).toBeCloseTo(-1)
  }
})
