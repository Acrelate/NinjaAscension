import { expect, it } from 'vitest'
import { Run, type Kind } from '../../src/game'
import { keyboard } from '../../src/input'
import { zoneAt } from '../../src/pursuit'

function encounter(kind: Kind, at: number) {
  const r = new Run(2)
  r.items = [{ kind, at, side: -1, x: r.x, phase: 0 }]
  return r
}
it('rewards countering late rather than jumping at the first warning', () => {
  const late = encounter('guard', 85)
  late.jump()
  for (let i = 0; i < 41; i++) late.tick()
  expect(late.chase.counters).toBe(1)
  expect(late.chase.charge).toBe(36)
  expect(late.bonus).toBe(300)
  const early = encounter('guard', 190)
  early.jump()
  for (let i = 0; i < 41; i++) early.tick()
  expect(early.chase.counters).toBe(0)
})
it('grants a single perfect dodge for clipping the warning zone', () => {
  const r = encounter('thorns', 110)
  r.jump()
  for (let i = 0; i < 120; i++) r.tick()
  expect(r.chase.hits).toBe(0)
  expect(r.chase.perfects).toBe(1)
  expect(r.bonus).toBe(150)
})
it('needs full charge, breaks a laser and ends after 1.15s', () => {
  const r = encounter('laser', 60)
  r.chase.charge = 99
  r.burst()
  expect(r.powered).toBe(false)
  r.chase.charge = 100
  r.burst()
  r.burst()
  expect(r.powered).toBe(true)
  expect(r.chase.bursts).toBe(1)
  for (let i = 0; i < 55; i++) r.tick()
  expect(r.chase.hits).toBe(0)
  expect(r.chase.charge).toBe(0)
  expect(r.bonus).toBe(100)
  for (let i = 0; i < 86; i++) r.tick()
  expect(r.powered).toBe(false)
  expect(keyboard('ShiftRight', false)).toBe('burst')
})
it('varies sectors and never repeats a theme within a circuit', () => {
  const route = (seed: number) =>
    [260, 350, 440, 530].map((m) => zoneAt(m, seed))
  expect(new Set(route(0)).size).toBe(4)
  expect(route(0)).not.toEqual(route(1))
  expect(zoneAt(259, 3)).toBe(0)
})
it('sustained frantic tapping costs distance but never causes unavoidable death', () => {
  const r = new Run(1)
  expect(r.chase.jump(0)).toBe(false)
  expect(r.chase.jump(0.4)).toBe(false)
  expect(r.chase.jump(0.8)).toBe(true)
  expect(r.chase.gap).toBe(45)
  r.chase.advance(5000, 3, 12)
  expect(r.chase.gap).toBe(34)
  r.chase.hit(12)
  expect(r.chase.gap).toBe(2)
  r.chase.hit(13)
  expect(r.chase.gap).toBe(0)
})
it('can reel back a dangerous gap by taking a midair seal', () => {
  const r = encounter('seal', 84)
  r.chase.gap = 9
  r.items[0].x = 270
  r.jump()
  for (let i = 0; i < 28; i++) r.tick()
  expect(r.chase.seals).toBe(1)
  expect(r.chase.gap).toBeGreaterThan(13)
  expect(r.bonus).toBe(250)
})
