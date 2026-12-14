// All sprite frames are generated once and reused by Phaser.
const ink = '#101e39'
const svg=(w:number,h:number,body:string)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${body}</g></svg>`
const star='<path d="M0 -8L3 -3L8 0L3 3L0 8L-3 3L-8 0L-3 -3Z"/>'
export function ninja(frame:number, scarf='#f62f31', suit='#243068'){
 const a=frame<4?Math.sin(frame*Math.PI/2):0.7
 const jump=frame===4
 const limb=(x:number,y:number,dx:number,dy:number)=>`<path d="M${x} ${y}l${dx*.65} ${dy*.28}L${x+dx} ${y+dy}" fill="none" stroke-width="14"/>
 <path d="M${x} ${y}l${dx*.65} ${dy*.28}L${x+dx} ${y+dy}" fill="none" stroke="${suit}" stroke-width="9"/>
 <circle cx="${x+dx*.8}" cy="${y+dy*.6}" r="4" stroke="white" stroke-width="2"/> `
 return svg(104,106,`
 <path fill="${scarf}" d="M48 48Q${17+a*7} 51 29 80T${8+7*a} 99Q${40+a*7} 110 40 78T61 57Z"/>
 ${limb(48,60,jump?-17:-11,18+a*14)}
 ${limb(59,60,jump?22:16,18-a*14)}
 ${limb(65,53,19,jump?-16:14*a)}
 <rect x="38" y="45" width="33" height="27" rx="10" fill="${suit}"/>
 <path stroke="#ad5d26" stroke-width="6" d="M40 63L70 68"/>
 <rect x="54" y="62" width="9" height="8" rx="2" fill="#ffce52" stroke-width="1"/>
 ${limb(44,54,-15,jump?-12:-14*a)}
 <path d="M44 20Q24 21 22 7L31 10L30 3Q49 1 44 20" fill="${ink}"/>
 <rect x="26" y="10" width="60" height="46" rx="21" fill="${suit}"/>
 <path d="M32 27Q40 8 66 14" stroke="#7583ca" fill="none"/>
 <rect x="42" y="29" width="44" height="17" rx="9" fill="#ffcc91"/>
 <path d="M56 35L62 38V41M80 34L77 37V40" stroke-width="4"/>
 <path fill="${scarf}" d="M25 27Q56 17 85 20L88 31Q55 27 25 38Z"/>
 <rect x="54" y="18" width="23" height="14" rx="3" fill="#eef6f7" stroke-width="2"/>
 <g transform="translate(66 25) scale(.6)">${star}</g>
 <path d="M31 47Q54 56 77 50L73 58Q56 65 31 54Z" fill="${scarf}"/>
 <path d="M35 51L56 56" stroke="#ff8759" stroke-width="2"/>`)
}
export function crow(frame:number){
 return svg(90,78,`
 <path fill="#604191" d="M38 37 Q16 ${-9+frame*80} 3 ${6+frame*49} Q5 43 28 50 M56 35 Q76 ${-9+frame*80} 87 ${6+frame*49} Q85 43 63 50"/>
 <path fill="#342959" d="M45 22L61 12L59 23C90 38 66 70 45 69S0 38 31 23L28 12Z"/>
 <path d="M25 39L43 46Q34 58 25 39M65 39L47 46Q56 58 65 39" fill="#fffe86" stroke="#ff5534"/>
 <path fill="#ff9a2a" d="M36 52L45 47L54 52L45 60Z"/>
 <path d="M29 29L43 33" stroke="#9879d9" stroke-width="4"/>`)
}
export const spikes=svg(76,88,`
 <path fill="#992135" d="M2 5H22L65 18L33 31L74 43L33 56L65 71L22 83H2Z"/>
 <path fill="#ff492c" stroke="#ffe497" d="M17 7L63 18L17 23M18 29L71 43L18 44M17 57L62 70L17 71"/>
 <rect x="2" y="3" width="16" height="82" fill="#6a2b30"/>
 <path d="M10 15V16M10 71V72" stroke-width="8" stroke="#ffbe48"/>`)
export const wall=svg(56,480,`
 <path fill="#76302b" d="M0 0H55V480H0Z"/>
 <path stroke="#b44730" stroke-width="17" d="M34 0V480"/>
 <path stroke="#f68342" stroke-width="5" d="M50 0V480"/>
 <path stroke="#3c2430" stroke-width="7" d="M17 0V480"/>
 ${[0,120,240,360].map(y=>`<g transform="translate(0 ${y})">
 <path d="M0 16H53V43H0" fill="#305166"/>
 <path stroke="#799999" stroke-width="4" d="M0 19H51"/>
 <circle cx="37" cy="31" r="6" fill="#ffa440"/>
 <path stroke="#fa9d57" stroke-width="2" d="M29 58V85M39 88V108"/></g>`).join('')}`)
