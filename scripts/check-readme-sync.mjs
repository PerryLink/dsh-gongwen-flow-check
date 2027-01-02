#!/usr/bin/env node
// Eleven-language README sync gate: verifies all 11 standard hyphenated README
// files exist, carry the canonical 11-language switcher, share the same number
// of `## ` sections as README.md, state the published install command, and
// contain every configuration-table key declared in README.md's configuration
// section. Read-only; zero third-party dependencies.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const INSTALL_COMMAND = 'dsh plugin --profile <name> add dsh-gongwen-flow-check'
const CONFIG_HEADING_RE = /^##\s+(?:配置|設定|Configuration|구성|कॉन्फ़िगरेशन|Configuración|Configuração|Konfiguration|Конфигурация)\s*$/u
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u
const HEADER_CELLS = new Set([
  'key', 'flag', 'option', 'name', 'setting', 'field',
  '键', '配置键', '配置项', '参数', '选项', '字段', '設定項',
  'clave', 'opción', 'chave', 'opção', 'कुंजी', 'विकल्प', '옵션', '項目', 'Schlüssel', 'Option', 'Параметр',
])

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const extractTableConfigKeys = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex((line) => CONFIG_HEADING_RE.test(line.trim()))
  if (start === -1) return []
  const end = lines.findIndex((line, idx) => idx > start && /^##\s+/u.test(line))
  const section = lines.slice(start + 1, end === -1 ? undefined : end)
  const keys = []
  for (let i = 0; i < section.length; i += 1) {
    const line = section[i].trim()
    if (!line.startsWith('|')) continue
    if (SEPARATOR_ROW_RE.test(line)) continue
    const nextLine = (section[i + 1] ?? '').trim()
    if (SEPARATOR_ROW_RE.test(nextLine)) {
      i += 1
      continue
    }
    const cells = line.split('|').map((c) => c.trim())
    const rawKey = cells[1]
    if (!rawKey || /^[\s:-]+$/u.test(rawKey)) continue
    const normalized = rawKey.replace(/[*_`]/gu, '').trim().toLowerCase()
    if (HEADER_CELLS.has(normalized)) continue
    const tokens = [...rawKey.matchAll(/`([^`]+)`/gu)].map((m) => m[1].trim()).filter(Boolean)
    if (tokens.length > 0) keys.push(...tokens)
  }
  return [...new Set(keys)]
}

const failures = []
const contents = new Map()

for (const file of FILES) {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    continue
  }
  const text = readFileSync(filePath, 'utf8')
  if (text.trim() === '') {
    failures.push(`${file} is empty`)
    continue
  }
  contents.set(file, text)
}

const sourceText = contents.get('README.md')
if (!sourceText) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

const expectedSections = sectionCount(sourceText)
const expectedKeys = extractTableConfigKeys(sourceText)

for (const file of FILES) {
  const text = contents.get(file)
  if (!text) continue

  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }

  const count = sectionCount(text)
  if (count !== expectedSections) {
    failures.push(`${file}: ${count} '## ' sections, expected ${expectedSections}`)
  }

  if (!text.includes(INSTALL_COMMAND)) {
    failures.push(`${file}: missing install command "${INSTALL_COMMAND}"`)
  }

  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) {
      failures.push(`${file}: missing config key \`${key}\``)
    }
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log(
  `readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, canonical 11-language switcher, 1 install command, and ${expectedKeys.length} config keys`,
)
