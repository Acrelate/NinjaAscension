import type {Signal} from './game'
const tones: Record<Signal| 'click'|'record',number[]> = {
 jump:[320,575], land:[124], hit:[255,155,92,55],defeat:[526,784,1046],
 coin:[1050,1396],shield:[587,740,880],magnet:[392,494,587],boost:[440,587,880],
 break:[330,220],blocked:[790,330],click:[587,880],record:[523,659,784,1046,1318]
}
export class Sound {
 enabled=true
 private ctx?:AudioContext
 unlock(){
  if(!this.enabled||!window.AudioContext)return
  this.ctx??=new AudioContext()
  if(this.ctx.state==='suspended')void this.ctx.resume()
 }
 play(id:keyof typeof tones){
  const ctx=this.ctx
  if(!this.enabled||!ctx||ctx.state!=='running')return
  tones[id].forEach((f,i)=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain()
    const start=ctx.currentTime+i*(id==='record'?.11:.051)
    const end=start+(id==='land'?.055:.14)
    osc.type=id==='hit'||id==='land'?'triangle':'sine'
    osc.frequency.value=f
    if(id==='jump')osc.frequency.exponentialRampToValueAtTime(f*1.4,end)
    gain.gain.setValueAtTime(.001,start)
    gain.gain.exponentialRampToValueAtTime(id==='coin'?.065:.1,start+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,end)
    osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(end)
  })
 }
}
export const sound = new Sound()
