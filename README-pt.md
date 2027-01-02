# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Eixo 1: Plugin Local-Only · Eixo 2: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## Visão geral

`dsh-gongwen-flow-check` é um plugin local offline e somente leitura do DeepSeek Harness (DSH) para secretários administrativos e responsáveis por protocolo documental. Lê um registro JSON ou YAML de recebimento e tramitação de documentos oficiais e executa 6 regras (`GF-001`–`GF-006`) fundamentadas na Zhongbanfa [2012] nº 14 para conferir responsáveis, ordem entre datas de recebimento e conclusão, prazos `dueAt` registrados, vocabulário institucional de status, unicidade de números de documento e cabeçalhos.

![Cartão da ferramenta dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instale o plugin

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. Execute a verificação offline

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resultado esperado: 1 `warn` (`GF-001` responsável ausente na linha 1) e 1 `skipped` (`GF-004` lista de status não configurada).

![Captura de início rápido](docs/assets/quickstart.png)

## Capacidades principais

- **6 regras de tramitação (`GF-001`–`GF-006`)**: Responsável obrigatório, ordem `receivedAt <= doneAt`, comparação com `dueAt` do próprio registro, vocabulário institucional `status` (`GF-004`), unicidade de `docNo` e cabeçalhos `title` / `receivedAt`.
- **Rastreabilidade literal e teto de severidade**: Todos os 10 trechos são citações literais verificadas (linha de base 0), com severidade limitada a `warn` / `info`.
- **Sem prazos inventados**: `dueAt` ausente ou `GF-004` não configurado entram explicitamente em `skipped[]`.
- **Análise estrita de datas**: Aceita `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`, sinalizando datas não analisáveis com `warnings`.

## Como funciona

![Diagrama de fluxo dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. Carrega o registro JSON/YAML somente leitura via `file` ou `material`.
2. Normaliza 7 campos de cabeçalho e 8 de etapa preservando os rótulos originais.
3. Avalia `GF-001`–`GF-006`, direcionando achados para `issues[]` e regras omitidas para `skipped[]`.
4. Retorna `markdown`, `reportJson` e `summary`.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura (`R0`):

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (somente leitura) | Lê um registro JSON/YAML local de tramitação e retorna achados por linha e resumo |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros completos e as 6 regras.

## Configuração

Principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Caminho do pacote YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desativadas (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras permitidas; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota institucional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento de timeout em milissegundos |

Consulte opções por regra em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Nunca altera originais, não grava em disco nem faz chamadas de rede ou modelos externos.
- **Não determina responsabilidade por atraso**: `GF-003` compara apenas contra o `dueAt` registrado.
- **Sem checagem de layout**: Não verifica diagramação GB/T 9704.
- **Semântica de relógio local**: Compara strings de data sem conversão de fuso horário.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Norma de referência**: Zhongbanfa [2012] nº 14

## Extensões e uso avançado

- **Vocabulário de status**: Copie `rules/gongwen-flow-check.yaml`, defina `values` em `GF-004` e informe em `rulesFile`.
- **Execuções focadas**: Use `onlyRules` no perfil para rodar um subconjunto.
- **Desinstalação**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## FAQ

**1. Se `dueAt` estiver vazio, o plugin assume um prazo padrão?**
Não. `GF-003` nunca inventa dias e entra em `skipped[]`.

**2. Por que datas como `2026年3月2日` são marcadas como não analisáveis?**
O analisador aceita `YYYY-MM-DD` e `YYYY-MM-DD HH:mm` para incentivar a normalização prévia.

**3. Os registros são enviados para servidores externos?**
Não. Tudo roda localmente em memória sem acesso à rede.

## Ecossistema e interoperabilidade

Combina com `dsh-gongwen-word-check`, `dsh-archive-check` e `dsh-rulefile-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).
