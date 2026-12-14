# Ninja Ascension · 忍者攀升：天穹追猎

[**在线试玩**](https://acrelate.github.io/NinjaAscension/) · [游戏设计](docs/GAME_DESIGN.md) · [产品原则](PRODUCT_PRINCIPLES.md) · [参与开发](CONTRIBUTING.md)

深渊追猎者正在撕碎高塔。沿金币弧线换墙避开陷阱，或等敌人亮起金圈再翻滚反击，带走空中的金印。免费、免登录，无广告、商城或内购。

![忍者攀升首页](docs/menu.webp)

## 操作

| 动作 | 电脑 | 手机 |
| --- | --- | --- |
| 开始或重玩 | Enter 或画面按钮 | 轻触按钮 |
| 换墙 | 空格或点击游戏区 | 轻触游戏区 |
| 忍势满时发动影遁 | Shift 或右下角按钮 | 右下角影遁按钮 |
| 暂停或继续 | Esc 或画面按钮 | 暂停或继续按钮 |
| 全屏 | 浏览器支持时点首页右上角 | 取决于浏览器支持 |

角色会自动向上跑。左下方显示与追猎者的距离，受击会损失 26 米，归零时被捕。忍势满后可主动发动 2.4 秒的影遁，冲碎沿路的威胁。翻滚时可以击败飞鸦、敌忍和幽灵，碰到红刺或齿轮仍会受伤。护盾抵挡一次伤害，磁铁吸取金币，闪电短时加速。点击齿轮查看计分规则和声音设置。

<img src="docs/climb.webp" alt="竹林中的一局游戏" width="300">

进度仅保存在当前浏览器，换设备或清除站点数据会失去本地纪录。存储不可用时本次打开仍可玩。

## 开发

使用 Node.js 22.18+、npm、TypeScript、Phaser 3.90 和 Vite。无需密钥或服务端。

```sh
npm ci
npm run dev
```

### 验收

```sh
npx playwright install chromium firefox webkit
npm run check
```

`check` 依次进行类型检查、ESLint、Vitest、生产构建与 Playwright 测试。浏览器测试覆盖桌面 Chromium 和 Firefox、触屏 Chromium 和 WebKit。模拟器无法覆盖所有真机差异。可设置 `CHROME_PATH` 使用本机 Chrome，设置 `GAME_URL` 对以斜杠结尾的已部署地址执行浏览器测试。

### 结构

| 目录或文件 | 职责 |
| --- | --- |
| `src/pursuit.ts`、`src/abyss.ts` | 追逐规则、区域轮换与追猎者图形 |
| `src/game.ts` | 固定步长、移动、碰撞、生成、计分 |
| `src/scene.ts`、`src/sprites.ts` | Phaser 场景、循环墙面、动画帧和对象池 |
| `src/main.ts`、`src/input.ts` | 页面状态、输入、暂停和恢复 |
| `src/views.ts`、`src/icons.ts`、`src/style.css` | 菜单、HUD、弹窗和布局 |
| `src/save.ts`、`src/sound.ts` | 版本化存档、解锁和 Web Audio |
| `public/assets` | 本地画面素材、字体与授权 |
| `tests` | 单元、路线模拟与浏览器测试 |

## 部署

选择 GitHub Pages 的 GitHub Actions 发布方式。推送至 main 后，工作流执行检查并只发布通过验收的 `dist/`。PR 仅验证。Vite 使用相对资源路径，适配仓库子目录。

## 版本规划与许可

v1.1「天穹追猎」加入追猎距离、精准反击、极限闪避、金印、影遁与四种交替出现的事件。三个角色、三种道具和六项成就沿用原本的本地存档。后续可扩展城堡与雪山场景、更多挑战和本地每日任务。

游戏代码采用 [MIT](LICENSE)。插图、字体和运行时依赖详见 [素材说明](docs/ASSET_CREDITS.md)。
