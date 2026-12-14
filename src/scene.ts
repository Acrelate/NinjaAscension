import Phaser from 'phaser'
import { Run, ground } from './game'
import { ninja, spikes, crow, wall, icons, bamboo, mist } from './sprites'
import { sound } from './sound'
import type { Signal } from './game'
import { skins } from './save'
export class Climb extends Phaser.Scene {
  run = new Run()
  playing = false
  skin = 0
  motion = true
  trees: Phaser.GameObjects.TileSprite[] = []
  clouds!: Phaser.GameObjects.TileSprite
  hero!: Phaser.GameObjects.Image
  walls: Phaser.GameObjects.TileSprite[] = []
  pool: Phaser.GameObjects.Image[] = []
  halo!: Phaser.GameObjects.Arc
  flashes!: Phaser.GameObjects.Particles.ParticleEmitter
  streaks!: Phaser.GameObjects.Particles.ParticleEmitter
  landAt = -1
  notify: (event: Signal) => void = () => {}
  ready = () => {}
  renderHud = () => {}
  preload() {
    const add = (name: string, svg: string) =>
      this.load.image(
        name,
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
      )
    skins.forEach((s, index) => {
      for (let i = 0; i < 5; i++)
        add('hero' + index + i, ninja(i, s.color, s.suit))
    })
    add('bamboo', bamboo)
    add('mist', mist)
    add('thorns', spikes)
    add('crow0', crow(0))
    add('crow1', crow(1))
    add('wall', wall)
    for (const [id, src] of Object.entries(icons)) add(id, src)
  }
  create() {
    for (const x of [89, 451]) {
      this.trees.push(
        this.add
          .tileSprite(x, 480, 190, 960, 'bamboo')
          .setFlipX(x > 270)
          .setAlpha(0.18),
      )
    }
    this.clouds = this.add.tileSprite(270, 480, 540, 960, 'mist').setAlpha(0.4)
    for (const x of [28, 512])
      this.walls.push(
        this.add.tileSprite(x, 480, 56, 960, 'wall').setFlipX(x > 270),
      )
    this.hero = this.add.image(0, 0, 'hero00').setDepth(4)
    this.halo = this.add
      .circle(0, 0, 50, 0x83ffff, 0.22)
      .setStrokeStyle(4, 0xffffff, 0.95)
      .setDepth(3)
    this.flashes = this.add
      .particles(0, 0, 'spark', {
        emitting: false,
        lifespan: 410,
        speed: { min: 70, max: 265 },
        scale: { start: 1.3, end: 0 },
        gravityY: 280,
        maxParticles: 80,
      })
      .setDepth(6)
    this.streaks = this.add
      .particles(0, 0, 'spark', {
        emitting: false,
        lifespan: 205,
        speed: 18,
        scale: { start: 1, end: 0 },
        maxParticles: 30,
      })
      .setDepth(2)
    this.draw()
    this.ready()
  }
  startRun() {
    this.run = new Run()
    this.landAt = -1
    this.flashes.killAll()
    this.streaks.killAll()
    this.run.onSignal = (id, x, y) => {
      sound.play(id)
      this.notify(id)
      if (!this.motion) return
      if (id === 'land') this.landAt = this.run.time
      if (id === 'hit' || id === 'blocked') this.cameras.main.shake(140, 0.009)
      this.flashes.setParticleTint(
        id === 'hit'
          ? 0xff413a
          : id === 'coin' || id === 'defeat'
            ? 0xffc233
            : 0xffffff,
      )
      this.flashes.explode(id === 'coin' ? 5 : id === 'land' ? 7 : 13, x, y)
    }
    this.playing = true
    this.draw()
  }
  update(_time: number, ms: number) {
    if (!this.playing) return
    this.run.advance(ms / 1000)
    sound.music(this.run.time)
    this.draw()
    this.renderHud()
  }
  draw() {
    const r = this.run
    if (this.motion) {
      this.clouds.tilePositionY = -r.distance * 0.16
      this.trees[0].tilePositionY = -r.distance * 0.44
      this.trees[1].tilePositionY = -r.distance * 0.55 + 104
    }
    for (const w of this.walls) w.tilePositionY = -r.distance
    for (let i = 0; i < Math.max(this.pool.length, r.items.length); i++) {
      const item = r.items[i]
      if (!item) {
        this.pool[i].setVisible(false)
        continue
      }
      const texture =
        item.kind === 'crow' ? 'crow' + (Math.floor(r.time * 7) % 2) : item.kind
      const sprite = (this.pool[i] ??= this.add.image(0, 0, texture))
      if (sprite.texture.key !== texture) sprite.setTexture(texture)
      sprite
        .setVisible(true)
        .setFlipX(item.side > 0)
        .setAngle(item.kind === 'wheel' ? r.time * 220 : 0)
        .setScale(
          item.kind === 'coin'
            ? 0.42 + 0.55 * Math.abs(Math.cos(r.time * 4 + item.at / 190))
            : item.kind === 'guard'
              ? 0.85
              : 1,
          item.kind === 'guard' ? 0.85 : 1,
        )
        .setPosition(item.x, ground + r.distance - item.at)
    }
    const frame = r.air ? 4 : Math.floor(r.distance / 16) % 4
    const squash = Math.max(0, 0.13 - r.time + this.landAt)
    this.halo
      .setPosition(r.x, r.y)
      .setVisible(r.shield > r.time || r.air > 0)
      .setFillStyle(r.shield > r.time ? 0x12ccff : 0xffbe27, 0.25)
      .setStrokeStyle(4, r.shield > r.time ? 0x39d6ff : 0xfffcde)
    if (this.motion && (r.air || r.boost > r.time))
      this.streaks.emitParticleAt(r.x, r.y + 16, 2)
    const name = 'hero' + this.skin + frame
    if (this.hero.texture.key !== name) this.hero.setTexture(name)
    this.hero
      .setScale(0.97 + squash, 0.97 - squash)
      .setFlipX(r.side > 0)
      .setPosition(r.x, r.y + (r.air ? 0 : 3 * Math.cos(r.distance / 9)))
      .setAngle(r.air ? -r.side * (360 * r.progress) : r.side * 18)
  }
}
