import type { Run } from './game'
export const fresh = () => ({
  version: 1,
  best: 0,
  lethal: false,
  lethalBest: 0,
  lethalScore: 0,
  score: 0,
  total: 0,
  kills: 0,
  coins: 0,
  peak: 0,
  games: 0,
  skin: 0,
  music: true,
  sound: true,
  motion: true,
})
export type Save = ReturnType<typeof fresh>
export const skins = [
  {
    name: '赤影',
    hint: '初始角色',
    open: () => true,
  },
  {
    name: '苍岚',
    hint: '累计攀爬 500 米',
    open: (s: Save) => s.total >= 500,
  },
  {
    name: '金翎',
    hint: '单局攀爬 300 米',
    open: (s: Save) => Math.max(s.best, s.lethalBest) >= 300,
  },
]
export const medals = [
  ['初登云端', 'games', 1, '完成首局'],
  ['凌空一跃', 'best', 100, '单局攀爬 100 米'],
  ['疾风连击', 'peak', 3, '达成 3 连击'],
  ['妖怪退散', 'kills', 25, '累计击败 25 个敌人'],
  ['点石成金', 'coins', 500, '累计收集 500 枚金币'],
  ['穿云破雾', 'total', 3000, '累计攀爬 3000 米'],
] as const
const key = 'ninja-ascension-v1'
export function parseSave(text: string | null) {
  if (!text) return
  try {
    const data = JSON.parse(text)
    if (!data || data.version !== 1) return
    const save = fresh()
    for (const k of Object.keys(save) as (keyof Save)[]) {
      if ((k === 'lethalBest' || k === 'lethalScore') && data[k] === undefined)
        continue
      if (k === 'lethal' || k === 'sound' || k === 'motion' || k === 'music') {
        if (typeof data[k] === 'boolean') save[k] = data[k]
      } else if (Number.isSafeInteger(data[k]) && data[k] >= 0)
        save[k] = data[k]
      else return
    }
    if (!skins[save.skin]?.open(save)) save.skin = 0
    return save
  } catch {
    return
  }
}
export function readSave() {
  try {
    return (
      parseSave(localStorage.getItem(key)) ??
      parseSave(localStorage.getItem(key + '-backup')) ??
      fresh()
    )
  } catch {
    return fresh()
  }
}
export function writeSave(save: Save) {
  try {
    const prev = localStorage.getItem(key)
    if (parseSave(prev)) localStorage.setItem(key + '-backup', prev!)
    localStorage.setItem(key, JSON.stringify(save))
    return true
  } catch {
    return false
  }
}
export function finish(
  s: Save,
  r: Pick<Run, 'height' | 'score' | 'coins' | 'kills' | 'peak'> & {
    lethal?: boolean
  },
) {
  const old = { ...s }
  s.games++
  s.total += r.height
  s.kills += r.kills
  s.coins += r.coins
  if (r.lethal) {
    s.lethalBest = Math.max(s.lethalBest, r.height)
    s.lethalScore = Math.max(s.lethalScore, r.score)
  } else {
    s.best = Math.max(s.best, r.height)
    s.score = Math.max(s.score, r.score)
  }
  s.peak = Math.max(s.peak, r.peak)
  return [
    ...skins
      .filter((k) => !k.open(old) && k.open(s))
      .map((k) => '解锁 · ' + k.name),
    ...medals
      .filter(
        ([, key, target]) =>
          progress(s, key) >= target && progress(old, key) < target,
      )
      .map(([name]) => '成就 · ' + name),
  ]
}
export function progress(s: Save, key: (typeof medals)[number][1]) {
  return key === 'best' ? Math.max(s.best, s.lethalBest) : s[key]
}
export const record = (s: Save) => (s.lethal ? s.lethalBest : s.best)
