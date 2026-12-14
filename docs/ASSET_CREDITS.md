# 素材与依赖

- `public/assets/` 中的 `night.webp`、`wide.webp`、`cover.webp`、`actors.webp`、`oni.webp` 和 `logo.webp` 为本项目使用 OpenAI 图像生成工具创作的场景、角色与标题插图，使用 FFmpeg 转换为 WebP。未使用参考游戏的图像或音频。README 中的截图取自本项目运行画面。
- 角色动作和敌人的原图来自同一张九格图集，按姿势分别取帧。墙面、双门、图标与道具由代码绘制。[图像生成提示词](ART_PROMPTS.md) 记录新版插图的生成方式。
- `blood.mp3` 是为本项目编写的 168 BPM 追逐配乐，32 小节，鼓、低音、弦乐与铜管声部均通过程序合成，无外部采样。Web Audio 播放循环配乐并实时合成提示音。
- 中文标题字体为 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 的 900 字重子集，使用 fontTools 按游戏文本进行裁剪。授权见 [SIL OFL 1.1](../public/assets/OFL.txt)。新增汉字时应更新子集，缺字将使用系统后备字体。
- 运行时依赖 Phaser 3.90.0 和 EventEmitter3 5.0.4 均采用 MIT。相关声明随发布包提供，见 [第三方许可](../public/THIRD_PARTY.txt)。其余 npm 工具仅用于开发、构建和测试。
