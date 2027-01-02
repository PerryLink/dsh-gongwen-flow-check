# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only（外掛零外聯） · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 簡介

`dsh-gongwen-flow-check` 是一款面向辦公室文秘與機要員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的收文登記與辦理環節台帳，依據《黨政機關公文處理工作條例》（中辦發〔2012〕14號）與隨包規則庫 `rules/gongwen-flow-check.yaml`（`GF-001`–`GF-006`）逐列核對承辦人填寫、收文與辦結日期先後、台帳自載辦理期限一致性、機構辦理狀態口徑、公文文號唯一性及表頭聲明，輸出精確到列與欄的覆核差異清單。

![dsh-gongwen-flow-check 工具卡片截圖](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. 執行離線快速驗證

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出為 1 條 `warn`（`GF-001` 第 1 列承辦人為空）、1 條 `skipped`（`GF-004` 未設定狀態清單）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **6 條收文辦理台帳規則（`GF-001`–`GF-006`）**：涵蓋承辦人必填、收文與辦結日期先後成立、辦結日期與台帳自載 `dueAt` 比對、機構辦理狀態取值清單（`GF-004`）、公文文號唯一性以及表頭標題與收文日期聲明。
- **逐字引文全溯源與審慎分級**：規則庫 10 段引文全部逐字取自中辦發〔2012〕14號（基線為 0），規則嚴重度封頂在 `warn` / `info`。
- **不自行推算辦理天數**：`GF-003` 僅在台帳明確記錄 `dueAt` 時比對，未填期限或未配 `GF-004` 狀態清單時均寫入 `skipped`。
- **支援日期格式顯式提示**：識別 `YYYY-MM-DD` 與 `YYYY-MM-DD HH:mm`，無法解析的中文日期寫法會顯式報出並附解析 `warnings`。

## 工作原理

![dsh-gongwen-flow-check 核驗流程圖](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內嵌文字唯讀載入 JSON/YAML 收文登記與辦理環節台帳。
2. 將表頭 7 欄與辦理環節 8 欄正規化至規範欄位，保留原始欄名。
3. 依序執行 `GF-001`–`GF-006`，將命中差異輸出至 `issues[]`，將未設定或缺少 `dueAt` 的檢查輸出至 `skipped[]`。
4. 傳回 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `gongwen_flow_check` | `R0`（純唯讀） | 讀取本機 JSON/YAML 收文辦理台帳並輸出逐列差異報告與彙總計數 |

完整參數與 6 條規則詳情請見 [docs/configuration.md](docs/configuration.md)。

## 設定

常用外掛設定項概覽如下：

| 設定項 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數及設定範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫方傳入的台帳檔案或內嵌文字，不修改原件、不寫入磁碟、不聯網、不呼叫模型。
- **不判定逾期、督辦與責任歸屬**：`GF-003` 僅核對辦結日期與台帳自載 `dueAt` 的一致性，不構成逾期未辦或問責結論。
- **不核對公文版式**：本外掛僅核對收文登記與流轉台帳，不檢查 GB/T 9704 公文排版格式。
- **牆上時鐘口徑**：所有日期按原始字串直接比較，不做跨時區換算。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：《黨政機關公文處理工作條例》（中辦發〔2012〕14號，2012 年 7 月 1 日起施行）

## 擴充與進階

- **設定本機關辦理狀態詞表**：複製 `rules/gongwen-flow-check.yaml`，為 `GF-004` 設定 `values` 並透過 `rulesFile` 引用。
- **按需聚焦規則**：在 profile patch 中透過 `onlyRules` 僅執行核心規則。
- **移除外掛**：執行 `dsh plugin --profile <name> remove dsh-gongwen-flow-check`。

## FAQ

**1. 台帳沒寫辦理期限 `dueAt` 時，外掛會按預設天數判定逾期嗎？**
不會。未記錄 `dueAt` 時 `GF-003` 會主動寫入 `skipped` 說明原因。

**2. 為什麼「2026年3月2日」這樣的日期會被報為無法解析？**
讀取器僅接受 `YYYY-MM-DD` 與 `YYYY-MM-DD HH:mm` 標準格式，中文年月日寫法會顯式報出以提醒先做匯出正規化。

**3. 收文台帳會被上傳到外部伺服器嗎？**
不會。所有解析與規則求值均在本機記憶體運作，無網路請求與遙測。

## 生態與互通

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-gongwen-word-check`、`dsh-archive-check`、`dsh-rulefile-check` 協同運作。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。

本專案採用 [Apache-2.0](LICENSE) 授權條款開源。
