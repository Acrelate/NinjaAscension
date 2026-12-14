import Phaser from 'phaser'
import './style.css'
import {listen} from './input'
import {sound} from './sound'
import {Climb} from './scene'
const scene=new Climb()
const hud=document.querySelector<HTMLElement>('#hud')!
const overlay=document.querySelector<HTMLElement>('#overlay')!
const arena=document.querySelector<HTMLElement>('#arena')!
type State='menu'|'playing'|'pause'|'results'
let state:State='menu'
function show(s:State){
 state=s;scene.playing=s==='playing'
 arena.hidden=s==='menu'
 overlay.innerHTML=s==='menu'?'<section>Ninja Ascension<button id="start">开始游戏</button></section>':s==='playing'?'':`<section>${s==='pause'?'<button id="resume">继续游戏</button>':'本局高度 '+scene.run.height+' m'}<button id="start">再来一次</button><button id="back">返回首页</button></section>`
}
function start(){sound.unlock();scene.startRun();show('playing')}
scene.ready=()=>{
 show('menu')
 listen(scene.game.canvas,action=>{
   if(action==='jump'&&state==='playing')scene.run.jump()
   if(action==='pause'){
     if(state==='playing')show('pause')
     else if(state==='pause')show('playing')
   }
   if(action==='enter'&&(state==='menu'||state==='results'))start()
 })
 document.addEventListener('click',e=>{
  switch((e.target as Element).closest('button')?.id){
   case 'start':start();break
   case 'resume':show('playing');break
   case 'pause':show('pause');break
   case 'back':show('menu');break
  }
 })
 const pause=()=>{if(state==='playing')show('pause')}
 window.addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 hud.innerHTML='<span></span><button id="pause">暂停</button>'
 scene.renderHud=()=>{
   const r=scene.run
   hud.querySelector('span')!.textContent=r.height+' m · '+r.score+' 分 · 金币 '+r.coins+' · '+r.combo+' 连击'
   hud.dataset.wall=r.air?'air':r.side===1?'right':'left'
   if(r.dead)show('results')
 }
}
new Phaser.Game({type:Phaser.CANVAS,parent:'canvas',width:540,height:960,transparent:true,scene,
 scale:{mode:Phaser.Scale.NONE},audio:{noAudio:true},banner:false})
