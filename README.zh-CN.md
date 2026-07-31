# opencode-sounds

为 [opencode](https://opencode.ai) 添加细腻、带有苹果风格的声音通知。

是不是经常这样:让 opencode 去干活,你切到别的窗口,回来对着终端发呆——*"它还在想?搞完了吗?是不是在等我回话?"*

这个插件会用声音安静地告诉你答案。三种短小、精心设计的声音,让你不用盯着屏幕,也能知道 opencode 是搞定了、出问题了、还是在等你拿主意。

- **English** → [README.md](./README.md)
- **日本語版** → [README.ja.md](./README.ja.md)

## 三种声音

| 发生的事               | 声音                       | 感觉                               |
| ---------------------- | -------------------------- | ---------------------------------- |
| 任务完成               | 明亮的上行铃声             | 轻轻一句"收工了"                   |
| 出了问题               | 柔和低沉的双音             | 温和地提醒"嘿,留个神"             |
| 需要你回答             | 友好的上行双音             | 礼貌地说"轮到你了"                 |

每个声音都不超过一秒,而且刻意做得很轻——目的是提醒,不是吓你一跳。

## 安装

### 方式一 —— npm 插件

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["opencode-sounds"]
}
```

保存后重启 opencode 即可。

### 方式二 —— 从源码安装(不需要 npm)

```bash
git clone https://github.com/drkai-lab/opencode-sounds.git
cp opencode-sounds/src/index.ts ~/.config/opencode/plugins/sounds.ts
mkdir -p ~/.local/share/opencode/sounds
cp opencode-sounds/sounds/*.wav ~/.local/share/opencode/sounds/
```

重启 opencode。插件会自动找到自带的 `.wav` 文件,你不用操心路径。

### 环境要求

- Linux 且带有 `paplay`(PipeWire/PulseAudio)作为默认播放器。如果系统没有音频输出,插件会安静地什么都不做。
- 声音文件只需存在一处即可;插件会依次查找:自身旁边 → `~/.config/opencode/sounds` → `~/.local/share/opencode/sounds`。

## 工作原理

插件监听 opencode 的事件总线:

- `session.idle` → 回合结束时播放 **complete**(完成)
- `session.error` → 播放 **error**(出错)
- `question` 工具 → 助理在等你回答时播放 **ask**(询问)

还内置了一些贴心的人性化设计:

- **忽略子代理会话。** 任务中途子代理跑完时,不会误播一声"完成!",让你空欢喜。
- **声音不重叠。** 正在播放时,新的声音会排队等待。
- **冷却时间。** 同一会话内约 900ms 内不会重复播放同一种声音,事件再多也不会吵到你。
- **无爆音。** 每个音符都有柔和的起音和收尾,响度控制在约 -10 dBFS。

## 自定义

通过环境变量调整行为:

| 变量                       | 作用                                        |
| -------------------------- | ------------------------------------------- |
| `OPENCODE_SOUNDS_DISABLED` | 设为 `1` 可完全关闭插件                     |
| `OPENCODE_SOUNDS_PLAYER`   | 指定播放器(默认: `paplay`)                  |
| `OPENCODE_SOUNDS_VOLUME`   | 作为 `--volume` 传给播放器(如 `20000`)      |

## 声音设计

没有使用任何 Apple 受版权保护的声音。这三个声音全部从零合成——纯正弦波加上一点点泛音,外面裹上平滑的包络——只是受到苹果那种干净、亲切感觉的启发,完全没有借用任何素材。随时可以重新生成:

```bash
python3 scripts/generate-sounds.py
```

## 开发

```bash
npm install        # 安装 esbuild(仅开发需要)
npm run build      # 打包 src/index.ts -> dist/index.js
```

插件零运行时依赖。

## 许可证

[MIT](./LICENSE)
