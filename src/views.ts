import { icon } from './icons'
import { record, progress, medals, skins, type Save } from './save'
import { icons } from './sprites'
import type { Run } from './game'
const btn = (id: string, name: string, art: Parameters<typeof icon>[0]) =>
  `<button id="${id}" class="round" title="${name}" aria-label="${name}">${icon(art)}</button>`
const start = (label: string) =>
  `<button class="primary" id="start">${icon('play')}<b>${label}</b></button>`
export const volume = (save: Save) =>
  btn(
    'volume',
    save.sound ? '关闭声音' : '开启声音',
    save.sound ? 'sound' : 'mute',
  )
export function home(s: Save) {
  return `<div class="home">
 <div class="top">
 <div class="best">${icon('trophy')}<div><small>${s.lethal ? '修罗' : '追猎'}纪录</small><strong>${record(s).toLocaleString()} <i>m</i></strong></div></div>
 <div class="buttons">${volume(s)}${btn('settings', '游戏设置', 'gear')}${document.fullscreenEnabled ? btn('full', '切换全屏', document.fullscreenElement ? 'exit' : 'full') : ''}</div>
 </div>
 <div class="splash">
  <h1><img class="logo" src="./assets/logo.webp" alt="Ninja Ascension"><span>血月修罗</span></h1>
  <div class="hero skin${s.skin}"><img alt="${skins[s.skin].name}" src="./assets/cover.webp"></div>
  <div class="actions">
    <button id="mode" aria-pressed="${s.lethal}" class="${s.lethal ? 'lethal' : ''}">${s.lethal ? '修罗 · 一击即死' : '追猎 · 切换修罗'} <span>⇄</span></button>
    ${start(s.lethal ? '挑战修罗' : '开始游戏')}
    <div class="shortcuts">
      <button id="skins">${icon('ninja')}角色</button>
      <button id="medals">${icon('medal')}成就</button>
    </div>
  </div>
 </div></div>`
}
export function panel(title: string, body: string, close = true) {
  return `<div class="veil"><section role="dialog" aria-label="${title}"><h2>${title}</h2>
 ${close ? btn('close', '关闭', 'close') : ''}
 <div class="body">${body}</div></section></div>`
}
export function characters(s: Save) {
  return panel(
    '选择角色',
    `<div class="characters">${skins
      .map(
        (k, i) =>
          `<button class="character ${s.skin === i ? 'picked' : ''}" data-skin="${i}" ${k.open(s) ? '' : 'disabled'}>
 <span class="avatar skin${i}"></span><b>${k.name}</b>
 <small>${k.open(s) ? (s.skin === i ? '已选择' : '选择') : icon('lock') + k.hint.replace(' ', '<br>')}</small></button>`,
      )
      .join('')}</div><p>外观随攀爬进度解锁，所有忍者能力相同。</p>`,
  )
}
export function achievements(s: Save) {
  return panel(
    '我的成就',
    `<div class="summary">累计 ${s.total} m · ${s.games} 局 · ${s.coins} 枚金币</div>
 ${medals
   .map(([name, key, target, desc]) => {
     const val = Math.min(progress(s, key), target)
     return `<div class="badge ${val < target ? 'locked' : ''}">${icon('medal')}<div><b>${name}</b><small>${desc}</small></div><strong>${val === target ? '已达成' : val + ' / ' + target}</strong></div>`
   })
   .join('')}`,
  )
}
export function settings(s: Save) {
  return panel(
    '游戏设置',
    `<button class="setting" id="audio">游戏声音 <b>${s.sound ? '开启' : '关闭'}</b></button>
 <button class="setting" id="music">背景音乐 <b>${s.music ? '开启' : '关闭'}</b></button>
 <button class="setting" id="motion">动态特效 <b>${s.motion ? '开启' : '关闭'}</b></button>
 <h3>游玩指南</h3>
<p>轻触空白处即可换墙。80 米开始折返，160 米出现单门，260 米进入轮换区域，400 米起会遇到连门，600 米达到最高常规速度。</p>
<p>双门封锁两侧时，盯住中央光圈，外圈缩到金环时起跳，从中间穿过得 350 分。连门要跳两次。</p><p>首页可切换修罗模式。速度更快、门更窄、没有护盾，受击一次本局结束。两种模式分开计纪录。</p>
 <p>点击游戏区域或按空格换墙。跳跃中撞击敌人得分，避开红刺和齿轮。5 秒内连续击败敌人，最高得分 ×3。</p>
 <p>追猎者会在开局后隐去，受击时短暂现身。受击损失 32 米和 25 点忍势，距离归零就会被抓住。盲目连跳会让它逼近。贴着陷阱换墙、在敌人亮出金圈时反击，或抢空中的金印，能攒忍势并拉开距离。</p>
 <p>忍势满后按 Shift 或点右下角影遁，1.15 秒内无敌冲刺。激光虚线会变为实线，提前换墙！</p>
 <p>每米 10 分，每枚金币 5 分。击败飞鸦得 50 分，其他敌人 100 分。</p>
 <div class="guide">${icons.shield}护盾 ${icons.boost}加速 ${icons.magnet}磁铁</div>
 <p>Enter 开始或重玩，Esc 暂停或继续。进度仅保存在此浏览器中。</p>`,
  )
}
const back = '<button id="back" class="text">返回首页</button>'
export function paused(s: Save) {
  return panel(
    '暂停中',
    `<button id="resume" class="primary">${icon('play')}<b>继续游戏</b></button>
 <button class="setting" id="audio">游戏声音 <b>${s.sound ? '开启' : '关闭'}</b></button>
 <button id="start" class="setting">重新开始 <b>↻</b></button>${back}`,
    false,
  )
}
export function results(s: Save, r: Run, unlocked: string[], best: boolean) {
  const reason =
    r.cause === 'gate'
      ? '双门'
      : r.cause === 'laser'
        ? '激光'
        : r.cause === 'thorns'
          ? '红刺'
          : r.cause === 'wheel'
            ? '齿轮'
            : '敌人'
  return panel(
    best ? '新纪录！' : '本局结算',
    `
 <div class="record">${r.height} <i>m</i></div>
 <div class="summary">${s.lethal ? '修罗' : '追猎'}最高 ${record(s)} m · 最高分 ${s.lethal ? s.lethalScore : s.score}</div>
 <div class="stats">${[
   ['得分', r.score],
   ['金币', r.coins],
   ['击败', r.kills],
   ['连击', r.peak],
 ]
   .map(([k, v]) => `<div><strong>${v}</strong>${k}</div>`)
   .join('')}</div>
 <div class="tricks">穿门 ${r.chase.gates} · 闪避 ${r.chase.perfects} · 反击 ${r.chase.counters} · 影遁 ${r.chase.bursts}</div>
 <div class="tip">${r.lethal ? '修罗 · ' + reason + '命中，挑战结束。' : reason + '让追猎者追上了你。'}<br>${reason === '双门' ? (r.gateMiss === 'idle' ? '双门要从中间穿过。' : r.gateMiss === 'early' ? '起跳太早。' : '起跳太晚。') + '等外圈缩到金环再跳。' : r.chase.charge === 100 ? '忍势已满时，按 Shift 或点影遁可脱险。' : reason === '敌人' ? '看到惊叹号，等敌人扑近再起跳反击。' : reason === '激光' ? '虚线亮起就准备跳到另一侧。' : '沿着金币弧线换墙，连续红刺要折返。'}</div>
 <div class="goal">${record(s) > r.height ? '再爬 ' + (record(s) - r.height + 1) + ' 米就能破纪录' : '下一目标 · ' + (Math.floor(r.height / 50) + 1) * 50 + ' 米'}</div>
 ${unlocked.length ? `<p class="earned">${unlocked.join(' ')}</p>` : ''}
 ${start('再来一次')}${back}`,
    false,
  )
}
export const hudView = `<div class="meter"><strong id="height"></strong><small id="score"></small></div>
 <div id="coins">${icons.coin}<b></b></div>${btn('pause', '暂停', 'pause')}
 <div id="combo"></div><div id="powers">${(['shield', 'boost', 'magnet'] as const).map((k) => `<span id="${k}">${icons[k]}<b></b></span>`).join('')}</div>
 <div id="zone"></div>
 <div id="gap"><small>追猎距离</small><b></b><div><i></i></div></div>
 <button id="burst" aria-label="影遁爆发" title="影遁 · Shift"><span>影遁<small></small></span></button>
 <div id="hint"></div><div id="notice"></div>`
