# dsh-gongwen-flow-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,703**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-gongwen-flow-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-gongwen-flow-check` 是一款面向办公室文秘与机要员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的收文登记与办理环节台账（公文表头 + 每个办理环节一行），依据《党政机关公文处理工作条例》（中办发〔2012〕14号）与随包规则库 `rules/gongwen-flow-check.yaml`（`GF-001`–`GF-006`）逐行核对承办人填写、收文与办结日期先后、台账自载办理期限一致性、机构办理状态口径、公文文号唯一性及表头声明，输出精确到行与栏的复核差异清单。

![dsh-gongwen-flow-check 工具卡片截图](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/GF-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-gongwen-flow-check
```

### 2. 运行离线快速验证

构建仓库后可直接运行内置样例 `samples/quickstart/input/GF-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出为 1 条 `warn`（`GF-001` 第 1 行承办人为空）、1 条 `skipped`（`GF-004` 未配置状态清单）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `gongwen_flow_check` 工具：

```text
请用 gongwen_flow_check 核对 samples/quickstart/input/GF-001-unsafe.json 这份收文登记台账。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **6 条收文办理台账规则（`GF-001`–`GF-006`）**：覆盖承办人必填、收文与办结日期先后成立（同一天视为不晚于）、办结日期与台账自载 `dueAt` 比对、机构办理状态取值清单（`GF-004`）、公文文号唯一性以及表头标题与收文日期声明。
- **逐字引文全溯源与审慎分级**：规则库 10 段引文全部逐字取自《党政机关公文处理工作条例》（基线为 0），同时严格将台账齐备性核对封顶在 `warn` / `info`，避免将表格缺口渲染为违反条例。
- **不自行推算办理天数**：`GF-003` 仅在台账明确记录 `dueAt` 时比对，未填期限或未配 `GF-004` 状态清单时均写入 `skipped`。
- **支持日期格式显式提示**：识别 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`，无法解析的中文日期写法会显式报出并附解析 `warnings`。

## 工作原理

![dsh-gongwen-flow-check 核验流程图](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 收文登记与办理环节台账。
2. 将表头 7 栏与办理环节 8 栏归一化至规范字段，保留台账原始列名。
3. 依次运行 `GF-001`–`GF-006`，将命中差异输出至 `issues[]`，将未配置或缺少 `dueAt` 的检查输出至 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `gongwen_flow_check` | `R0`（纯只读） | 读取本地 JSON/YAML 收文办理台账并输出逐行差异报告与汇总计数 |

完整的工具参数、6 条规则定义及规则级参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `GF-001` 承办人字段、`GF-003` 期限字段、`GF-004` 状态清单）及配置示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方传入的台账文件或内联文本，不修改原件、不写盘、不联网、不调用模型。
- **不判定超期、督办与责任归属**：条例本身不规定具体办理天数，`GF-003` 仅核对办结日期与台账自载 `dueAt` 的一致性，不构成超期未办或问责结论。
- **不核对公文版式**：本插件仅核对收文登记与流转台账，不检查 GB/T 9704 公文排版格式。
- **墙上时钟口径**：所有日期按原始字符串直接比较，不做跨时区换算；形如「2026年3月2日」的日期会被报为无法解析以便先做导出归一化。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：《党政机关公文处理工作条例》（中办发〔2012〕14号，2012 年 7 月 1 日起施行）

## 扩展与进阶

- **配置本机关办理状态词表**：复制 `rules/gongwen-flow-check.yaml`，为 `GF-004` 设置 `values`（如 `[待办, 承办中, 已办结, 已归档]`）并通过 `rulesFile` 引用。
- **按需聚焦规则**：在 profile patch 中通过 `onlyRules` 仅运行核心规则（如 `[GF-001, GF-002, GF-003]`）。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-gongwen-flow-check` 或从 profile patch 移除对应条目。

## FAQ

**1. 台账没写办理期限 `dueAt` 时，插件会按默认天数判定超期吗？**  
不会。条例不规定统一天数，未记录 `dueAt` 时 `GF-003` 会主动写入 `skipped` 说明原因，从不自行假定天数。

**2. 为什么「2026年3月2日」这样的日期会被报为无法解析？**  
读取器接受 `2026-03-02` 与 `2026-03-02 09:30` 标准格式，中文年月日写法会显式报出以提醒先做导出归一化。

**3. 收文台账会被上传到外部服务器吗？**  
不会。所有解析与规则求值均在本地内存运行，无网络请求与遥测。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-gongwen-word-check`（公文用语核对）、`dsh-archive-check`（档案移交核对）、`dsh-rulefile-check`（规范性文件审查）协同运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
