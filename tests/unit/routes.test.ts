import { it, expect } from 'vitest'
import { Run, flight, type Kind } from '../../src/game'
const dangers = new Set(['thorns', 'crow', 'guard', 'wheel', 'wisp', 'laser'])
function dodge(r: Run) {
  if (r.air) return false
  // A gate tests mid-flight alignment. Other hazards require reading the lane.
  const next = r.items.find(
    (o) =>
      o.at > r.distance &&
      (o.kind === 'gate' || (dangers.has(o.kind) && o.side === r.side)),
  )
  if (!next) return false
  const lead =
    next.kind === 'gate'
      ? (r.speed * flight) / 2
      : Math.max(155, r.speed * 0.39)
  if (next.at - r.distance > lead) return false
  r.jump()
  return true
}
it('finds a playable path on 10,000 seeds across speeds without relying on shields', () => {
  for (let seed = 0; seed < 10000; seed++) {
    const r = new Run(seed, seed % 2 === 0)
    r.items = []
    r.distance = (seed % 101) * 235
    r.index = seed % 31
    r.next = r.distance + 370
    const end = r.distance + 1800
    r.side = seed % 2 === 1 ? 1 : -1
    if (seed % 3 === 0) r.boost = 30
    while (r.distance < end) {
      dodge(r)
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
    if (kind === 'boost') {
      expect(r.speed).toBeCloseTo(240 + 214 * r.level)
      r.time += 0.4
      expect(r.speed).toBeCloseTo((240 + 214 * r.level) * 1.15)
      r.time = r.boost - 0.01
      expect(r.speed).toBeLessThan(242)
    }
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
    dodge(r)
    r.tick()
    if (r.dead || r.chase.hits)
      throw new Error('route blocked at ' + r.distance)
    peak = Math.max(peak, r.items.length)
  }
  expect(r.height).toBeGreaterThan(20000)
  expect(peak).toBeLessThan(50)
  expect(r.speed).toBeLessThanOrEqual(540)
})

it('introduces turns, isolated gates, sectors and pairs in order', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = new Run(seed, seed % 2 === 1)
    r.distance = 1000 * 24
    r.spawn()
    const rows = r.items.filter((o) => dangers.has(o.kind) || o.kind === 'gate')
    expect(rows.slice(0, 3).map((o) => o.side)).toEqual([-1, 1, -1])
    expect(
      rows
        .filter((o) => o.at < 80 * 24)
        .every((o) => ['thorns', 'crow'].includes(o.kind)),
    ).toBe(true)
    const firstGate = rows.find((o) => o.kind === 'gate')!
    expect(firstGate.at / 24).toBeGreaterThanOrEqual(160)
    expect(firstGate.at / 24).toBeLessThan(185)
    for (const [i, o] of rows.entries()) {
      if (o.kind === 'laser' && o.at < 260 * 24) throw Error('early laser')
      if (o.kind === 'gate' && rows[i + 1]?.kind === 'gate' && o.at < 400 * 24)
        throw Error('early pair')
    }
  }
})
it('raises base pace and tightens the timing window without sector speed jumps', () => {
  for (const lethal of [true, false]) {
    const r = new Run(0, lethal)
    expect(r.speed).toBe(lethal ? 310 : 240)
    for (let h = 1; h <= 650; h++) {
      const speed = r.speed,
        window = r.gateWindow
      r.distance = h * 24
      if (r.speed < speed || r.speed - speed > 0.36 || r.gateWindow > window)
        throw Error('jump at ' + h)
    }
    expect(r.speed).toBe(lethal ? 510 : 454)
    r.chase.charge = 100
    r.burst()
    expect(r.speed).toBe(540)
  }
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
    if (dodge(r)) count++
    r.tick()
    r.boost = 100
    r.shield = 0
    if (r.dead || r.chase.hits) throw new Error('blocked at ' + r.height)
  }
  expect(count).toBeGreaterThan(70)
})
it('punishes the old fixed early dodge and rewards crossing the middle', () => {
  for (const delay of [0, 0.17, 0.4]) {
    const r = new Run(0, true)
    r.items = [{ kind: 'gate', at: r.speed * delay, x: 270, side: 1, phase: 0 }]
    r.jump()
    for (let i = 0; i < 60 && !r.dead; i++) r.tick()
    expect(r.dead).toBe(delay !== 0.17)
    expect(r.chase.gates).toBe(delay === 0.17 ? 1 : 0)
  }
})
it('catches an early-only player across full runs even with free pickups', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = new Run(seed)
    while (!r.dead && r.height < 900) {
      if (
        !r.air &&
        r.items.some(
          (o) =>
            o.at > r.distance &&
            o.at - r.distance <= Math.max(148, r.speed * 0.45) &&
            (o.kind === 'gate' || (dangers.has(o.kind) && o.side === r.side)),
        )
      )
        r.jump()
      r.tick()
    }
    expect(r.dead).toBe(true)
  }
})
it('exposes no shields on lethal runs and ends on the first mistake', () => {
  const r = new Run(3, true)
  r.distance = 24000
  r.spawn()
  expect(r.items.some((o) => o.kind === 'shield')).toBe(false)
  const idle = new Run(3, true)
  for (let i = 0; i < 360 && !idle.dead; i++) idle.tick()
  expect(idle.chase.hits).toBe(1)
  expect(idle.dead).toBe(true)
})
