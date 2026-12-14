import { flight, ground, edge, type Run } from './game'

// Project the sub-step remainder for drawing only. Rules and contacts
// stay on the fixed clock even on 90 Hz and 144 Hz displays.
export function sample(r: Run) {
  const extra = r.dead ? 0 : r.elapsed
  const progress = r.air ? Math.min(1, r.progress + extra / flight) : 0
  const phase = progress * Math.PI
  return {
    distance: r.distance + r.speed * extra,
    x: 270 + r.side * edge * Math.cos(phase),
    y: ground - 38 * Math.sin(phase),
    progress,
  }
}

const ease = (x: number) => x * x * (3 - 2 * x)
export function hunterVisibility(time: number, lastHit: number, dead: boolean) {
  if (dead) return 1
  const elapsed = time - lastHit
  const intro = 1 - ease(Math.min(1, Math.max(0, (time - 0.72) / 0.68)))
  const warning =
    ease(Math.min(1, elapsed / 0.16)) *
    (1 - ease(Math.min(1, Math.max(0, (elapsed - 1.08) / 0.72))))
  return Math.max(intro, warning)
}

// The dash artwork points right. Mirror the input axis before rotating
// to keep the leading fist above the feet on either wall.
export function dashPose(side: Run['side']) {
  return { flipX: side === 1, angle: side * 90 }
}
