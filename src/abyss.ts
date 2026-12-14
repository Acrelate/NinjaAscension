// The mask, horns and energy field move as one. Hands track the climbing
// walls separately. Everything stays below the player's collision area.
function svg(width: number, height: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
 <defs><linearGradient id="dark" x2="0" y2="1"><stop stop-color="#a23e69"/><stop offset=".38" stop-color="#442145"/><stop offset="1" stop-color="#140c29"/></linearGradient>
 <linearGradient id="flame" x2="0" y2="1"><stop stop-color="#ffdc7d"/><stop offset=".45" stop-color="#ff4852"/><stop offset="1" stop-color="#990d44"/></linearGradient></defs>
 <g stroke="#110e27" stroke-width="4" stroke-linejoin="round">${body}</g></svg>`
}
const half = `
 <path fill="#20102e" d="M272 264H-4V49Q31 110 67 106L50 26L125 95L109 49L182 105L270 94Z"/>
 <path fill="url(#dark)" d="M270 66L220 43L234 71L178 54L201 95L117 95L154 130L109 124L190 192L204 219L270 226Z"/>
 <path fill="url(#flame)" d="M219 100Q154 85 133 5Q106 93 189 124Z"/>
 <path fill="#592248" d="M140 56L163 78L147 77L165 94L154 93Q131 70 129 33Z" stroke="none"/>
 <path d="M270 125L206 87L119 81L191 128L221 165L248 165Z" fill="#0c0b21"/>
 <path d="M252 143Q214 97 161 104Q209 168 252 143" fill="#ff234a" stroke="#ce2642" stroke-width="9"/>
 <path d="M250 142Q213 112 180 111Q206 151 250 142" fill="#fff4a8" stroke="none"/>
 <path d="M211 119L223 125L217 139Z" stroke="none" fill="#d80333"/>
 <path d="M270 144L245 110L147 80L211 89L252 108L270 132" fill="#ca4567"/>
 <path d="M174 153L214 170L237 164L270 175V247H211L220 208Z" fill="#0d0b20"/>
 <path d="M191 168L218 179L228 219Z M229 176L248 171L250 196Z" fill="#ffce9c"/>
`
export const art = {
  oni: svg(
    540,
    260,
    half +
      '<g transform="translate(540 0) scale(-1 1)">' +
      half +
      '</g><path fill="#ffac63" d="M270 62L287 99L270 119L253 99Z"/><path fill="#f81440" stroke="none" d="M270 78L278 98L270 109L262 98Z"/>',
  ),
  claw: svg(
    106,
    136,
    `<path d="M0 120Q-3 35 41 41Q80 25 102 88L67 131Z" fill="#241333"/>
 ${[0, 1, 2].map((i) => `<g transform="translate(${30 * i} ${i === 1 ? 0 : 24})"><path d="M3 81Q0 22 42 6Q25 40 39 65L28 86Z" fill="url(#flame)"/><path fill="#532045" d="M4 65L34 54L41 81L21 102L0 98Z"/></g>`).join('')}`,
  ),
  seal: svg(
    52,
    52,
    `<path fill="#ffae11" d="M26 1L51 26L26 51L1 26Z"/>
 <path stroke="#fff0a1" stroke-width="3" fill="#fa4e1d" d="M26 7L45 26L26 45L7 26Z"/>
 <path stroke="none" fill="#fffad9" d="M26 11L30 22L40 26L30 30L26 41L22 30L12 26L22 22Z"/>`,
  ),
  laser: svg(
    142,
    58,
    `<path stroke="#ee0054" stroke-width="19" d="M5 29H136"/><path stroke="#ffefde" stroke-width="7" d="M5 29H136"/>
 <path d="M4 3H24L48 29L24 55H4Z" fill="#72235a"/><path d="M18 14L34 29L18 44Z" fill="#ff8548" stroke="#fdfbd2"/>`,
  ),
  warning: svg(
    142,
    58,
    `<path stroke="#ce164c" stroke-width="6" stroke-dasharray="12 7" d="M5 29H136"/><path d="M4 3H24L48 29L24 55H4Z" fill="#421945"/><path stroke-width="5" stroke="#ffdd56" d="M19 14V32M19 37V42"/>`,
  ),
  alert: svg(
    42,
    38,
    `<path fill="#e6321e" stroke="#ffde75" d="M21 2L40 36H2Z"/><path stroke="white" stroke-width="5" d="M21 13V23M21 26V31"/>`,
  ),
  debris: svg(
    24,
    30,
    '<path fill="#70254b" d="M12 2L22 11L16 27L3 23L2 8Z"/><path stroke="#ff9e65" d="M3 8L12 4L20 10"/>',
  ),
}
