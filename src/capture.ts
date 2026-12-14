import type Phaser from 'phaser'
import { sound } from './sound'

type Image = Phaser.GameObjects.Image
const curve = (t: number, start: number, end: number) => {
  const f = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return f * f * (3 - 2 * f)
}

// The two contours follow the fangs in oni.webp. Only the lower jaw
// moves relative to the skull. The dark throat fills the exposed gap.
function splitMask(scene: Phaser.Scene) {
  const source = scene.textures.get('oni').getSourceImage() as HTMLImageElement
  const mouth =
    'M386 540Q421 501 425 460L444 411L462 424L478 405Q540 394 602 405L618 424L636 411L655 460Q659 501 694 540'
  for (const [key, edge] of [
    ['skull', 'H1080V0H0V540Z'],
    ['jaw', 'Z'],
  ]) {
    const canvas = scene.textures.createCanvas(key, 1080, 540)!
    const c = canvas.context
    c.save()
    c.clip(new Path2D(mouth + edge))
    c.drawImage(source, 0, 0)
    c.restore()
    canvas.refresh()
  }
}

export class Capture {
  private elapsed = 0
  private closed = false
  private startX = 0
  private startY = 0
  private angle = 0
  private skull: Image
  private jaw: Image
  private throat: Image
  private shade: Phaser.GameObjects.Rectangle
  private after?: () => void
  private hero: Image
  constructor(scene: Phaser.Scene, hero: Image) {
    this.hero = hero
    splitMask(scene)
    this.shade = scene.add.rectangle(270, 480, 540, 960, 0x0b0411).setDepth(8)
    const throat = scene.textures.createCanvas('throat', 316, 232)!
    const c = throat.context
    const red = c.createRadialGradient(158, 105, 20, 158, 105, 155)
    red.addColorStop(0, '#06020b')
    red.addColorStop(0.46, '#21030a')
    red.addColorStop(0.72, '#550c16')
    red.addColorStop(1, '#0c030e')
    c.fillStyle = red
    c.beginPath()
    c.ellipse(158, 116, 158, 116, 0, 0, Math.PI * 2)
    c.fill()
    throat.refresh()
    this.throat = scene.add
      .image(270, 600, 'throat')
      .setOrigin(0.5, 1)
      .setDepth(9)
    this.skull = scene.add.image(270, 0, 'skull').setOrigin(0.5, 0).setDepth(12)
    this.jaw = scene.add.image(270, 0, 'jaw').setOrigin(0.5, 0).setDepth(11)
    this.reset()
  }
  reset() {
    this.after = undefined
    this.shade.setVisible(false)
    this.throat.setVisible(false)
    this.skull.setVisible(false)
    this.jaw.setVisible(false)
    this.hero.setVisible(true).setDepth(4).setScale(1).setAlpha(1)
  }
  start(after: () => void) {
    this.elapsed = 0
    this.closed = false
    this.startX = this.hero.x
    this.startY = this.hero.y
    this.angle = this.hero.angle
    this.after = after
    this.shade.setVisible(true)
    this.throat.setVisible(true)
    this.skull.setVisible(true)
    this.jaw.setVisible(true)
    this.hero.setDepth(13)
    this.update(0)
  }
  skip() {
    const done = this.after
    this.after = undefined
    done?.()
  }
  update(ms: number) {
    if (!this.after) return
    this.elapsed += ms
    const t = this.elapsed
    const approach = curve(t, 0, 515)
    const pull = curve(t, 160, 590)
    const snap = curve(t, 715, 805)
    const sink = curve(t, 650, 798)
    const settle = curve(t, 805, 1130)
    const scale = 0.58 + 0.49 * approach + 0.075 * snap - 0.05 * settle
    const x = 270 + (this.startX - 270) * 0.24 * (1 - pull)
    const top = 970 - 806 * approach + 42 * snap + 14 * settle
    const open = 65 * curve(t, 225, 545) - 102 * snap + 5 * settle
    this.shade.setAlpha(0.78 * curve(t, 0, 365))
    this.throat.setPosition(x, top + (500 + open) * scale).setScale(scale)
    this.skull.setPosition(x, top).setScale(scale)
    this.jaw.setPosition(x, top + open * scale).setScale(scale)
    const target = top + (410 + open / 2) * scale
    this.hero
      .setPosition(
        this.startX + (x - this.startX) * pull,
        this.startY +
          (target - this.startY) * pull -
          158 * Math.sin(pull * Math.PI),
      )
      .setAngle(this.angle + (this.startX < 270 ? 1 : -1) * 225 * pull)
      .setScale(1 - 0.76 * sink)
      .setAlpha(1 - curve(t, 710, 790))
      .setDepth(t < 685 ? 13 : 10)
    if (!this.closed && snap > 0.6) {
      this.closed = true
      sound.play('bite')
    }
    if (t >= 1150) this.skip()
  }
}
