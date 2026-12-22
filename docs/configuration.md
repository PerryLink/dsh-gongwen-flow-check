# dsh-gongwen-flow-check 配置与规则参考

本文档列出 `dsh-gongwen-flow-check` 的插件配置项、工具输入参数、台账字段及 6 条内置规则（`GF-001`–`GF-006`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-gongwen-flow-check
      name: dsh-gongwen-flow-check
      config:
        disabledRules: [GF-004]
        onlyRules: [GF-001, GF-002, GF-003]
        skipNotes: 本机关实施细则是本条的取值口径
```

## 工具参数（`gongwen_flow_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 收文登记与办理环节台账路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 台账文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规则一览（`rules/gongwen-flow-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `GF-001` | 每个办理环节填写承办人 `handler` | `warn` | `derived-from-principle` | `field`（默认 `handler`） |
| `GF-002` | 收文日期 `receivedAt` 与办结日期 `doneAt` 可解析且先后成立（同一天视为不晚于） | `warn` | `derived-from-principle` | — |
| `GF-003` | 办结日期落在台账自身写明的办理期限 `dueAt` 之内（未填 `dueAt` 时写入 `skipped`） | `info` | `institutional-configuration` | `dueAt` |
| `GF-004` | 办理状态 `status` 取自本机构取值清单（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `values`（如 `[待办, 承办中, 已办结, 已归档]`） |
| `GF-005` | 公文文号 `docNo` 在台账内唯一（忽略空白） | `warn` | `derived-from-principle` | — |
| `GF-006` | 表头同时声明公文标题 `title` 与收文日期 `receivedAt` | `warn` | `derived-from-principle` | — |

## 参考依据

- 《党政机关公文处理工作条例》（中办发〔2012〕14号，第五条、第二十三条、第二十四条、第四十二条；规则库 10 段逐字引文全部可溯源）
