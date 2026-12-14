import Phaser from 'phaser'
import { Run, ground } from './game'
import { ninja, spikes, crow, wall, icons, bamboo, mist } from './sprites'
import { sound } from './sound'
import type { Signal } from './game'
import { art } from './abyss'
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
  hunter!: Phaser.GameObjects.Image
  hands: Phaser.GameObjects.Image[] = []
  rocks!: Phaser.GameObjects.Particles.ParticleEmitter
  warnings: Phaser.GameObjects.Image[] = []
  sparks!: Phaser.GameObjects.Graphics
  pulse = 0
  alertAt = -1
  shock = 0
  impactX = 0
  impactY = 0
  freeze = 0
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
    for (const [id, svg] of Object.entries(art)) add(id, svg)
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
    this.hunter = this.add.image(270, 800, 'oni').setOrigin(0.5, 0).setDepth(5)
    for (const x of [46, 494])
      this.hands.push(
        this.add
          .image(x, 900, 'claw')
          .setFlipX(x > 270)
          .setDepth(6),
      )
    this.rocks = this.add
      .particles(0, 0, 'debris', {
        emitting: false,
        speedX: { min: -110, max: 110 },
        speedY: { min: -280, max: -100 },
        gravityY: 860,
        lifespan: 690,
        scale: { start: 0.8, end: 0.12 },
        rotate: { min: 0, max: 360 },
        maxParticles: 32,
      })
      .setDepth(7)
    this.sparks = this.add.graphics().setDepth(3)
    this.draw()
    this.ready()
  }
  startRun() {
    this.run = new Run()
    this.landAt = -1
    this.alertAt = -1
    this.pulse = 0
    this.freeze = 0
    this.shock = 0
    this.rocks.killAll()
    this.flashes.killAll()
    this.streaks.killAll()
    this.run.onSignal = (id, x, y) => {
      sound.play(id)
      this.notify(id)
      if (!this.motion) return
      if (id === 'land') this.landAt = this.run.time
      if (
        [
          'counter',
          'defeat',
          'perfect',
          'smash',
          'burst',
          'hit',
          'caught',
        ].includes(id)
      ) {
        this.shock = this.run.time + 0.28
        this.impactX = x
        this.impactY = y
        this.freeze = id === 'counter' ? 72 : id === 'hit' ? 80 : 30
        this.cameras.main.shake(
          110,
          id === 'hit' || id === 'burst' ? 0.012 : 0.005,
        )
      }
      if (id === 'burst' || id === 'counter')
        this.cameras.main.flash(125, 105, 228, 255)
      if (id === 'hit' || id === 'caught')
        this.cameras.main.flash(120, 255, 40, 40)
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
    if (this.freeze > 0) {
      this.freeze -= ms
      return
    }
    this.run.advance(ms / 1000)
    sound.music(this.run.time, this.run.chase.gap < 18, this.run.powered)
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
    const pressure = 1 - r.chase.gap / 55
    const breath = this.motion ? Math.sin(r.time * 6) * 6 : 0
    const abyss = r.dead
      ? 590
      : 772 - 112 * pressure + breath + (r.powered ? 85 : 0)
    const lastY = this.hunter.y
    this.hunter.setY(
      this.motion && !r.dead && r.time > 0.1
        ? lastY + (abyss - lastY) * 0.17
        : abyss,
    )
    this.hands.forEach((h, i) =>
      h.setY(this.hunter.y + 128 + (i ? breath : -breath)),
    )
    if (r.time >= this.pulse) {
      if (pressure > 0.65) sound.play('pulse')
      this.pulse = r.time + (pressure > 0.65 ? 0.48 : 0.8)
      if (this.motion)
        for (const x of [32, 508])
          this.rocks.explode(r.zone === 3 ? 10 : 4, x, abyss + 102)
    }
    this.sparks.clear()
    if (this.motion && this.shock > r.time) {
      const t = (this.shock - r.time) / 0.28
      this.sparks
        .lineStyle(8 * t, 0xffee99, t)
        .strokeCircle(this.impactX, this.impactY, 35 + 110 * (1 - t))
      this.sparks
        .lineStyle(6 * t, 0xffffff, t)
        .lineBetween(
          this.impactX - 72,
          this.impactY + 38,
          this.impactX + 72,
          this.impactY - 38,
        )
    }
    if (r.powered) {
      this.sparks.lineStyle(46, 0x0aceff, 0.44).lineBetween(r.x, r.y, r.x, 950)
      this.sparks.lineStyle(10, 0xe4ffff, 0.95).lineBetween(r.x, r.y, r.x, 950)
    }
    let alertCount = 0
    for (let i = 0; i < Math.max(this.pool.length, r.items.length); i++) {
      const item = r.items[i]
      if (!item) {
        this.pool[i].setVisible(false)
        continue
      }
      const ahead = item.at - r.distance
      if (
        ['guard', 'wisp', 'crow', 'laser'].includes(item.kind) &&
        ahead < 365 &&
        ahead > 105
      ) {
        const mark = (this.warnings[alertCount++] ??= this.add
          .image(0, 0, 'alert')
          .setDepth(3))
        mark
          .setVisible(true)
          .setPosition(270 + item.side * 186, ground - ahead + 58)
        if (this.alertAt < item.at && ahead < 305) {
          this.alertAt = item.at
          sound.play('alarm')
        }
      }
      if (
        ['guard', 'wisp', 'crow'].includes(item.kind) &&
        ahead > 45 &&
        ahead < 132
      ) {
        this.sparks
          .lineStyle(5, 0xffd12d, 0.94)
          .strokeCircle(item.x, ground - ahead, 47)
        this.sparks
          .lineStyle(2, 0xffffff, 0.96)
          .strokeCircle(item.x, ground - ahead, 53)
      }
      const laser = item.kind === 'laser'
      const texture =
        laser && ahead > 185
          ? 'warning'
          : item.kind === 'crow'
            ? 'crow' + (Math.floor(r.time * 7) % 2)
            : item.kind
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
        .setPosition(
          item.x - (laser ? item.side * 40 : 0),
          ground + r.distance - item.at,
        )
    }
    for (let i = alertCount; i < this.warnings.length; i++)
      this.warnings[i].setVisible(false)
    const frame = r.air ? 4 : Math.floor(r.distance / 16) % 4
    const squash = Math.max(0, 0.13 - r.time + this.landAt)
    this.halo
      .setPosition(r.x, r.y)
      .setVisible(r.shield > r.time || r.air > 0 || r.powered)
      .setFillStyle(r.shield > r.time ? 0x12ccff : 0xffbe27, 0.25)
      .setStrokeStyle(4, r.shield > r.time ? 0x39d6ff : 0xfffcde)
    if (r.powered)
      this.halo.setFillStyle(0x15fdff, 0.56).setStrokeStyle(7, 0x84fffe)
    this.hero.setAlpha(
      this.motion && r.time < r.chase.invulnerable && Math.sin(r.time * 42) < 0
        ? 0.48
        : 1,
    )
    if (this.motion && (r.air || r.boost > r.time || r.powered))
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
