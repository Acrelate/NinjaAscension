import { drawStride, poses } from './stride'
import type Phaser from 'phaser'

// Source rectangles use the original atlas pixels. Preserve the body pivot
// across stride, passing, tucked roll and outstretched dash poses.
const frames = [
  [8, 27, 394, 368],
  [440, 26, 320, 369],
  [855, 26, 394, 368],
  [0, 445, 348, 370],
  [440, 451, 300, 286],
  [770, 465, 484, 268],
  [6, 830, 404, 424],
  [427, 940, 390, 314],
  [822, 796, 432, 458],
]
export function prepareActors(scene: Phaser.Scene) {
  const source = scene.textures
    .get('actors')
    .getSourceImage() as HTMLImageElement
  function pose(key: string, idx: number, width: number, hue = 0) {
    const running = idx < 0
    const [x, y, w, h] = frames[running ? 0 : idx]
    const height = running ? width : Math.round((width * h) / w)
    const canvas = scene.textures.createCanvas(key, width, height)!
    const c = canvas.context
    c.imageSmoothingQuality = 'high'
    if (running) drawStride(c, source, -idx - 1)
    else c.drawImage(source, x, y, w, h, 0, 0, width, height)

    // Map just the red fabric, retaining the highlights on the armour.
    if (hue) {
      const pixels = c.getImageData(0, 0, width, height)
      const data = pixels.data
      for (let i = 0; i < data.length; i += 4) {
        const red = data[i],
          g = data[i + 1],
          b = data[i + 2]
        if (red > g * 1.45 && red > b * 1.4) {
          data[i] = hue === 1 ? g : red
          data[i + 1] = hue === 1 ? red * 0.86 : red * 0.74
          data[i + 2] = hue === 1 ? red : b * 0.6
        }
      }
      c.putImageData(pixels, 0, 0)
    }
    c.globalCompositeOperation = 'destination-over'
    c.shadowColor = idx >= 6 || key === 'guard' ? '#ff2841' : '#adfaff'
    c.shadowBlur = running ? 3 : 6
    c.drawImage(c.canvas, 0, 0)
    canvas.refresh()
  }
  for (let i = 0; i < 3; i++) {
    pose('hero' + i + 4, 4, 93, i)
    pose('hero' + i + 5, 5, 137, i)
  }
  pose('crow0', 6, 101)
  pose('crow1', 7, 101)
  pose('wisp', 8, 103)
  pose('guard', 0, 119, 2)
  return (skin: number) => {
    if (scene.textures.exists('step' + skin + '-0')) return
    for (let i = 0; i < poses; i++)
      pose('step' + skin + '-' + i, -1 - i, 132, skin)
  }
}
