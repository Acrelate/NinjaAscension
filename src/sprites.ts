// All sprite frames are generated once and reused by Phaser.
const ink = '#101e39'
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${body}</g></svg>`
const star = '<path d="M0 -8L3 -3L8 0L3 3L0 8L-3 3L-8 0L-3 -3Z"/>'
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
 <path fill="#201b31" d="M0 0H55V480H0Z"/>
 <path stroke="#492239" stroke-width="17" d="M34 0V480"/>
 <path stroke="#dc683c" stroke-width="5" d="M50 0V480"/>
 <path stroke="#110e24" stroke-width="7" d="M17 0V480"/>
 ${[0, 120, 240, 360]
   .map(
     (y) => `<g transform="translate(0 ${y})">
 <path d="M0 16H53V43H0" fill="#29314a"/>
 <path stroke="#9a8176" stroke-width="4" d="M0 19H51"/>
 <circle cx="37" cy="31" r="6" fill="#ffa440"/>
 <path stroke="#8a4554" stroke-width="2" d="M29 58V85M39 88V108"/></g>`,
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
  wheel: svg(
    88,
    88,
    `
 <g transform="translate(44 44)">
 ${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${36 * i})" fill="#f83c36" d="M-12 -22L-3 -42L11 -20Z"/>`).join('')}
 <circle r="28" fill="#492039"/><circle r="19" fill="#f54236" stroke="#ffaf46"/>
 <g transform="scale(2)" fill="#fff4ad">${star}</g></g>`,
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
