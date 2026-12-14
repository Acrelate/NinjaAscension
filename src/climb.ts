// Introduce one new decision at a time. The hazards use their altitude
// when spawned, not the player's current height below the camera.
export const stages = [
  { start: 0, name: '换墙' },
  { start: 80, name: '折返' },
  { start: 160, name: '穿门' },
  { start: 260, name: '突袭' },
  { start: 400, name: '连门' },
  { start: 600, name: '极限' },
] as const
export function stageAt(meters: number) {
  let index = 0
  while (index + 1 < stages.length && meters >= stages[index + 1].start) index++
  return index
}
export const difficultyAt = (meters: number) => Math.min(1, meters / 600)
export function pace(meters: number, lethal: boolean) {
  const fraction = difficultyAt(meters)
  return lethal ? 310 + 200 * fraction : 240 + 214 * fraction
}
export function opening(meters: number, lethal: boolean) {
  const t = Math.sqrt(Math.max(0, Math.min(1, (meters - 160) / 440)))
  return lethal ? 132 - 52 * t : 152 - 60 * t
}
