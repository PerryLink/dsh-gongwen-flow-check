import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'gongwen-flow-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-gongwen-flow-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: missing comparison dates', () => {
  it('records GF-002 and GF-003 as skipped when dates have no values', async () => {
    const material = {
      rows: [{ 办理环节: '收文', 收文日期: '2026-01-01', 办结日期: '', 办理期限: '' }],
    }
    const report = await run(material, { onlyRules: ['GF-002', 'GF-003'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'GF-002' || issue.ruleId === 'GF-003')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'GF-002')).toBe(true)
    expect(report.skipped.some((entry) => entry.rule === 'GF-003')).toBe(true)
  })
})
