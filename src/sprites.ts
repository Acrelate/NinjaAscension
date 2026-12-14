// All sprite frames are generated once and reused by Phaser.
const ink = '#101e39'
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${body}</g></svg>`
const star = '<path d="M0 -8L3 -3L8 0L3 3L0 8L-3 3L-8 0L-3 -3Z"/>'
export function ninja(frame: number, scarf = '#f62f31', suit = '#243068') {
  const a = frame < 4 ? Math.sin((frame * Math.PI) / 2) : 0.7
  const jump = frame === 4
  const limb = (
    x: number,
    y: number,
    dx: number,
    dy: number,
  ) => `<path d="M${x} ${y}l${dx * 0.65} ${dy * 0.28}L${x + dx} ${y + dy}" fill="none" stroke-width="14"/>
 <path d="M${x} ${y}l${dx * 0.65} ${dy * 0.28}L${x + dx} ${y + dy}" fill="none" stroke="${suit}" stroke-width="9"/>
 <circle cx="${x + dx * 0.8}" cy="${y + dy * 0.6}" r="4" stroke="white" stroke-width="2"/> `
  return svg(
    104,
    106,
    `
 <path fill="${scarf}" d="M41 46Q${17 + a * 4} 51 27 80T${10 + 5 * a} 100Q${42 + a * 5} 108 37 78T61 57Z"/>
 ${limb(48, 60, jump ? -17 : -17, 22 + a * 12)}
 ${limb(59, 60, jump ? 22 : 6, 22 - a * 12)}
 ${limb(65, 53, 19, jump ? -16 : 10 * a)}
 <rect x="38" y="45" width="33" height="27" rx="10" fill="${suit}"/>
 <path stroke="#ad5d26" stroke-width="6" d="M40 63L70 68"/>
 <rect x="54" y="62" width="9" height="8" rx="2" fill="#ffce52" stroke-width="1"/>
 ${limb(44, 54, -15, jump ? -12 : -14 * a)}
 <path d="M44 20Q24 21 22 7L31 10L30 3Q49 1 44 20" fill="${ink}"/>
 <rect x="26" y="10" width="60" height="46" rx="21" fill="${suit}"/>
 <path d="M32 27Q40 8 66 14" stroke="#7583ca" fill="none"/>
 <rect x="42" y="29" width="44" height="17" rx="9" fill="#ffcc91"/>
 <path d="M56 35L62 38V41M80 34L77 37V40" stroke-width="4"/>
 <path fill="${scarf}" d="M25 27Q56 17 85 20L88 31Q55 27 25 38Z"/>
 <rect x="54" y="18" width="23" height="14" rx="3" fill="#eef6f7" stroke-width="2"/>
 <g transform="translate(66 25) scale(.6)">${star}</g>
 <path d="M31 47Q54 56 77 50L73 58Q56 65 31 54Z" fill="${scarf}"/>
 <path d="M35 51L56 56" stroke="#ff8759" stroke-width="2"/>`,
  )
}
export function crow(frame: number) {
  return svg(
    90,
    78,
    `
 <path fill="#604191" d="M38 37 Q16 ${-9 + frame * 80} 3 ${6 + frame * 49} Q5 43 28 50 M56 35 Q76 ${-9 + frame * 80} 87 ${6 + frame * 49} Q85 43 63 50"/>
 <path fill="#342959" d="M45 22L61 12L59 23C90 38 66 70 45 69S0 38 31 23L28 12Z"/>
 <path d="M25 39L43 46Q34 58 25 39M65 39L47 46Q56 58 65 39" fill="#fffe86" stroke="#ff5534"/>
 <path fill="#ff9a2a" d="M36 52L45 47L54 52L45 60Z"/>
 <path d="M29 29L43 33" stroke="#9879d9" stroke-width="4"/>`,
  )
}
export const spikes = svg(
  76,
  88,
  `
 <path fill="#992135" d="M2 5H22L65 18L33 31L74 43L33 56L65 71L22 83H2Z"/>
 <path fill="#ff492c" stroke="#ffe497" d="M17 7L63 18L17 23M18 29L71 43L18 44M17 57L62 70L17 71"/>
 <rect x="2" y="3" width="16" height="82" fill="#6a2b30"/>
 <path d="M10 15V16M10 71V72" stroke-width="8" stroke="#ffbe48"/>`,
)
export const wall = svg(
  56,
  480,
  `
 <path fill="#76302b" d="M0 0H55V480H0Z"/>
 <path stroke="#b44730" stroke-width="17" d="M34 0V480"/>
 <path stroke="#f68342" stroke-width="5" d="M50 0V480"/>
 <path stroke="#3c2430" stroke-width="7" d="M17 0V480"/>
 ${[0, 120, 240, 360]
   .map(
     (y) => `<g transform="translate(0 ${y})">
 <path d="M0 16H53V43H0" fill="#305166"/>
 <path stroke="#799999" stroke-width="4" d="M0 19H51"/>
 <circle cx="37" cy="31" r="6" fill="#ffa440"/>
 <path stroke="#fa9d57" stroke-width="2" d="M29 58V85M39 88V108"/></g>`,
   )
   .join('')}`,
)

function charm(color: string, mark: string) {
  return svg(
    62,
    62,
    `<circle cx="31" cy="31" r="29" fill="${color}"/>
 <circle cx="31" cy="31" r="24" fill="none" stroke="#fffcda" stroke-width="2"/>
 <path d="${mark}" fill="#fff5ce" stroke-width="2"/>`,
  )
}
export const icons = {
  coin: svg(
    42,
    42,
    `<circle cx="21" cy="21" r="19" fill="#ffce17" stroke="#b35b10"/>
 <circle cx="21" cy="21" r="13" fill="#ff9800" stroke="#fff394" stroke-width="2"/>
 <path d="M21 10L29 21L21 32L13 21Z" fill="#fff690" stroke="none"/>
 <path d="M6 15Q9 7 18 5" fill="none" stroke="#fff"/>`,
  ),
  shield: charm('#19bdef', 'M31 13L47 19Q47 42 31 50Q15 42 15 19Z'),
  magnet: charm(
    '#e13691',
    'M15 17H26V34Q31 42 36 34V17H47V34C47 54 15 54 15 34Z',
  ),
  boost: charm('#ff9619', 'M34 10L15 35H28L24 52L48 24H35L42 10Z'),
  guard: ninja(2, '#ffd468', '#852355'),
  wheel: svg(
    88,
    88,
    `
 <g transform="translate(44 44)">
 ${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${36 * i})" fill="#f83c36" d="M-12 -22L-3 -42L11 -20Z"/>`).join('')}
 <circle r="28" fill="#492039"/><circle r="19" fill="#f54236" stroke="#ffaf46"/>
 <g transform="scale(2)" fill="#fff4ad">${star}</g></g>`,
  ),
  wisp: svg(
    78,
    90,
    `<path d="M34 3Q34 26 62 31Q62 18 55 13C111 92 5 113 4 57Q2 31 34 3" fill="#9347cb"/>
 <path fill="#f1b8ff" d="M38 31Q38 46 56 47C83 86 0 93 18 50Z"/>
 <path d="M22 52L32 57M55 52L45 57" stroke-width="6"/>`,
  ),
  spark: svg(
    20,
    20,
    `<g transform="translate(10 10)" fill="#fff7c4" stroke="none">${star}</g>`,
  ),
}

// Two repeating depths share the distance clock, so pausing freezes parallax.
export const bamboo = svg(
  190,
  760,
  `
 <g fill="#006a73" stroke="none">
 ${[0, 1, 2, 3]
   .map(
     (_, i) => `<g transform="translate(0 ${i * 190})">
  <path d="M85 0H110Q105 95 110 186H85Q90 95 85 0ZM82 3H113V10H82Z"/>
  <path d="M91 15H96V174H91Z" fill="#b1d19c"/>
  <path d="M101 10Q124 25 170 42Q127 32 99 19M125 28Q156 6 178 20Q161 18 125 30M138 33Q170 33 187 69Q161 46 138 33M119 27Q142 48 133 86Q132 66 119 27"/>
 </g>`,
   )
   .join('')}
 </g>`,
)
export const mist = svg(
  540,
  820,
  `<g stroke="none" fill="#fffef1">
 <path d="M0 120Q98 140 139 112T250 105Q272 123 391 128Q265 133 201 141T0 145Z"/>
 <path d="M540 565Q510 565 469 542Q399 501 360 542Q332 562 178 568Q376 597 540 580Z"/>
 <path d="M149 335Q216 331 340 335Q249 349 149 335M297 690Q337 679 431 685Q365 698 297 690Z"/>
 </g>`,
)
