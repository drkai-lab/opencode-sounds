# opencode-sounds

[opencode](https://opencode.ai) に、Appleの上品な雰囲気を意識した控えめな効果音を追加するプラグインです。

タスク実行中に別のことをしていて、ふと戻ってきて「あれ、まだ考えてる?終わった?何か聞かれてる?」とターミナルを眺めた経験、ありませんか?

このプラグインはその「?」に静かに答えます。3種類の小さく丁寧に作られた音が、画面を見なくても「終わったよ」「ちょっと問題があったよ」「あなたの判断待ちだよ」を教えてくれます。

- **English** → [README.md](./README.md)
- **中文版** → [README.zh-CN.md](./README.zh-CN.md)

## 3つの音

| どんなとき                | 音                                   | 雰囲気                           |
| ------------------------- | ------------------------------------ | -------------------------------- |
| タスク完了                | 明るい上昇音のチャイム                | 静かな「できたよ」               |
| 何かエラー                | 柔らかい低音の2音                    | 優しい「ちょっと注意」           |
| あなたへの質問            | 親しみやすい上昇音                   | 丁寧な「そちらの番ですよ」       |

どの音も1秒未満で、あえて小さめ。びっくりさせずに知らせるためにデザインされています。

## インストール

### 方法1 — npm プラグイン

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["opencode-sounds"]
}
```

保存して opencode を再起動すれば完了です。

### 方法2 — ソースから(npm不要)

```bash
git clone https://github.com/drkai-lab/opencode-sounds.git
cp opencode-sounds/src/index.ts ~/.config/opencode/plugins/sounds.ts
mkdir -p ~/.local/share/opencode/sounds
cp opencode-sounds/sounds/*.wav ~/.local/share/opencode/sounds/
```

再起動すればOK。プラグインは同梱の `.wav` を自動で探し当てるので、パスのことを考えなくて大丈夫です。

### 必要環境

- Linux + `paplay`(PipeWire/PulseAudio)が標準プレイヤーです。オーディオが使えない環境では、静かに何もしません。
- 音声ファイルはどこか一箇所にあればOK。プラグイン自身の隣 → `~/.config/opencode/sounds` → `~/.local/share/opencode/sounds` の順に探します。

## 仕組み

プラグインは opencode のイベントバスを監視しています。

- `session.idle` → ターン終了で **complete**
- `session.error` → **error**
- `question` ツール → あなたの回答待ちで **ask**

人間工学に配慮した仕掛けも入っています。

- **サブエージェントは無視。** タスクの途中でサブエージェントが走っても、早とちりの「終わったよ」は鳴りません。
- **音の重なりなし。** 鳴っている最中に次の音が来ても、順番待ちします。
- **クールダウン。** 同じセッションで同じ音は約900ms以内に連続再生されません。イベントが集中しても、ブーブー騒ぎません。
- **クリックノイズなし。** すべての音にソフトなアタックとリリースを設定し、約 -10 dBFS に抑えています。

## 調整

環境変数で動作を変えられます。

| 変数                       | 役割                                              |
| -------------------------- | ------------------------------------------------- |
| `OPENCODE_SOUNDS_DISABLED` | `1` で完全にオフ                                   |
| `OPENCODE_SOUNDS_PLAYER`   | プレイヤーを変更(既定: `paplay`)                   |
| `OPENCODE_SOUNDS_VOLUME`   | `--volume` として渡す値(例: `20000`)               |

## サウンドデザイン

Appleの著作権のある音は一切使っていません。3つの音はすべてゼロから合成したもので、純粋なサイン波にほんの少し倍音を混ぜ、なめらかなエンベロープで包んでいます。「あの清潔で親しみやすいAppleの感じ」にインスパイアされただけで、何も拝借していません。いつでも再生成できます。

```bash
python3 scripts/generate-sounds.py
```

## 開発

```bash
npm install        # esbuild を導入(開発用のみ)
npm run build      # src/index.ts -> dist/index.js をバンドル
```

ランタイム依存はゼロです。

## ライセンス

[MIT](./LICENSE)
