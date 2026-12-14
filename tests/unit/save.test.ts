import { expect, it } from 'vitest'
import { fresh, finish, parseSave, skins } from '../../src/save'
it('rejects corrupted saves and out of range selections', () => {
  expect(parseSave('!')).toBeUndefined()
  expect(parseSave('{"version":8}')).toBeUndefined()
  expect(parseSave(JSON.stringify({ ...fresh(), skin: 1 }))?.skin).toBe(0)
  expect(parseSave(JSON.stringify({ ...fresh(), skin: 999 }))?.skin).toBe(0)
})
it('unlocks both characters through play and restores records', () => {
  const s = fresh()
  const r = { height: 305, score: 3200, kills: 2, coins: 10, peak: 1 }
  expect(finish(s, r)).toContain('解锁 · 金翎')
  expect(finish(s, r)).toEqual(['解锁 · 苍岚'])
  expect(skins.every((k) => k.open(s))).toBe(true)
  s.skin = 1
  expect(parseSave(JSON.stringify(s))).toEqual(s)
})
