import Phaser from 'phaser'
import './style.css'
import {listen} from './input'
new Phaser.Game({
 type:Phaser.AUTO, parent:'canvas',width:540,height:960,backgroundColor:'#155065',
 scene:{create(){
    const hud=document.querySelector('#hud')!
    hud.textContent='Ninja Ascension · 忍者攀升'
    listen(this.game.canvas, action=>{hud.textContent=action})
 }}
})
