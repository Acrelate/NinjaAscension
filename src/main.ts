import Phaser from 'phaser'
import './style.css'
import { listen } from './input'
import { burstDuration, hitCost, zones } from './pursuit'
import { stages } from './climb'
import { Climb } from './scene'
import { sound } from './sound'
import { record, finish, readSave, writeSave, skins } from './save'
import {
  home,
  paused,
  results,
  settings,
  characters,
  achievements,
  hudView,
} from './views'
const get = (id: string) => document.getElementById(id)!
const scene = new Climb()
const hud = get('hud'),
  overlay = get('overlay'),
  arena = get('arena')
const save = readSave()
sound.enabled = save.sound
sound.musicEnabled = save.music
type State =
  | 'menu'
  | 'playing'
  | 'pause'
  | 'results'
  | 'caught'
  | 'settings'
  | 'skins'
  | 'medals'
let state: State = 'menu'
let jumped = false
let noticeUntil = 0
let canReplayAt = 0
function persist() {
  get('storage').hidden = writeSave(save)
}
function show(s: State) {
  state = s
  scene.playing = s === 'playing'
  if (!scene.playing) sound.stopMusic()
  const menu = ['menu', 'settings', 'skins', 'medals'].includes(s)
  arena.hidden = menu
  arena.inert = !scene.playing
  scene.scene.setVisible(!menu)
  get('app').classList.toggle('in-game', !menu)
  get('petals').hidden = !menu || !save.motion
  get('app').classList.toggle('still', !save.motion)
  arena.classList.toggle('caught', s === 'caught' || s === 'results')
  if (s === 'caught') {
    const finishCapture = () => {
      if (state === 'caught') show('results')
    }
    if (scene.motion) scene.capture.start(finishCapture)
    else setTimeout(finishCapture, 350)
    return
  }
  if (s === 'results') {
    const best = scene.run.height > record(save)
    const unlocks = finish(save, scene.run)
    persist()
    canReplayAt = performance.now() + 320
    overlay.innerHTML = results(save, scene.run, unlocks, best)
    if (best)
      setTimeout(() => {
        if (state === 'results') sound.play('record')
      }, 340)
  } else if (menu) {
    overlay.innerHTML =
      home(save) +
      (s === 'skins'
        ? characters(save)
        : s === 'medals'
          ? achievements(save)
          : s === 'settings'
            ? settings(save)
            : '')
    if (s !== 'menu') overlay.querySelector('.home')!.setAttribute('inert', '')
  } else overlay.innerHTML = s === 'pause' ? paused(save) : ''
}
function start() {
  sound.unlock()
  jumped = false
  noticeUntil = 0
  scene.skin = save.skin
  scene.motion =
    save.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches
  scene.startRun(save.lethal)
  show('playing')
  scene.renderHud()
}
function togglePause() {
  if (state === 'playing') show('pause')
  else if (state === 'pause') show('playing')
  else if (state !== 'menu' && state !== 'results' && state !== 'caught')
    show('menu')
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    get('full')?.setAttribute('title', '此浏览器暂不支持全屏')
  }
}
function events() {
  listen(get('app'), (action) => {
    if (state === 'caught' && (action === 'jump' || action === 'enter'))
      scene.capture.skip()
    if (action === 'burst' && state === 'playing') scene.run.burst()
    if (action === 'jump' && state === 'playing') scene.run.jump()
    if (action === 'pause') togglePause()
    if (
      action === 'enter' &&
      (state === 'menu' ||
        (state === 'results' && performance.now() >= canReplayAt))
    )
      start()
  })
  // Activate on contact like a jump. Click remains the keyboard fallback.
  get('burst').addEventListener('pointerdown', (e) => {
    if (state === 'playing' && e.button === 0) scene.run.burst()
  })
  document.addEventListener('click', (e) => {
    const button = (e.target as Element).closest('button')
    if (!button) return
    sound.unlock()
    if (button.id !== 'volume' && button.id !== 'audio') sound.play('click')
    button.blur()
    if (button.dataset.skin) {
      const id = Number(button.dataset.skin)
      if (skins[id]?.open(save)) {
        save.skin = id
        persist()
        show('menu')
      }
      return
    }
    switch (button.id) {
      case 'mode':
        save.lethal = !save.lethal
        persist()
        show('menu')
        break
      case 'burst':
        if (state === 'playing' && e.detail === 0) scene.run.burst()
        break
      case 'start':
        start()
        break
      case 'resume':
      case 'pause':
        togglePause()
        break
      case 'close':
      case 'back':
        show('menu')
        break
      case 'audio':
      case 'volume':
        save.sound = !save.sound
        sound.enabled = save.sound
        sound.unlock()
        sound.play('click')
        persist()
        show(state)
        break
      case 'music':
        save.music = !save.music
        sound.musicEnabled = save.music
        persist()
        show(state)
        break
      case 'motion':
        save.motion = !save.motion
        persist()
        show(state)
        break
      case 'skins':
      case 'medals':
      case 'settings':
        show(button.id)
        break
      case 'full':
        void fullscreen()
        break
    }
  })
  const pause = () => {
    if (state === 'playing') show('pause')
  }
  window.addEventListener('blur', pause)
  document.addEventListener('fullscreenchange', () => {
    if (state === 'menu') show('menu')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
}
function ui() {
  hud.innerHTML = hudView
  const coins = get('coins').querySelector('b')!
  const hint = get('hint'),
    notice = get('notice')
  const set = (node: HTMLElement, value: string) => {
    if (node.textContent !== value) node.textContent = value
  }
  const visible = (el: HTMLElement, show: boolean) => {
    if (el.hidden === show) el.hidden = !show
  }
  scene.notify = (id) => {
    if (id === 'jump') jumped = true
    const messages: Partial<Record<typeof id, string>> = {
      shield: '护盾开启',
      boost: '疾风加速',
      magnet: '金币磁铁',
      blocked: '护盾抵挡！',
      break: '连击中断',
      defeat: '击破！',
      rush: '连跳过快 · 追猎逼近',
      thread: '穿门  +350',
      hit: '受击  −' + hitCost + ' m',
      caught: '深渊吞噬',
      perfect: '极限闪避  +150',
      counter: '精准反击  +200',
      burst: '影遁爆发！',
      wave: zones[scene.run.zone],
      seal: '金印  +250',
      smash: '击碎  +100',
    }
    const msg = messages[id]
    if (msg) {
      notice.textContent = msg
      notice.dataset.signal = id
      if (scene.motion)
        notice.animate(
          [
            { scale: '1.1', opacity: 0.6 },
            { scale: '.99', opacity: 1 },
            { scale: '1' },
          ],
          { duration: 210 },
        )
      noticeUntil = scene.run.time + (id === 'wave' ? 1.1 : 0.67)
    }
  }
  const gap = get('gap'),
    burst = get('burst') as HTMLButtonElement,
    zone = get('zone')
  let readyUntil = 0
  const touch = matchMedia('(pointer: coarse)').matches
  scene.renderHud = () => {
    const r = scene.run
    const chase = r.chase
    if (r.time === 0) readyUntil = 0
    const ready = chase.charge === 100
    if (ready && !burst.classList.contains('ready')) {
      sound.play('ready')
      readyUntil = r.time + 1.8
    }
    const danger = r.time - chase.lastHit < 1.8
    if (arena.dataset.zone !== String(r.zone))
      arena.dataset.zone = String(r.zone)
    arena.classList.toggle('danger', danger)
    arena.classList.toggle('powered', r.powered)
    set(
      zone,
      (r.lethal ? '修罗 · ' : '') +
        (r.stage + 1) +
        ' 阶  ' +
        (r.zone ? zones[r.zone] : stages[r.stage].name),
    )
    set(gap.querySelector('small')!, r.lethal ? '穿门次数' : '追猎距离')
    set(
      gap.querySelector('b')!,
      r.lethal ? String(chase.gates) : Math.ceil(chase.gap) + ' m',
    )
    visible(gap.querySelector('div')!, !r.lethal)
    if (!r.lethal)
      gap.querySelector('i')!.style.transform =
        'scaleX(' + Math.round(chase.gap * 2) / 110 + ')'
    if (burst.disabled === ready) burst.disabled = !ready
    burst.classList.toggle('ready', ready)
    burst.style.setProperty(
      '--fill',
      (r.powered
        ? (chase.until - r.time) / burstDuration
        : chase.charge / 100) *
        360 +
        'deg',
    )
    set(
      burst.querySelector('small')!,
      r.powered
        ? (chase.until - r.time).toFixed(1) + 's'
        : ready
          ? touch
            ? '点按'
            : 'Shift'
          : chase.charge + '%',
    )
    set(get('height'), r.height + ' m')
    set(get('score'), r.score.toLocaleString() + ' 分')
    set(coins, String(r.coins))
    set(get('combo'), r.combo > 1 ? '×' + r.combo + ' 连击' : '')
    for (const id of ['shield', 'boost', 'magnet'] as const) {
      const el = get(id)
      visible(el, r[id] > r.time)
      if (!el.hidden)
        set(el.querySelector('b')!, Math.ceil(r[id] - r.time) + 's')
    }
    let showNotice = noticeUntil > 0 && r.time <= noticeUntil
    const wall = r.air ? 'air' : r.side === 1 ? 'right' : 'left'
    if (hud.dataset.wall !== wall) hud.dataset.wall = wall
    const gate = r.items.find((o) => o.kind === 'gate' && o.at > r.distance)
    let guide = ''
    if (gate && gate.at - r.distance < r.speed * 1.15 && !r.powered) {
      showNotice = false
      if (!r.air && chase.gates < 3) guide = '光圈合拢时跳'
    } else if (!jumped && r.time < 2.7)
      guide = touch ? '轻触换墙' : '点击或空格换墙'
    else if (ready && r.time < readyUntil)
      guide = touch ? '点影遁冲刺' : '按 Shift 冲刺'
    else if (save.games < 3 && r.height >= 49 && r.height < 57)
      guide = '靠近飞鸦再起跳'
    set(hint, guide)
    visible(notice, showNotice)
    visible(hint, !showNotice && !!guide)
    if (r.dead) show('caught')
  }
}
scene.ready = () => {
  get('petals').innerHTML = Array.from(
    { length: 25 },
    (_, i) =>
      `<i style="left:${((i * 31) % 123) - 20}%;animation-delay:-${i * 1.31}s;animation-duration:${8 + (i % 6)}s;--z:${0.4 + (i % 5) * 0.23}"></i>`,
  ).join('')
  ui()
  events()
  show('menu')
}
new Phaser.Game({
  type: Phaser.CANVAS,
  // Run.advance already caps elapsed time and integrates fixed steps.
  // Phaser smoothing would cap slow startup frames a second time.
  fps: { smoothStep: false },
  parent: 'canvas',
  width: 540,
  height: 960,
  transparent: true,
  scene,
  scale: { mode: Phaser.Scale.NONE },
  audio: { noAudio: true },
  banner: false,
})
