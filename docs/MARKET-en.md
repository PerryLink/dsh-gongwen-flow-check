# dsh-gongwen-flow-check (Marketplace Details)

## Summary

Offline, read-only DeepSeek Harness checker plugin for administrative secretaries and document-control officers. Evaluates JSON/YAML official-document intake and routing ledgers against 6 rules (`GF-001`–`GF-006`) grounded in Zhongbanfa [2012] No. 14—checking assigned handlers, receipt-vs-completion date order, ledger-stated `dueAt` deadlines, institutional status vocabularies, unique document numbers, and header declarations.

## Try This First

> Run `gongwen_flow_check` on `samples/quickstart/input/GF-001-unsafe.json`.

## Core Tool & Capabilities

| Tool | Risk Level | Description |
|---|---|---|
| `gongwen_flow_check` | R0 (Offline read-only) | Reads a local JSON/YAML routing ledger (`file` or `material`), runs `GF-001`–`GF-006`, and returns `markdown`, `reportJson`, and `summary` |

- **6 routing ledger rules (`GF-001`–`GF-006`)**: Handler presence, `receivedAt <= doneAt` ordering, ledger-recorded `dueAt` comparison, institutional `status` vocabulary (`GF-004`), unique `docNo`, and header fields.
- **Verbatim citation traceability**: All 10 excerpts trace verbatim to Zhongbanfa [2012] No. 14 (baseline 0), with severities capped at `warn` / `info`.
- **No fabricated deadlines**: Missing `dueAt` or unconfigured `GF-004` values report explicitly in `skipped[]`.

## Privacy & Security Boundaries

- **Dual-axis privacy notice**: Axis 1 Execution Isolation: `Plugin Local-Only` × Axis 2 E2E Data Boundary: `Egress: Unknown (Host-Managed)`.
- **Read-only & scope limits**: `network: false`, `writes: []`, `external: []`; never determines overdue liability or checks GB/T 9704 typography; parses `YYYY-MM-DD` and `YYYY-MM-DD HH:mm` dates only.

## Compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- Node.js `^24.22.3 || >=26.13.1`
- License: Apache-2.0
