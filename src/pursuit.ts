export const zones = [
  '逃离高塔',
  '激光封锁',
  '夺金秘境',
  '高塔崩塌',
  '百鬼夜行',
] as const
// Shuffle the three events after each laser gate. The sector calculation
// is stateless so a row preview and the HUD always agree on its event.
const orders = [
  [2, 3, 4],
  [3, 4, 2],
  [4, 2, 3],
  [2, 4, 3],
  [3, 2, 4],
  [4, 3, 2],
]
export function zoneAt(height: number, seed: number) {
  if (height < 260) return 0
  const sector = Math.floor((height - 260) / 90)
  const slot = sector % 4
  if (!slot) return 1
  const order = ((seed >>> 0) + Math.floor(sector / 4) * 5) % orders.length
  return orders[order][slot - 1]
}

export const burstDuration = 1.15
export const hitCost = 32
// All timers use simulation time, including the grace period after damage.
export class Pursuit {
  gates = 0
  gap = 50
  charge = 0
  until = 0
  invulnerable = 0
  lastHit = -Infinity
  hits = 0
  perfects = 0
  counters = 0
  bursts = 0
  private lastJump = -1
  private rapid = 0
  jump(time: number) {
    this.rapid = time - this.lastJump < 0.45 ? this.rapid + 1 : 0
    this.lastJump = time
    if (this.rapid < 2 || time < this.until) return false
    this.gap = Math.max(Math.min(6, this.gap), this.gap - 5)
    return true
  }
  seals = 0

  advance(delta: number, zone: number, time: number) {
    if (time < this.until) return
    // Pressure alone cannot consume the last escape window. Even a player
    // without energy always has a route through the next obstacle.
    const drain = delta * (zone === 3 ? 0.039 : 0.022)
    this.gap = Math.max(
      Math.min(this.hits ? 6 : 34, this.gap),
      this.gap - drain,
    )
  }
  gain(meters: number, energy: number, time: number) {
    this.gap = Math.min(55, this.gap + meters)
    if (time >= this.until) this.charge = Math.min(100, this.charge + energy)
  }
  hit(time: number, lethal = false) {
    this.hits++
    this.lastHit = time
    this.gap = lethal ? 0 : Math.max(0, this.gap - hitCost)
    this.charge = Math.max(0, this.charge - 25)
    this.invulnerable = time + 0.42
  }
  burst(time: number) {
    if (time < this.until || this.charge < 100 || this.gap <= 0) return false
    this.charge = 0
    this.bursts++
    this.until = time + burstDuration
    this.gap = Math.min(55, this.gap + 14)
    return true
  }
}
