// One stride spans both feet. Position follows the wall texture, so a
// planted foot travels with the wall even while the player accelerates.
export const stride = 162
export const poses = 36
const size = 132
const tau = Math.PI * 2

export function leg(phase: number) {
  const stance = 0.32
  const t = Math.max(0, (phase - stance) / (1 - stance))
  const sweep = Math.sin(t * Math.PI)
  const dx =
    phase < stance
      ? stride * (stance / 2 - phase)
      : ((-stride * stance) / 2) * Math.cos(t * Math.PI) -
        10 * Math.sin(t * tau)
  const dy = 34 - 16 * sweep * sweep + 1.35 * Math.sin(phase * tau * 2)
  const reach = Math.hypot(dx, dy)
  const bend = Math.sqrt(Math.max(0, 22 * 22 - (reach * reach) / 4))
  return {
    x: dx,
    y: dy,
    kneeX: dx / 2 + (bend * dy) / reach,
    kneeY: dy / 2 - (bend * dx) / reach,
    angle: sweep * (1.75 - 1.9 * t),
  }
}

type Brush = CanvasRenderingContext2D
function line(
  c: Brush,
  x: number,
  y: number,
  u: number,
  v: number,
  width: number,
  color: string,
) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function drawLeg(c: Brush, p: number, front: boolean) {
  const a = leg(p)
  const { x, y, kneeX: kx, kneeY: ky } = a
  const light = front ? '#f3deca' : '#aab1bf'
  const shade = front ? '#383449' : '#252136'
  line(c, kx, ky, x, y, 12, '#09091a')
  line(c, kx, ky, x, y, 9, light)
  for (let j = 1; j < 5; j++) {
    const u = kx + ((x - kx) * j) / 5,
      v = ky + ((y - ky) * j) / 5
    line(
      c,
      u - (y - ky) * 0.18,
      v + (x - kx) * 0.18,
      u + (y - ky) * 0.18,
      v - (x - kx) * 0.18,
      1.2,
      '#6d6072',
    )
  }
  line(c, 0, 0, kx, ky, 19, '#0b0a18')
  line(c, 0, 0, kx, ky, 15, shade)
  line(c, 0, -2, kx, ky - 3, 3, front ? '#5d566e' : '#3f3c50')
  c.save()
  c.translate(x, y)
  c.rotate(a.angle)
  line(c, 0, 0, 9, 2, 10, '#09081c')
  line(c, -2, 4, 11, 5, 1.8, '#ecb861')
  c.restore()
}

function arm(c: Brush, p: number, front: boolean, source: HTMLImageElement) {
  const swing = Math.cos(tau * (p - 0.13))
  const angle = 1.7 + 1.02 * swing
  const x = 7 + 19 * Math.cos(angle),
    y = -21 + 19 * Math.sin(angle)
  const u = x + 17 * Math.cos(angle - 1.62),
    v = y + 17 * Math.sin(angle - 1.62)
  line(c, 7, -21, x, y, 12, '#0b091a')
  line(c, 7, -21, x, y, 8, front ? '#44445b' : '#272635')
  line(c, x, y, u, v, 11, '#141124')
  c.save()
  c.translate(x, y)
  c.rotate(angle - 1.62 + 0.42)
  c.scale(0.29, 0.29)
  c.translate(-296, -177)
  c.clip(
    new Path2D('M294 166L315 156L325 139L351 135L355 173L326 181L298 194Z'),
  )
  c.drawImage(source, 289, 133, 69, 62, 289, 133, 69, 62)
  c.restore()
}

export function drawStride(c: Brush, source: HTMLImageElement, frame: number) {
  const p = frame / poses
  const other = (p + 0.5) % 1
  const bob = 1.35 * Math.sin(p * tau * 2)
  c.save()
  c.translate(size / 2, size / 2 - bob)
  c.lineCap = 'round'
  drawLeg(c, other, false)
  arm(c, other, false, source)
  drawLeg(c, p, true)
  // The same belt, scarf, shoulder and face stay registered to the hip.
  // Isolate them from the original running pose in atlas coordinates.
  function part(path: string, angle = 0) {
    c.save()
    c.scale(0.286, 0.286)
    c.translate(-215, -207)
    c.translate(233, 108)
    c.rotate(angle)
    c.translate(-233, -108)
    c.clip(new Path2D(path))
    c.drawImage(source, 0, 0, 365, 302, 0, 0, 365, 302)
    c.restore()
  }
  part(
    'M15 128L48 51H209L233 90L232 110L162 125L60 135L14 152Z',
    0.065 * Math.sin(tau * p),
  )
  part(
    'M190 95L228 83L217 39H346L352 91L304 108L294 152L267 192L319 224L268 232L242 266L218 272L199 259L157 284L116 245L87 247L154 210L157 194L197 192L210 156L198 146Z',
  )
  arm(c, p, true, source)
  part('M200 119L221 98L262 104L269 135L244 146L227 132L204 133Z')
  c.restore()
}
