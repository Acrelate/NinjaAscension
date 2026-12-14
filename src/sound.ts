import type { Signal } from './game'
const tones: Record<Signal | 'click' | 'record', number[]> = {
  jump: [320, 575],
  land: [124],
  hit: [255, 155, 92, 55],
  defeat: [526, 784, 1046],
  coin: [1050, 1396],
  shield: [587, 740, 880],
  magnet: [392, 494, 587],
  boost: [440, 587, 880],
  break: [330, 220],
  blocked: [790, 330],
  click: [587, 880],
  record: [523, 659, 784, 1046, 1318],
}
export class Sound {
  enabled = true
  private ctx?: AudioContext
  // Plucked pentatonic motif. Use the simulation clock so no background
  // timer can outlive a run or queue notes while the page is hidden.
  private beat = -1
  musicEnabled = true
  music(time: number) {
    const ctx = this.ctx
    const beat = Math.floor(time * 4)
    if (
      !this.enabled ||
      !this.musicEnabled ||
      !ctx ||
      ctx.state !== 'running' ||
      beat === this.beat
    )
      return
    this.beat = beat
    const pluck = (semitone: number, peak: number, decay: number) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain()
      const now = ctx.currentTime
      osc.type = 'triangle'
      osc.frequency.value = 220 * 2 ** (semitone / 12)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(now + decay)
    }
    const melody = [
      5, 12, 17, 19, 21, 0, 17, 12, 10, 12, 17, 0, 12, 0, 10, 0, 5, 10, 12, 17,
      19, 0, 22, 21, 19, 12, 17, 0, 0, 12, 10, 0,
    ]
    const note = melody[beat % melody.length]
    if (note) pluck(note, 0.033, 0.57)
    if (beat % 4 === 0)
      pluck([-7, -7, -2, 0, -7, -2, -5, 0][Math.floor(beat / 4) % 8], 0.06, 1)
  }

  // A suspended audio device may not resolve resume() until navigation.
  // Keep one request in flight and let a later gesture retry after failure.
  private resuming = false
  async unlock() {
    if (!this.enabled || !window.AudioContext || this.resuming) return
    this.resuming = true
    try {
      if (!this.ctx || this.ctx.state === 'closed') this.ctx = new AudioContext()
      if (this.ctx.state === 'suspended') await this.ctx.resume()
    } catch (error) {
      console.warn('Audio unavailable, will retry on the next gesture', error)
    } finally {
      this.resuming = false
    }
  }
  play(id: keyof typeof tones) {
    const ctx = this.ctx
    if (!this.enabled || !ctx || ctx.state !== 'running') return
    tones[id].forEach((f, i) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain()
      const start = ctx.currentTime + i * (id === 'record' ? 0.11 : 0.051)
      const end = start + (id === 'land' ? 0.055 : 0.14)
      osc.type = id === 'hit' || id === 'land' ? 'triangle' : 'sine'
      osc.frequency.value = f
      if (id === 'jump')
        osc.frequency.exponentialRampToValueAtTime(f * 1.4, end)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(
        id === 'coin' ? 0.065 : 0.1,
        start + 0.008,
      )
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(end)
    })
  }
}
export const sound = new Sound()
