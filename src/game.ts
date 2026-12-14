export type Side = -1 | 1
export type Kind =
  | 'thorns'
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
}
export type Signal =
  | 'jump'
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
  kills = 0
  coins = 0
  combo = 0
  peak = 0
  bonus = 0
  lastKill = -10
  shield = 0
  boost = 0
  magnet = 0
  cause: Kind = 'thorns'
  items: Item[] = []
  next = 760
  index = 0
  rng: () => number
  onSignal: (event: Signal, x: number, y: number) => void = () => {}
  constructor(seed = Date.now()) {
    this.rng = randomFrom(seed)
    this.spawn()
  }
  get height() {
    return Math.floor(this.distance / 24)
  }
  get score() {
    return 10 * this.height + 5 * this.coins + this.bonus
  }
  get level() {
    return Math.min(1, this.distance / 22000)
  }
  get speed() {
    return (208 + this.level * 142) * (this.boost > this.time ? 1.25 : 1)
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
      if (this.air <= 0.08) this.buffered = 1
      return
    }
    this.air = flight
    this.onSignal('jump', this.x, this.y)
  }
  spawn() {
    // Every hostile in a row stays on its declared side. Even at boosted top
    // speed, the clear span between two rows covers a complete switch.
    while (this.next < this.distance + 1100) {
      const n = this.index++,
        at = this.next
      const side: Side = n === 0 ? -1 : n === 1 ? 1 : this.rng() < 0.5 ? -1 : 1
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
      const pool: Kind[] = ['crow', 'thorns', 'guard', 'wheel', 'wisp']
      const kind =
        n === 0
          ? 'thorns'
          : n === 1
            ? 'crow'
            : pool[Math.floor(this.rng() * Math.min(5, 2 + Math.floor(n / 3)))]
      add(kind)
      const safe = side === 1 ? -1 : 1
      if (n === 0) {
        for (let i = 0; i < 4; i++) add('coin', -592 + i * 62)
      }
      // A short arc of coins marks the ideal jump window.
      if (n % 3 !== 1) {
        for (let i = 0; i < 5; i++)
          add(
            'coin',
            -192 + this.speed * 0.085 * i + 38 * Math.sin((i * Math.PI) / 4),
            side,
            center + side * edge * Math.cos((i * Math.PI) / 4),
          )
      } else {
        for (let i = 0; i < 3; i++) add('coin', -96 + i * 54, safe)
      }
      if (n % 4 === 2) {
        const powers = ['shield', 'magnet', 'boost'] as const
        add(powers[Math.floor(this.rng() * 3)], 64, safe)
      }
      if (n > 10 && this.rng() < this.level * 0.45) {
        add('guard', 110)
        this.next += 110
      }
      this.next += 446 + this.rng() * 68 - 126 * this.level
    }
  }
  private collide(o: Item) {
    const isEnemy = o.kind === 'crow' || o.kind === 'guard' || o.kind === 'wisp'
    const dy = o.at - this.distance - this.lift,
      dx = o.x - this.x
    const event = (id: Signal) => this.onSignal(id, o.x, this.y - dy)
    if (o.kind === 'coin') {
      if (this.magnet > this.time && Math.hypot(dx, dy) < 410) {
        o.x -= dx * 0.14
        o.at -= dy * 0.14
      }
      if (Math.hypot(dx, dy) > 48) return false
      this.coins++
      event('coin')
      return true
    }
    if (o.kind === 'shield' || o.kind === 'magnet' || o.kind === 'boost') {
      if (Math.abs(dx) > 53 || Math.abs(dy) > 50) return false
      this[o.kind] =
        this.time + (o.kind === 'shield' ? 14 : o.kind === 'magnet' ? 8 : 5)
      event(o.kind)
      return true
    }
    const attack = isEnemy && this.air > 0
    if (Math.abs(dy) > (attack ? 64 : 45) || Math.abs(dx) > (attack ? 72 : 48))
      return false
    if (attack) {
      this.kills++
      this.combo++
      this.peak = Math.max(this.combo, this.peak)
      this.lastKill = this.time
      this.bonus += (o.kind === 'crow' ? 50 : 100) * Math.min(3, this.combo)
      event('defeat')
      return true
    }
    if (this.shield > this.time) {
      this.shield = 0
      this.combo = 0
      event('blocked')
      return true
    }
    this.cause = o.kind
    this.dead = true
    this.onSignal('hit', this.x, this.y)
    return false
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
    this.distance += this.speed * step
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
        o.x = center + o.side * (164 + 32 * Math.sin(o.phase + this.time * 4))
      if (o.kind === 'wisp')
        o.x =
          center +
          o.side *
            (123 + 61 * Math.cos(o.phase + this.time * (3 + this.level * 2)))
      if (this.collide(o)) this.items.splice(i, 1)
      if (this.dead) break
    }
    if (this.combo && this.time - this.lastKill > 5) {
      if (this.combo > 1) this.onSignal('break', this.x, this.y)
      this.combo = 0
    }
  }
}
