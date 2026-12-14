import { expect, it, vi } from 'vitest'
import { Sound } from '../../src/sound'

it('coalesces pending audio requests and retries device interruption', async () => {
  const resume = vi.fn().mockRejectedValueOnce(
    new DOMException('Navigated away from page', 'InvalidStateError'),
  ).mockResolvedValue(undefined)
  class Device {
    state = 'suspended'
    resume = resume
  }
  vi.stubGlobal('window', { AudioContext: Device })
  vi.stubGlobal('AudioContext', Device)
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})
  try {
    const sound = new Sound()
    await Promise.all([sound.unlock(), sound.unlock(), sound.unlock()])
    expect(resume).toHaveBeenCalledTimes(1)
    expect(warning).toHaveBeenCalledWith(expect.any(String), expect.any(DOMException))
    await sound.unlock()
    expect(resume).toHaveBeenCalledTimes(2)
  } finally {
    warning.mockRestore()
    vi.unstubAllGlobals()
  }
})
