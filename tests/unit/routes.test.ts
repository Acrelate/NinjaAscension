import { it, expect } from 'vitest'
import { Run, type Kind } from '../../src/game'
const dangers = new Set(['thorns', 'crow', 'guard', 'wheel', 'wisp', 'laser'])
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
      if (r.dead || r.chase.hits)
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
    if (kind === 'boost')
      expect(r.speed).toBeCloseTo((252 + 98 * r.level) * 1.25)
    if (kind === 'shield') {
      expect(r.shield - r.time).toBeCloseTo(8, 10)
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
    if (r.dead || r.chase.hits)
      throw new Error('route blocked at ' + r.distance)
    peak = Math.max(peak, r.items.length)
  }
  expect(r.height).toBeGreaterThan(20000)
  expect(peak).toBeLessThan(50)
  expect(r.speed).toBeLessThanOrEqual(437.5)
})

it('makes the first 100m require repeated changes and introduces a switchback', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = new Run(seed)
    r.distance = 100 * 24
    r.spawn()
    const rows = r.items.filter(
      (o) => dangers.has(o.kind) && o.at <= r.distance,
    )
    expect(rows.slice(0, 5).map((o) => o.side)).toEqual([-1, 1, -1, 1, -1])
    expect(rows.slice(3, 5).map((o) => o.kind)).toEqual(['thorns', 'thorns'])
    expect(rows[4].at - rows[3].at).toBeLessThan(255)
  }
})
it('ramps up during the first 300m and preserves the boost cap', () => {
  const r = new Run(0)
  const caveIn = new Run(1)
  caveIn.distance = 150 * 24
  expect(caveIn.zone).toBe(3)
  expect(caveIn.speed).toBeCloseTo(301 * 1.14)
  expect(r.speed).toBe(252)
  r.distance = 150 * 24
  expect(r.speed).toBe(301)
  r.distance = 300 * 24
  expect(r.speed).toBe(350)
  r.distance *= 10
  r.boost = 5
  expect(r.speed).toBe(437.5)
})
it('keeps triple switchbacks playable throughout the boosted late game', () => {
  const r = new Run(99)
  r.items = []
  r.distance = 7200
  r.next = 7600
  r.index = 20
  r.boost = 100
  let count = 0
  for (let i = 0; i < 120 * 60; i++) {
    if (
      !r.air &&
      r.items.some(
        (o) =>
          dangers.has(o.kind) &&
          o.side === r.side &&
          o.at > r.distance &&
          o.at - r.distance <= 170,
      )
    ) {
      r.jump()
      count++
    }
    r.tick()
    r.boost = 100
    r.shield = 0
    if (r.dead || r.chase.hits) throw new Error('blocked at ' + r.height)
  }
  expect(count).toBeGreaterThan(70)
})
