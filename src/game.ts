export type Side = -1 | 1
export type Kind = 'thorns'|'crow'
export interface Item { kind:Kind; side:Side; at:number; x:number; phase:number }
export type Signal = 'jump'|'land'|'hit'|'defeat'
export const step = 1/120, flight = 0.34, ground = 682, edge = 186
const center = 270
export function randomFrom(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

export class Run {
 time=0
 distance=0
 elapsed=0
 side:Side=-1
 air=0
 buffered=0
 dead=false
 kills=0
 items:Item[]=[]
 next=760
 index=0
 rng:()=>number
 onSignal:(event:Signal,x:number,y:number)=>void=()=>{}
 constructor(seed=Date.now()){this.rng=randomFrom(seed);this.spawn()}
 get height(){return Math.floor(this.distance/24)}
 get score(){return 10*this.height+50*this.kills}
 get level(){return Math.min(1,this.distance/22000)}
 get speed(){return 208+this.level*144}
 get progress(){return this.air ? 1-this.air/flight : 0}
 get x(){return center+this.side*edge*Math.cos(Math.PI*this.progress)}
 get lift(){return 38*Math.sin(Math.PI*this.progress)}
 get y(){return ground-this.lift}
 jump(){
   if(this.dead)return
   if(this.air){if(this.air<=0.08)this.buffered=1;return}
   this.air=flight; this.onSignal('jump',this.x,this.y)
 }
 spawn(){
   while(this.next < this.distance+1100){
    const side:Side=this.index===0?-1:this.index===1?1:this.rng()<0.5?-1:1
    const kind:Kind=this.index===1||this.index>1&&this.rng()<0.4?'crow':'thorns'
    this.items.push({kind,side,x:center+side*edge,at:this.next,phase:this.rng()*6})
    this.next+=390+this.rng()*90-100*this.level
    this.index++
   }
 }
 advance(seconds:number){
   this.elapsed+=Math.min(seconds,0.1)
   while(this.elapsed>=step&&!this.dead){
     this.elapsed-=step
     this.tick()
   }
 }
 tick(){
   this.time+=step
   this.distance+=this.speed*step
   if(this.air){
     this.air=Math.max(0,this.air-step)
     if(!this.air){
       this.side=this.side===1?-1:1
       this.onSignal('land',this.x,this.y)
       if(this.buffered){this.buffered=0;this.jump()}
     }
   }
   this.spawn()
   for(let i=this.items.length-1;i>=0;i--){
     const o=this.items[i]
     if(o.at<this.distance-345){this.items.splice(i,1);continue}
     if(o.kind==='crow')o.x=center+o.side*(155+29*Math.cos(o.phase+this.time*3.6))
     const dy=o.at-this.distance-this.lift
     if(Math.abs(dy)>43||Math.abs(o.x-this.x)>48)continue
     if(o.kind==='crow'&&this.air){
       this.items.splice(i,1);this.kills++;this.onSignal('defeat',o.x,this.y-dy)
     }else{
       this.dead=true;this.onSignal('hit',this.x,this.y);break
     }
   }
 }
}
