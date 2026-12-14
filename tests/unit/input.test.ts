import { expect, it } from 'vitest'
import { keyboard } from '../../src/input'
it('normalizes keys without repeating jumps', () => {
  expect(keyboard('Space', false)).toBe('jump')
  expect(keyboard('Space', true)).toBeUndefined()
  expect(keyboard('Escape', false)).toBe('pause')
  expect(keyboard('Enter', false)).toBe('enter')
})
