# 素材与依赖

- `public/assets/valley.webp`、`hero.webp`、`logo.webp` 为本项目使用 OpenAI 图像生成工具创作的场景、角色与标题插图，使用 FFmpeg 转换为 WebP。未使用参考游戏的图像或音频。README 中的截图取自本项目运行画面。
- 矢量角色帧、环境、敌人、图标与道具由项目代码绘制。音乐与音效由 Web Audio 实时合成。
- 中文标题字体为 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 的 900 字重子集，使用 fontTools 按游戏文本进行裁剪。授权见 [SIL OFL 1.1](../public/assets/OFL.txt)。新增汉字时应更新子集，缺字将使用系统后备字体。
- 运行时依赖 Phaser 3.90.0 和 EventEmitter3 5.0.4 均采用 MIT。相关声明随发布包提供，见 [第三方许可](../public/THIRD_PARTY.txt)。其余 npm 工具仅用于开发、构建和测试。
