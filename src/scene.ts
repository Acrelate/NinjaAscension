import Phaser from 'phaser'
import { Run, ground, flight } from './game'
import { spikes, wall, icons, bamboo, mist } from './sprites'
import { sound } from './sound'
import type { Signal } from './game'
import { art } from './abyss'
import { Capture } from './capture'
import { sample, hunterVisibility, dashPose } from './motion'
import { poses, stride } from './stride'
import { prepareActors } from './actors'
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
  capture!: Capture
  gateAt = -1
  rocks!: Phaser.GameObjects.Particles.ParticleEmitter
  warnings: Phaser.GameObjects.Image[] = []
  sparks!: Phaser.GameObjects.Graphics
  pulse = 0
  alertAt = -1
  shock = 0
  impactX = 0
  impactY = 0
  buildStride!: (skin: number) => void
  notify: (event: Signal) => void = () => {}
  ready = () => {}
  renderHud = () => {}
  preload() {
    const add = (name: string, svg: string) =>
      this.load.image(
        name,
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
      )
    this.load.image('actors', './assets/actors.webp')
    this.load.image('oni', './assets/oni.webp')
    for (const [id, svg] of Object.entries(art)) add(id, svg)
    add('bamboo', bamboo)
    add('mist', mist)
    add('thorns', spikes)
    add('wall', wall)
    for (const [id, src] of Object.entries(icons)) add(id, src)
  }
  create() {
    this.buildStride = prepareActors(this)
    this.buildStride(0)
    for (const x of [89, 451]) {
      this.trees.push(
        this.add
          .tileSprite(x, 480, 190, 960, 'bamboo')
          .setFlipX(x > 270)
          .setAlpha(0.1),
      )
    }
    this.clouds = this.add.tileSprite(270, 480, 540, 960, 'mist').setAlpha(0.09)
    for (const x of [28, 512])
      this.walls.push(
        this.add.tileSprite(x, 480, 56, 960, 'wall').setFlipX(x > 270),
      )
    this.hero = this.add.image(0, 0, 'step0-0').setDepth(4)
    this.capture = new Capture(this, this.hero)
    this.halo = this.add
      .circle(0, 0, 50, 0x83ffff, 0.22)
      .setStrokeStyle(4, 0xffffff, 0.95)
      .setDepth(3)
    this.flashes = this.add
      .particles(0, 0, 'spark', {
        emitting: false,
        lifespan: 410,
        speed: { min: 70, max: 265 },
        scale: { start: 0.84, end: 0 },
        gravityY: 280,
        maxParticles: 80,
      })
      .setDepth(3)
    this.streaks = this.add
      .particles(0, 0, 'spark', {
        emitting: false,
        lifespan: 205,
        speed: 18,
        scale: { start: 0.62, end: 0 },
        maxParticles: 30,
      })
      .setDepth(2)
    this.hunter = this.add
      .image(270, 800, 'oni')
      .setOrigin(0.5, 0)
      .setDisplaySize(520, 260)
      .setDepth(2)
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
  startRun(lethal = false) {
    this.capture.reset()
    this.run = new Run(Date.now(), lethal)
    this.gateAt = -1
    this.buildStride(this.skin)
    this.alertAt = -1
    this.pulse = 0
    this.shock = 0
    this.rocks.killAll()
    this.flashes.killAll()
    this.streaks.killAll()
    this.run.onSignal = (id, x, y) => {
      sound.play(id)
      this.notify(id)
      if (!this.motion) return
      if (
        [
          'thread',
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
      }
      this.flashes.setParticleTint(
        id === 'hit'
          ? 0xff413a
          : id === 'coin' || id === 'defeat'
            ? 0xffc233
            : 0xffffff,
      )
      if (id !== 'jump')
        this.flashes.explode(id === 'coin' ? 3 : id === 'land' ? 4 : 10, x, y)
    }
    this.playing = true
    this.draw()
  }
  update(_time: number, ms: number) {
    if (!this.playing) {
      this.capture.update(ms)
      return
    }
    this.run.advance(ms / 1000)
    sound.music(
      this.run.time,
      !this.run.lethal && this.run.time - this.run.chase.lastHit < 1.8,
      this.run.powered,
    )
    this.draw()
    this.renderHud()
  }
  draw() {
    const r = this.run
    const { distance, x, y, progress } = sample(r)
    if (this.motion) {
      this.clouds.tilePositionY = -distance * 0.16
      this.trees[0].tilePositionY = -distance * 0.44
      this.trees[1].tilePositionY = -distance * 0.55 + 104
    }
    for (const w of this.walls) w.tilePositionY = -distance
    const visibility = hunterVisibility(r.time, r.chase.lastHit, r.dead)
    this.hunter
      .setVisible(visibility > 0 && (!r.dead || !this.motion))
      .setX(270 + (x - 270) * 0.1 * visibility)
      .setAlpha(visibility)
      .setY(960 - visibility * (r.dead ? 226 : r.chase.hits ? 192 : 172))
    if (visibility > 0 && r.time >= this.pulse) {
      if (r.chase.hits) sound.play('pulse')
      this.pulse = r.time + 0.5
      if (this.motion) this.rocks.explode(3, 270, 950)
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
      this.sparks.lineStyle(46, 0x0aceff, 0.44).lineBetween(x, y, x, 950)
      this.sparks.lineStyle(10, 0xe4ffff, 0.95).lineBetween(x, y, x, 950)
    }
    let alertCount = 0
    for (let i = 0; i < Math.max(this.pool.length, r.items.length); i++) {
      const item = r.items[i]
      if (!item) {
        this.pool[i]?.setVisible(false)
        continue
      }
      const ahead = item.at - distance
      if (item.kind === 'gate') {
        this.pool[i]?.setVisible(false)
        this.drawGate(ahead)
        if (ahead < r.speed * 0.72 && this.gateAt < item.at) {
          sound.play('gate')
          this.gateAt = item.at
        }
        continue
      }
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
        .setPosition(item.x - (laser ? item.side * 40 : 0), ground - ahead)
    }
    for (let i = alertCount; i < this.warnings.length; i++)
      this.warnings[i].setVisible(false)
    const frame = Math.floor(((distance % stride) / stride) * poses)
    this.halo
      .setPosition(x, y)
      .setVisible(r.shield > r.time || r.powered)
      .setFillStyle(r.shield > r.time ? 0x12ccff : 0xffbe27, 0.25)
      .setStrokeStyle(4, r.shield > r.time ? 0x39d6ff : 0xfffcde)
    if (r.powered)
      this.halo.setFillStyle(0x15fdff, 0.56).setStrokeStyle(7, 0x84fffe)
    if (this.motion && (r.air || r.boost > r.time || r.powered))
      this.streaks.emitParticleAt(x, y + 16, 1)
    const jumping = r.air > 0
    const name = r.powered
      ? 'hero' + this.skin + 5
      : jumping
        ? 'hero' + this.skin + 4
        : 'step' + this.skin + '-' + frame
    if (this.hero.texture.key !== name) this.hero.setTexture(name)
    const pose = r.powered
      ? dashPose(r.side)
      : {
          flipX: jumping ? r.side > 0 : r.side < 0,
          angle: jumping
            ? -r.side *
              (this.motion ? -9 + 239 * progress : -9 - 121 * progress)
            : -r.side * 90,
        }
    this.hero
      .setFlipX(pose.flipX)
      .setPosition(x - 10 * r.side * Math.cos(Math.PI * progress), y)
      .setAngle(pose.angle)
  }

  private drawGate(ahead: number) {
    const g = this.sparks,
      r = this.run
    const y = ground - ahead - 38
    if (y < 110) return
    const dt = ahead / r.speed - flight / 2
    const open = Math.abs(dt) <= r.gateWindow
    const color = open ? 0x5ffff3 : 0xffce46
    for (const dir of [-1, 1]) {
      const x = 270 + dir * r.gateRadius
      const wall = 270 + dir * 224
      g.lineStyle(36, 0xfa1649, 0.24).lineBetween(wall, y, x, y)
      g.lineStyle(21, 0x680327, 1).lineBetween(wall, y, x, y)
      g.lineStyle(14, 0xff2141, 1).lineBetween(wall, y, x, y)
      g.lineStyle(5, 0xfff2ba, 1).lineBetween(wall, y, x, y)
      g.fillStyle(0x211129, 1).fillTriangle(
        x + dir * 18,
        y + 26,
        x - dir * 8,
        y,
        x + dir * 18,
        y - 26,
      )
      g.lineStyle(4, 0xffb94c, 1).strokeTriangle(
        x + dir * 18,
        y + 26,
        x - dir * 8,
        y,
        x + dir * 18,
        y - 26,
      )
      g.lineStyle(4, color, 0.95)
      for (const j of [51, 65]) {
        const tip = 270 + dir * j
        g.lineBetween(tip + dir * 10, y - 11, tip, y).lineBetween(
          tip,
          y,
          tip + dir * 10,
          y + 11,
        )
      }
    }
    g.fillStyle(open ? 0x16d8c8 : 0x14132c, 0.93).fillCircle(270, y, 26)
    g.lineStyle(4, color, 1).strokeCircle(270, y, 26)
    g.lineStyle(4, 0xffffff, 0.92).strokeCircle(
      270,
      y,
      Math.min(r.gateRadius - 6, 26 + Math.max(0, dt) * 125),
    )
    g.lineStyle(5, 0xffffff, 1)
      .lineBetween(258, y + 5, 270, y - 8)
      .lineBetween(270, y - 8, 282, y + 5)
  }
}
