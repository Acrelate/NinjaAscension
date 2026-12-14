import type { Signal } from './game'
const tones: Record<
  Signal | 'bite' | 'click' | 'record' | 'gate' | 'alarm' | 'pulse' | 'ready',
  number[]
> = {
  thread: [135, 270, 541, 1080],
  counter: [310, 620, 930, 1240],
  perfect: [738, 987, 1476],
  burst: [146, 293, 440, 587, 880, 1174],
  wave: [110, 165, 220],
  seal: [880, 1320, 1760],
  smash: [172, 480, 960],
  caught: [145, 110, 87, 69, 56, 42],
  bite: [170, 83, 62],
  gate: [880, 660, 440],
  alarm: [180, 120],
  pulse: [85, 60],
  ready: [587, 880, 1174, 1568],
  rush: [95, 68],
  jump: [108, 175],
  land: [124],
  hit: [255, 155, 92, 55],
  defeat: [526, 784, 1046],
  coin: [1245],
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
  musicEnabled = true
  private track?: AudioBuffer
  private loading = false
  private source?: AudioBufferSourceNode
  private volume?: GainNode
  private rate = 0

  // One local loop. Resume from simulation time, with no deferred start
  // inside the decoder (the user may already have paused or left).
  private async loadTrack(ctx: AudioContext) {
    this.loading = true
    try {
      const response = await fetch('./assets/blood.mp3')
      if (!response.ok) throw Error('Soundtrack ' + response.status)
      this.track = await ctx.decodeAudioData(await response.arrayBuffer())
    } catch (error) {
      console.warn('Music unavailable', error)
    } finally {
      this.loading = false
    }
  }
  stopMusic() {
    this.source?.stop()
    this.source?.disconnect()
    this.volume?.disconnect()
    this.source = undefined
    this.volume = undefined
  }
  music(time: number, danger = false, powered = false) {
    const ctx = this.ctx
    if (
      !ctx ||
      !this.enabled ||
      !this.musicEnabled ||
      !this.track ||
      ctx.state !== 'running'
    )
      return
    if (!this.source) {
      this.rate = 0
      this.source = ctx.createBufferSource()
      this.source.buffer = this.track
      this.source.loop = true
      this.volume = ctx.createGain()
      this.volume.gain.value = 0
      this.source.connect(this.volume).connect(ctx.destination)
      this.source.start(0, time % this.track.duration)
    }
    const rate = powered ? 1.09 : danger ? 1.05 : 1
    if (this.rate === rate) return
    this.rate = rate
    this.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.11)
    this.volume?.gain.setTargetAtTime(
      powered ? 0.48 : danger ? 0.44 : 0.37,
      ctx.currentTime,
      0.085,
    )
  }

  // A suspended audio device may not resolve resume() until navigation.
  // Keep one request in flight and let a later gesture retry after failure.
  private resuming = false
  async unlock() {
    if (!this.enabled || !window.AudioContext || this.resuming) return
    this.resuming = true
    try {
      if (!this.ctx || this.ctx.state === 'closed')
        this.ctx = new AudioContext()
      if (this.ctx.state === 'suspended') await this.ctx.resume()
      if (
        this.musicEnabled &&
        !this.loading &&
        !this.track &&
        this.ctx.state === 'running'
      )
        void this.loadTrack(this.ctx)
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
      const start =
        ctx.currentTime +
        i * (id === 'bite' ? 0.009 : id === 'record' ? 0.11 : 0.051)
      const end =
        start +
        (id === 'land'
          ? 0.055
          : id === 'bite'
            ? 0.42
            : id === 'caught' || id === 'burst'
              ? 0.38
              : 0.14)
      osc.type =
        id === 'hit' ||
        id === 'land' ||
        id === 'caught' ||
        id === 'pulse' ||
        id === 'burst'
          ? 'triangle'
          : 'sine'
      osc.frequency.value = f
      if (id === 'bite') {
        osc.type = 'triangle'
        osc.frequency.exponentialRampToValueAtTime(f * 0.28, end)
      }
      if (id === 'jump')
        osc.frequency.exponentialRampToValueAtTime(f * 1.4, end)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(
        id === 'bite'
          ? 0.26
          : id === 'coin'
            ? 0.032
            : id === 'pulse'
              ? 0.22
              : id === 'jump' || id === 'land'
                ? 0.064
                : 0.12,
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
