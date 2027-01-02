# dsh-gongwen-flow-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Axis 1 Execution Isolation: Plugin Local-Only · Axis 2 E2E Data Boundary: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,703** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-gongwen-flow-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-gongwen-flow-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for administrative secretaries and document-control officers. It reads a JSON or YAML official-document intake and routing ledger (document header plus one row per handling step) and runs 6 data-driven rules (`GF-001` through `GF-006`) grounded in the *Regulations on Official Document Processing of Party and Government Organs* (Zhongbanfa [2012] No. 14) to check assigned handlers, receipt-vs-completion date order, ledger-stated deadlines, configured status vocabularies, unique document numbers, and header declarations.

![dsh-gongwen-flow-check tool card screenshot](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/GF-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-gongwen-flow-check
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/GF-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected result: 1 `warn` (`GF-001` missing handler on row 1) and 1 `skipped` (`GF-004` unconfigured status allowlist).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `gongwen_flow_check` on your routing ledger:

```text
Run gongwen_flow_check on samples/quickstart/input/GF-001-unsafe.json.
```

## Core Capabilities

- **6 Routing Ledger Rules (`GF-001`–`GF-006`)**: Checks handler presence, parseable and ordered `receivedAt <= doneAt` dates, completion against ledger-stated `dueAt`, organization-defined `status` values (`GF-004`), unique `docNo`, and top-level `title` / `receivedAt` headers.
- **Verbatim Citation Traceability & Severity Caps**: All 10 excerpts in `rules/gongwen-flow-check.yaml` are verbatim citations verified by `check:citations` (baseline 0), while ledger-level checks stay capped at `warn` / `info`.
- **No Fabricated Deadlines**: `GF-003` compares only against `dueAt` recorded in the ledger itself; missing `dueAt` or unconfigured `GF-004` `values` are reported in `skipped[]`.
- **Strict Date Parsing**: Parses `YYYY-MM-DD` and `YYYY-MM-DD HH:mm` and explicitly flags unparseable date strings alongside parser `warnings`.

## How It Works

![dsh-gongwen-flow-check workflow diagram](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. Loads the JSON or YAML routing ledger from `file` or inline `material` without modifying source files.
2. Normalizes 7 header fields and 8 step-row fields while preserving original column labels.
3. Evaluates `GF-001`–`GF-006`, routing findings to `issues[]` and unconfigured or unrunnable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (read-only) | Reads a local JSON/YAML official-document routing ledger and returns row-level findings and summary counts |

For full tool parameters, all 6 rule definitions, and rule-level options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`field`, `dueAt`, `values`) and override examples.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided ledger inputs; never modifies originals, writes to disk, accesses the network, or invokes external models.
- **Does Not Determine Overdue Liability**: Because the regulation sets no universal day count, `GF-003` compares only against ledger-recorded `dueAt` and never determines supervisory action or accountability.
- **No Document Layout Checking**: Inspects routing ledgers only and does not check GB/T 9704 typography or formatting.
- **Wall-Clock Date Semantics**: Compares raw date strings without timezone conversion; non-ISO strings such as `2026年3月2日` are flagged as unparseable.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Standard**: *Regulations on Official Document Processing of Party and Government Organs* (Zhongbanfa [2012] No. 14)

## Extensions & Advanced Usage

- **Configure Status Vocabulary**: Copy `rules/gongwen-flow-check.yaml`, populate `values` under `GF-004` (e.g., `[待办, 承办中, 已办结, 已归档]`), and set `rulesFile`.
- **Focused Runs**: Use `onlyRules` in your profile patch to run specific checks (e.g., `[GF-001, GF-002, GF-003]`).
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-gongwen-flow-check` or remove the entry from your profile patch.

## FAQ

**1. If `dueAt` is blank, will the plugin assume a default deadline?**  
No. `GF-003` never invents day counts and reports itself in `skipped[]` whenever `dueAt` is absent.

**2. Why are Chinese date strings like `2026年3月2日` flagged as unparseable?**  
The parser accepts `YYYY-MM-DD` and `YYYY-MM-DD HH:mm` so inconsistent date formats are surfaced cleanly for normalization.

**3. Are document routing ledgers uploaded externally?**  
No. All parsing and rule evaluation run locally in memory with zero network access.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-gongwen-word-check`, `dsh-archive-check`, and `dsh-rulefile-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->
