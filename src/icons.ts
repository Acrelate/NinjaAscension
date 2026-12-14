// Compact inline art keeps controls sharp at any display scale.
const paths = {
  trophy: `<path d="M12 10H4Q4 27 19 27M36 10H44Q44 27 29 27" stroke="#ffbf26" stroke-width="5" fill="none"/>
 <path fill="#f48416" d="M11 5H37V14Q37 27 27 30V36L36 39V44H12V39L21 36V30Q11 26 11 14Z"/>
 <path fill="#ffd23c" d="M12 6H33V14Q32 27 22 29Q12 25 12 15ZM22 29H25V38H22ZM13 39H35V41H13Z"/>
 <path fill="#fff9ba" d="M10 4H38V8H10ZM23 10L26 15L32 16L27 20L28 26L23 23L17 26L19 20L14 16L20 15Z"/>`,
  medal: `<path d="M13 23L5 43L14 40L18 47L25 29L32 46L36 39L44 42L34 22" fill="#ff3d2c" stroke="#611e25" stroke-width="2"/>
 <circle cx="24" cy="19" r="17" stroke="#8d411b" stroke-width="3" fill="#ffca1e"/>
 <circle cx="24" cy="19" r="13" fill="#ff9110" stroke="#fff188" stroke-width="2"/>
 <path fill="#fff594" d="M24 7L28 15L36 16L30 22L31 30L24 26L17 30L18 22L12 16L20 15Z"/>`,
  ninja: `<path fill="#e33023" d="M15 15L3 7L2 20L11 21L1 29L9 34Z"/>
 <rect x="7" y="4" width="39" height="40" rx="17" fill="#273153" stroke="#0a1832" stroke-width="3"/>
 <path fill="#fa332a" d="M6 16Q26 9 45 15L47 23Q26 18 6 24Z"/>
 <path fill="#ffda9d" stroke="#07172a" stroke-width="2" d="M14 27Q28 21 44 26Q45 38 19 34Q14 33 14 27Z"/>
 <path d="M21 27L25 30V32M39 27L36 30V32" stroke="#0d1727" stroke-width="3" fill="none"/>
 <path fill="#ffe26d" d="M30 10L33 15L38 16L33 18L30 23L28 18L23 16L28 15Z"/>`,
  play: '<path d="M10 6Q10 1 15 4L42 21Q46 24 42 27L15 44Q10 47 10 42Z"/>',
  pause:
    '<rect x="9" y="6" width="10" height="36" rx="3"/><rect x="29" y="6" width="10" height="36" rx="3"/>',
  full: '<path d="M6 19V6H19M29 6H42V19M42 29V42H29M19 42H6V29" stroke="currentColor" stroke-width="5" fill="none"/>',
  exit: '<path d="M5 17H17V5M31 5V17H43M43 31H31V43M17 43V31H5" stroke="currentColor" stroke-width="5" fill="none"/>',
  sound:
    '<path d="M3 17H12L25 6V42L12 31H3Z"/><path d="M31 16Q39 24 31 32M37 9Q51 24 37 39" fill="none" stroke="currentColor" stroke-width="4"/>',
  mute: '<path d="M3 17H12L25 6V42L12 31H3Z"/><path d="M32 18L44 30M32 30L44 18" stroke="currentColor" stroke-width="4"/>',
  gear: `<g fill="none" stroke="currentColor"><circle cx="24" cy="24" r="12.5" stroke-width="8"/>${Array.from({ length: 8 }, (_, i) => '<path transform="rotate(' + i * 45 + ' 24 24)" d="M24 10V6" stroke-width="7"/>').join('')}</g>`,
  close:
    '<path d="M10 10L38 38M38 10L10 38" stroke="currentColor" stroke-width="7"/>',
  lock: '<rect x="8" y="21" width="32" height="24" rx="4"/><path fill="none" stroke="currentColor" stroke-width="6" d="M14 20V14A10 10 0 0 1 34 14V20"/>',
}
export function icon(name: keyof typeof paths) {
  return `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}
