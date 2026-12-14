import { it, expect } from 'vitest'
import { Run, type Kind } from '../../src/game'
const dangers = new Set(['thorns', 'crow', 'guard', 'wheel', 'wisp'])
it('finds a playable path on 10,000 seeds across speeds without relying on shields', () => {
  for (let seed = 0; seed < 10000; seed++) {
    const r = new Run(seed)
    r.items = []
    r.distance = (seed % 101) * 235
    r.index = seed % 31
    r.next = r.distance + 370
    const end = r.distance + 1800
    r.side = seed % 2 === 1 ? 1 : -1
    if (seed % 3 === 0) r.boost = 30
    while (r.distance < end) {
      // Obstacles are avoided by deciding about 0.45s before contact.
      if (
        !r.air &&
        r.items.some(
          (o) =>
            dangers.has(o.kind) &&
            o.side === r.side &&
            o.at > r.distance &&
            o.at - r.distance <= Math.max(148, r.speed * 0.45),
        )
      )
        r.jump()
      r.tick()
      r.shield = 0
      if (r.dead)
        throw new Error('unreachable seed ' + seed + ' at ' + r.distance)
    }
  }
}, 30000)
function near(kind: Kind) {
  const r = new Run(25)
  r.items = [{ at: 1, side: -1, x: r.x, kind, phase: 0 }]
  r.tick()
  return r
}
it('expires the magnet and acceleration, and consumes a shield exactly once', () => {
  for (const kind of ['boost', 'magnet', 'shield'] as const) {
    const r = near(kind)
    expect(r[kind]).toBeGreaterThan(0)
    if (kind === 'boost') expect(r.speed).toBeGreaterThan(245)
    if (kind === 'shield') {
      r.items = [{ at: 2, side: -1, x: r.x, kind: 'wheel', phase: 0 }]
      r.tick()
      expect(r.dead).toBe(false)
      expect(r.shield).toBe(0)
    }
    r.time = 15
    expect(r[kind]).toBeLessThan(r.time)
  }
})
it('scores combos, expires them and does not double count', () => {
  const r = near('coin')
  expect(r.score).toBe(5)
  r.jump()
  for (let i = 0; i < 5; i++) {
    r.items.push({
      at: r.distance + r.lift,
      x: r.x,
      side: -1,
      kind: 'guard',
      phase: 0,
    })
    r.tick()
  }
  expect(r.bonus).toBe(1200)
  expect(r.peak).toBe(5)
  r.time += 6
  r.tick()
  expect(r.combo).toBe(0)
  expect(r.kills).toBe(5)
})
it('bounds live items while climbing for 30 simulated minutes', () => {
  const r = new Run(451)
  let peak = 0
  for (let i = 0; i < 1800 * 120; i++) {
    if (
      !r.air &&
      r.items.some(
        (o) =>
          dangers.has(o.kind) &&
          o.side === r.side &&
          o.at > r.distance &&
          o.at - r.distance <= Math.max(148, r.speed * 0.45),
      )
    )
      r.jump()
    r.tick()
    if (r.dead) throw new Error('route blocked at ' + r.distance)
    peak = Math.max(peak, r.items.length)
  }
  expect(r.height).toBeGreaterThan(20000)
  expect(peak).toBeLessThan(50)
  expect(r.speed).toBeLessThanOrEqual(437.5)
})
