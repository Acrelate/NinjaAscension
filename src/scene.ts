import Phaser from 'phaser'
import {Run,ground} from './game'
import {ninja,spikes,crow,wall} from './sprites'
export class Climb extends Phaser.Scene {
 run = new Run()
 playing=false
 hero!:Phaser.GameObjects.Image
 walls:Phaser.GameObjects.TileSprite[]=[]
 pool:Phaser.GameObjects.Image[]=[]
 ready=()=>{}
 renderHud=()=>{}
 preload(){
   const add=(name:string,svg:string)=>this.load.image(name,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
   for(let i=0;i<5;i++)add('hero'+i,ninja(i))
   add('thorns',spikes)
   add('crow0',crow(0));add('crow1',crow(1))
   add('wall',wall)
 }
 create(){
   for(const x of [28,512])this.walls.push(this.add.tileSprite(x,480,56,960,'wall').setFlipX(x>270))
   this.hero=this.add.image(0,0,'hero0').setDepth(4)
   this.ready()
 }
 startRun(){
   this.run=new Run()
   this.playing=true
   this.draw()
 }
 update(_time:number,ms:number){
   if(!this.playing)return
   this.run.advance(ms/1000)
   this.draw()
   this.renderHud()
 }
 draw(){
   const r=this.run
   for(const w of this.walls)w.tilePositionY=-r.distance
   for(let i=0;i<Math.max(this.pool.length,r.items.length);i++){
     const item=r.items[i]
     if(!item){this.pool[i].setVisible(false);continue}
     const texture=item.kind==='crow'?'crow'+(Math.floor(r.time*7)%2):item.kind
     const sprite=this.pool[i]??=this.add.image(0,0,texture)
     sprite.setTexture(texture).setVisible(true).setFlipX(item.side>0)
       .setPosition(item.x,ground+r.distance-item.at)
   }
   const frame=r.air?4:Math.floor(r.distance/16)%4
   this.hero.setTexture('hero'+frame).setScale(.88).setFlipX(r.side>0)
     .setPosition(r.x,r.y+(r.air?0:3*Math.cos(r.distance/9)))
     .setAngle(r.air?-r.side*(360*r.progress):r.side*18)
 }
}
