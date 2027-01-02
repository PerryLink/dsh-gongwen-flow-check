# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 軸1 実行隔離：Plugin Local-Only · 軸2 E2E データ境界：`Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 概要

`dsh-gongwen-flow-check` は、文書管理担当者・事務担当者向けの完全オフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON/YAML 形式の公文書収受・処理台帳を読み込み、中弁発〔2012〕14号および同梱ルールパック `rules/gongwen-flow-check.yaml`（`GF-001`–`GF-006`）に基づき、担当者記載・収受日と完了日の前後関係・台帳記載期限 `dueAt`・組織ステータス語彙・文書番号一意性・ヘッダー宣言を行・列単位で検証します。

![dsh-gongwen-flow-check ツールカード](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインをインストール

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. オフライン検証を実行

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待出力：`warn` 1 件（`GF-001` 1 行目の担当者空欄）および `skipped` 1 件（`GF-004` ステータス一覧未設定）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **6 つの処理台帳ルール（`GF-001`–`GF-006`）**：担当者必須、`receivedAt <= doneAt` の順序、台帳記載の `dueAt` 照合、組織定義 `status` 語彙（`GF-004`）、文書番号一意性、ヘッダー必須項目を検査します。
- **逐語引用の完全トレーサビリティ**：10 件の引用はすべて中弁発〔2012〕14号から逐語抽出（ベースライン 0）され、重要度は `warn` / `info` 上限に抑えられています。
- **独自期限を仮定しない設計**：`dueAt` 未記載や `GF-004` 未設定は `skipped[]` へ明示記録します。
- **厳格な日付解析**：`YYYY-MM-DD` と `YYYY-MM-DD HH:mm` を解析し、非標準日付は `warnings` 付きで明示報告します。

## 動作の仕組み

![dsh-gongwen-flow-check ワークフロー](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` から JSON/YAML 台帳を読み取り専用で読み込みます。
2. ヘッダー 7 列と処理ステップ 8 列を正規化しつつ元の列名を保持します。
3. `GF-001`–`GF-006` を評価し、差異を `issues[]`、未設定・実行不可ルールを `skipped[]` へ出力します。
4. `markdown`、`reportJson`、`summary` を返却します。

## コマンド・ツール・UI

読み取り専用ツール（`R0`）を 1 件登録します：

| ツール | 権限レベル | 主な用途 |
| --- | --- | --- |
| `gongwen_flow_check` | `R0`（読み取り専用） | ローカル JSON/YAML 公文書処理台帳を検証し行単位レポートと集計を返却 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主な設定項目は以下の通りです：

| 項目 | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | ルールパック YAML の相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の限定リスト（空なら全件） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付与する組織注記 |
| `timeoutMs` | `number` | `120000` | タイムアウト予算（ミリ秒） |

ルール別パラメータは [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：元ファイルの変更・ディスク書き込み・ネットワーク通信・外部モデル呼び出しは一切行いません。
- **遅延責任や督促の判定なし**：`GF-003` は台帳記載の `dueAt` との整合性のみを確認します。
- **文書レイアウト非対象**：GB/T 9704 の組版・体裁チェックは行いません。
- **壁時計ベースの日付比較**：タイムゾーン変換を行わず入力文字列のまま比較します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM）
- **参照基準**：党政機関公文処理工作条例（中弁発〔2012〕14号）

## 拡張と高度な使い方

- **組織ステータス語彙の設定**：`rules/gongwen-flow-check.yaml` を複製して `GF-004` の `values` を設定し `rulesFile` で指定できます。
- **特定ルールの集中実行**：`onlyRules` で対象ルールを絞れます。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-gongwen-flow-check`。

## FAQ

**1. `dueAt` が空欄の場合、既定日数で遅延判定されますか？**
いいえ。`GF-003` は日数を仮定せず `skipped[]` に記録します。

**2. `2026年3月2日` のような日付が解析不能と報告されるのはなぜですか？**
`YYYY-MM-DD` と `YYYY-MM-DD HH:mm` のみを受け付け、書式の不統一を正規化できるよう明示通知するためです。

**3. 台帳データが外部サーバーへ送信されますか？**
いいえ。メモリ上で完全ローカル実行されます。

## エコシステムと相互運用

`dsh-gongwen-word-check`、`dsh-archive-check`、`dsh-rulefile-check` と連携可能です。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。

[Apache-2.0](LICENSE) ライセンスで公開されています。
