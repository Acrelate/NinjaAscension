import { expect, it } from 'vitest'
import { Run, step } from '../../src/game'
it('jumps and only buffers taps close to arrival', () => {
  const r = new Run()
  r.jump()
  r.jump()
  for (let i = 0; i < 43; i++) r.tick()
  expect(r.side).toBe(1)
  expect(r.air).toBe(0)
  r.jump()
  for (let i = 0; i < 40; i++) r.tick()
  r.jump()
  r.tick()
  expect(r.side).toBe(-1)
  expect(r.air).toBeGreaterThan(0)
})
it('climbs the same distance at different rendering rates', () => {
  for (const fps of [30, 60, 120]) {
    const r = new Run()
    for (let i = 0; i < fps * 2; i++) r.advance(1 / fps)
    expect(Math.abs(r.time - 2)).toBeLessThanOrEqual(step + 0.0001)
    expect(r.height).toBe(21)
    expect(r.coins).toBe(4)
    expect(r.score).toBe(230)
  }
})
it('takes a hit then gets caught when idle', () => {
  const r = new Run()
  for (let i = 0; i < 40; i++) r.advance(0.1)
  expect(r.chase.hits).toBe(1)
  expect(r.dead).toBe(false)
  for (let i = 0; i < 26; i++) r.advance(0.1)
  expect(r.dead).toBe(true)
})
it('defeats a crow while airborne', () => {
  const r = new Run()
  r.items = [{ at: 18, side: -1, x: 84, kind: 'crow', phase: 0 }]
  r.jump()
  r.tick()
  expect(r.kills).toBe(1)
  expect(r.dead).toBe(false)
})
