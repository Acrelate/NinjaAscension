import { Pursuit, zoneAt } from './pursuit'
import { difficultyAt, opening, pace, stageAt, stages } from './climb'
export type Side = -1 | 1
export type Kind =
  | 'gate'
  | 'thorns'
  | 'laser'
  | 'seal'
  | 'crow'
  | 'guard'
  | 'wisp'
  | 'wheel'
  | 'coin'
  | 'shield'
  | 'magnet'
  | 'boost'
export interface Item {
  kind: Kind
  side: Side
  at: number
  x: number
  phase: number
  close?: boolean
  cleared?: boolean
}
export type Signal =
  | 'thread'
  | 'jump'
  | 'perfect'
  | 'counter'
  | 'rush'
  | 'burst'
  | 'smash'
  | 'seal'
  | 'wave'
  | 'caught'
  | 'land'
  | 'hit'
  | 'defeat'
  | 'coin'
  | 'shield'
  | 'boost'
  | 'magnet'
  | 'break'
  | 'blocked'
export const step = 1 / 120,
  flight = 0.34,
  ground = 682,
  edge = 186
const center = 270
const unitsPerMeter = 24
export function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export class Run {
  time = 0
  distance = 0
  elapsed = 0
  side: Side = -1
  air = 0
  buffered = 0
  dead = false
  chase = new Pursuit()
  get zone() {
    return zoneAt(this.height, this.seed)
  }
  get powered() {
    return this.time < this.chase.until
  }
  burst() {
    if (this.dead || !this.chase.burst(this.time)) return
    this.onSignal('burst', this.x, this.y)
  }
  kills = 0
  coins = 0
  combo = 0
  peak = 0
  bonus = 0
  lastKill = -10
  shield = 0
  boost = 0
  private boostedAt = -Infinity
  magnet = 0
  gateMiss: 'early' | 'late' | 'idle' = 'idle'
  private jumpedAt = -1
  cause: Kind = 'thorns'
  items: Item[] = []
  private lastSide: Side = 1
  private repeated = false
  private returnJumps = 0
  private nextBurst = 4
  private nextGate = 0
  private paired = false
  readonly lethal: boolean
  // The moving bars pulse once when they reach the player's apex line.
  get gateRadius() {
    return opening(this.height, this.lethal)
  }
  get gateWindow() {
    return (Math.asin(this.gateRadius / edge) * flight) / Math.PI
  }
  next = 760
  index = 0
  private readonly seed: number
  rng: () => number
  onSignal: (event: Signal, x: number, y: number) => void = () => {}
  constructor(seed = Date.now(), lethal = false) {
    this.lethal = lethal
    this.seed = seed
    this.rng = randomFrom(seed)
    this.spawn()
  }
  get height() {
    return Math.floor(this.distance / unitsPerMeter)
  }
  get score() {
    return 10 * this.height + 5 * this.coins + this.bonus
  }
  get level() {
    return difficultyAt(this.distance / unitsPerMeter)
  }
  get stage() {
    return stageAt(this.height)
  }
  get speed() {
    const base = pace(this.distance / unitsPerMeter, this.lethal)
    const wind = Math.min(
      1,
      Math.max(
        0,
        Math.min(this.boost - this.time, this.time - this.boostedAt) / 0.4,
      ),
    )
    return this.powered ? 540 : base * (1 + 0.15 * wind)
  }
  get progress() {
    return this.air ? 1 - this.air / flight : 0
  }
  get x() {
    return center + this.side * edge * Math.cos(Math.PI * this.progress)
  }
  get lift() {
    return 38 * Math.sin(Math.PI * this.progress)
  }
  get y() {
    return ground - this.lift
  }
  jump() {
    if (this.dead) return
    if (this.air) {
      if (this.air <= 0.11) this.buffered = 1
      return
    }
    this.air = flight
    this.jumpedAt = this.time
    if (this.chase.jump(this.time)) this.onSignal('rush', this.x, this.y)
    this.onSignal('jump', this.x, this.y)
  }
  spawn() {
    // Staggered rows share one timing budget. Even the shortest interval
    // between forced jumps exceeds a full flight at maximum boost.
    while (this.next < this.distance + 1100) {
      const n = this.index++,
        at = this.next
      const meters = at / unitsPerMeter
      const difficulty = difficultyAt(meters)
      const stage = stageAt(meters)
      // Reserve extra space on exit for landing then dodging either wall.
      // Paired gates always require two distinct, timed crossovers.
      if (stage >= 2 && n >= this.nextGate && !this.returnJumps) {
        this.items.push({ kind: 'gate', at, side: 1, x: center, phase: 0 })
        this.paired =
          !this.paired && stage >= 4 && this.rng() < (stage === 5 ? 0.55 : 0.32)
        this.nextGate =
          n +
          (this.paired
            ? 1
            : (stage === 2 ? 6 : this.lethal ? 3 : 4) +
              Math.floor(this.rng() * 3))
        this.next += this.paired
          ? 237 + (1 - difficulty) * 145 + this.rng() * 65
          : 339 + this.rng() * 35
        this.lastSide = this.rng() < 0.5 ? 1 : -1
        this.repeated = false
        continue
      }
      const returning = this.returnJumps > 0
      const burst =
        stage >= 1 &&
        n >= this.nextBurst &&
        !returning &&
        (stage !== 1 || meters + 15 < stages[2].start)
      const opposite: Side = this.lastSide === 1 ? -1 : 1
      const repeat =
        n > 2 &&
        !burst &&
        !returning &&
        !this.repeated &&
        this.rng() < (stage === 0 ? 0 : 0.3 + 0.08 * difficulty)
      const side = repeat ? this.lastSide : opposite
      this.lastSide = side
      this.repeated = repeat
      const add = (
        kind: Kind,
        offset = 0,
        lane: Side = side,
        x = center + lane * edge,
      ) => {
        this.items.push({
          kind,
          at: at + offset,
          side: lane,
          x,
          phase: this.rng() * 6,
        })
      }
      const pool: Kind[] = [
        'crow',
        'thorns',
        'guard',
        'wheel',
        'wisp',
        'thorns',
      ]
      let kind: Kind
      if (n === 0 || burst || returning) kind = 'thorns'
      else if (stage === 0) kind = n === 2 ? 'crow' : 'thorns'
      else if (stage === 1) kind = n % 2 ? 'wheel' : 'crow'
      else kind = pool[Math.floor(this.rng() * pool.length)]
      const zone = zoneAt(at / unitsPerMeter, this.seed)
      if (!burst && !returning) {
        if (zone === 1) kind = 'laser'
        if (zone === 4) kind = n % 2 ? 'guard' : 'wisp'
      }
      add(kind)
      if (zone === 2 || (stage >= 1 && n % 5 === 1)) {
        // Cross the centre just before contact to take the risky gold seal.
        add('seal', -12, side, center)
      }
      const safe: Side = side === 1 ? -1 : 1
      if (n === 0) {
        for (let i = 0; i < 4; i++) add('coin', -592 + i * 62)
      }
      // Only draw a switch arc when the preceding wall is actually clear.
      // A repeat rewards staying put, a burst shows a short zigzag.
      if (returning) {
        for (let i = 1; i <= 3; i++)
          add(
            'coin',
            -165 + 38 * i,
            side,
            center + side * edge * Math.cos((i * Math.PI) / 4),
          )
      } else if (
        !repeat &&
        (kind === 'thorns' || kind === 'wheel' || kind === 'laser')
      ) {
        // Leave space for the pickup on the preceding safe wall.
        const first = n % 6 === 3 ? 1 : 0
        for (let i = first; i < 5; i++)
          add(
            'coin',
            -184 +
              (this.speed * flight * i) / 4 +
              38 * Math.sin((i * Math.PI) / 4),
            side,
            center + side * edge * Math.cos((i * Math.PI) / 4),
          )
      } else {
        for (let i = 0; i < 3; i++) add('coin', -96 + i * 54, safe)
      }
      if (burst) {
        this.returnJumps = stage >= 3 && this.rng() < 0.65 * difficulty ? 2 : 1
        this.nextBurst = n + this.returnJumps + 3 + Math.floor(this.rng() * 3)
      } else if (returning) this.returnJumps--
      if (this.returnJumps) {
        this.next += 335 - difficulty * 126 + this.rng() * 21
        continue
      }
      if (stage >= 2 && n % 10 === 6) {
        const powers = ['shield', 'magnet', 'boost'] as const
        add(powers[this.lethal ? 1 : Math.floor(this.rng() * 3)], 64, safe)
      }
      if (
        stage >= 3 &&
        zone !== 1 &&
        !returning &&
        this.rng() < difficulty * 0.32
      ) {
        add('guard', 110)
        this.next += 110
      }
      this.next += 390 + this.rng() * 56 - 163 * difficulty
    }
  }
  private collide(o: Item) {
    const isEnemy = o.kind === 'crow' || o.kind === 'guard' || o.kind === 'wisp'
    const dy = o.at - this.distance - this.lift,
      dx = o.x - this.x
    const event = (id: Signal) => this.onSignal(id, o.x, this.y - dy)
    if (o.kind === 'seal') {
      if (Math.hypot(dx, dy) > 48) return false
      this.chase.seals++
      this.bonus += 250
      this.chase.gain(7, 22, this.time)
      event('seal')
      return true
    }
    if (o.kind === 'coin') {
      if (this.magnet > this.time && Math.hypot(dx, dy) < 410) {
        o.x -= dx * 0.14
        o.at -= dy * 0.14
      }
      if (Math.hypot(dx, dy) > 48) return false
      this.coins++
      this.chase.gain(0, 1, this.time)
      event('coin')
      return true
    }
    if (o.kind === 'shield' || o.kind === 'magnet' || o.kind === 'boost') {
      if (Math.abs(dx) > 53 || Math.abs(dy) > 50) return false
      if (o.kind === 'boost' && this.boost <= this.time)
        this.boostedAt = this.time
      this[o.kind] = this.time + (o.kind === 'boost' ? 5 : 8)
      event(o.kind)
      return true
    }
    if (o.kind === 'gate') {
      if (o.at > this.distance) return false
      if (this.powered) {
        this.bonus += 100
        this.onSignal('smash', this.x, this.y)
      } else if (Math.abs(this.x - center) <= this.gateRadius) {
        this.chase.gates++
        this.chase.gain(10, 18, this.time)
        this.bonus += 350
        this.onSignal('thread', this.x, this.y)
      } else {
        const since = this.time - this.jumpedAt
        this.gateMiss =
          since > 0.52 ? 'idle' : since > flight / 2 ? 'early' : 'late'
        this.damage('gate')
      }
      return true
    }
    if (o.cleared) return false
    const ahead = o.at - this.distance
    if (ahead < -65) {
      o.cleared = true
      if (o.close && !isEnemy && !this.powered) {
        this.bonus += 150
        this.chase.perfects++
        this.chase.gain(14, 26, this.time)
        event('perfect')
      } else this.chase.gain(3, 2, this.time)
      return false
    }
    const attack = isEnemy && this.air > 0
    const radius = o.kind === 'laser' ? 110 : 48
    const vertical = o.kind === 'laser' ? 34 : 45
    if (
      !isEnemy &&
      Math.abs(dx) <= radius &&
      dy > vertical &&
      dy <= vertical + 32
    )
      o.close = true
    if (
      Math.abs(dy) > (attack ? 64 : vertical) ||
      Math.abs(dx) > (attack ? 72 : radius)
    )
      return false
    if (this.powered) {
      this.bonus += 100
      if (isEnemy) this.kills++
      event('smash')
      return true
    }
    if (attack) {
      const perfect = this.progress < 0.34 && ahead >= 40 && ahead <= 106
      this.kills++
      this.combo++
      this.peak = Math.max(this.combo, this.peak)
      this.lastKill = this.time
      this.bonus += (o.kind === 'crow' ? 50 : 100) * Math.min(3, this.combo)
      if (perfect) {
        this.chase.counters++
        this.bonus += 200
      }
      this.chase.gain(perfect ? 18 : 10, perfect ? 36 : 12, this.time)
      event(perfect ? 'counter' : 'defeat')
      return true
    }
    this.damage(o.kind)
    return true
  }
  private damage(kind: Kind) {
    if (this.time < this.chase.invulnerable) return
    this.combo = 0
    if (!this.lethal && this.shield > this.time) {
      this.shield = 0
      this.onSignal('blocked', this.x, this.y)
      return
    }
    this.cause = kind
    this.chase.hit(this.time, this.lethal)
    this.dead = this.chase.gap <= 0
    this.onSignal(this.dead ? 'caught' : 'hit', this.x, this.y)
  }
  advance(seconds: number) {
    this.elapsed += Math.min(seconds, 0.1)
    while (this.elapsed >= step && !this.dead) {
      this.elapsed -= step
      this.tick()
    }
  }
  tick() {
    this.time += step
    const zone = this.zone,
      delta = this.speed * step
    this.distance += delta
    if (this.zone !== zone) this.onSignal('wave', center, 380)
    this.chase.advance(delta, zone, this.time)
    if (this.air) {
      this.air = Math.max(0, this.air - step)
      if (!this.air) {
        this.side = this.side === 1 ? -1 : 1
        this.onSignal('land', this.x, this.y)
        if (this.buffered) {
          this.buffered = 0
          this.jump()
        }
      }
    }
    this.spawn()
    for (let i = this.items.length - 1; i >= 0; i--) {
      const o = this.items[i]
      if (o.at < this.distance - 345) {
        this.items.splice(i, 1)
        continue
      }
      if (o.kind === 'crow')
        o.x = center + o.side * (163 + 21 * Math.cos(o.phase + this.time * 3.6))
      if (o.kind === 'wheel')
        o.x = center + o.side * (166 + 26 * Math.sin(o.phase + this.time * 4))
      if (o.kind === 'wisp')
        o.x =
          center +
          o.side *
            (123 + 61 * Math.cos(o.phase + this.time * (3 + this.level * 2)))
      // Mark a wall before a lunge. Lock on to that wall, never the player.
      const ahead = o.at - this.distance
      if (o.kind === 'crow' || o.kind === 'wisp' || o.kind === 'guard') {
        if (ahead < 330) {
          const lean = Math.max(0, Math.min(1, (ahead - 95) / 135))
          const target = center + o.side * (edge - 68 * lean)
          if (o.kind === 'guard') o.x = center + o.side * edge
          o.x += (target - o.x) * Math.min(1, (330 - ahead) / 100)
        }
      }
      if (this.collide(o)) this.items.splice(i, 1)
      if (this.dead) break
    }
    if (this.combo && this.time - this.lastKill > 5) {
      if (this.combo > 1) this.onSignal('break', this.x, this.y)
      this.combo = 0
    }
  }
}
