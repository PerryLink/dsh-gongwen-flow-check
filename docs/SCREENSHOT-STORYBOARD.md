# dsh-gongwen-flow-check 截图分镜与视觉素材清单

## 现有实机与视觉资产

| 资产路径 | 用途 | 备注 |
|---|---|---|
| `docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png` | 工具卡片截图 | 展示 `gongwen_flow_check` 6 条规则核对摘要与中办发〔2012〕14号引文 |
| `docs/assets/quickstart.png` | 快速上手运行截图 | 基于 `samples/quickstart/input/GF-001-unsafe.json`（1 条 `warn`、`GF-004` `skipped`） |
| `docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg` | 核验流程图 | 展示表头 7 栏 + 办理环节 8 栏归一化 -> `GF-001`–`GF-006` 核对 -> 报告输出 |

## 推荐分镜（如重新采集）

1. **分镜 1 — 自带样例首跑**：输入 `samples/quickstart/input/GF-001-unsafe.json`，展示 `GF-001` 承办人为空（`warn`）与 `GF-004` 未配状态清单（`skipped`）。
2. **分镜 2 — 收办日期与 `dueAt` 比对**：展示 `GF-002`（收办日期倒置）与 `GF-003`（办结晚于台账自载 `dueAt`）行号定位。
3. **分镜 3 — 自定义机关状态词表**：展示配置 `GF-004` `values` 后的状态口径核对输出。
