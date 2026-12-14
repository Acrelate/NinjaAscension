// Small HUD symbols and obstacle textures are drawn once at load time.
function svg(width: number, height: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
 <g stroke="#110e27" stroke-width="4" stroke-linejoin="round">${body}</g></svg>`
}
export const art = {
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
