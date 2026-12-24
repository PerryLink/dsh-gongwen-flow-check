# dsh-gongwen-flow-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,703** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-gongwen-flow-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-gongwen-flow-check` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a secretários administrativos e responsáveis pelo controle documental. Ele lê um registro JSON ou YAML de recebimento e tramitação de documentos oficiais (cabeçalho do documento + uma linha por etapa) e executa 6 regras orientadas a dados (`GF-001` a `GF-006`) baseadas no *Regulamento de Processamento de Documentos Oficiais dos Órgãos do Partido e do Governo* (Zhongbanfa [2012] nº 14) para verificar responsáveis designados, ordem `receivedAt <= doneAt`, prazos registrados, vocabulários de status, números de documento únicos e declarações de cabeçalho.

![dsh-gongwen-flow-check tool card screenshot](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-gongwen-flow-check
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/GF-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resultado esperado: 1 `warn` (`GF-001` responsável ausente na linha 1) e 1 `skipped` (`GF-004` lista de status não configurada).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `gongwen_flow_check` no seu registro:

```text
Run gongwen_flow_check on samples/quickstart/input/GF-001-unsafe.json.
```

## Principais recursos

- **6 regras de registro de tramitação (`GF-001`–`GF-006`)**: Verifica presença de responsável, datas analisáveis e ordenadas `receivedAt <= doneAt`, conclusão contra `dueAt` registrado, valores `status` definidos pela organização (`GF-004`), `docNo` único e cabeçalhos `title` / `receivedAt`.
- **Rastreabilidade de citações literais e limites de severidade**: Todos os 10 trechos em `rules/gongwen-flow-check.yaml` são citações literais validadas por `check:citations` (base 0), mantendo os achados limitados a `warn` / `info`.
- **Sem prazos fabricados**: `GF-003` compara apenas com `dueAt` registrado no próprio livro; ausências são reportadas em `skipped[]`.
- **Análise estrita de datas**: Aceita `YYYY-MM-DD` e `YYYY-MM-DD HH:mm` e sinaliza explicitamente datas não analisáveis junto com `warnings`.

## Como funciona

![dsh-gongwen-flow-check workflow diagram](docs/assets/dsh-gongwen-flow-v5-light.svg)

1. Carrega o registro JSON ou YAML de `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza 7 campos de cabeçalho e 8 campos de etapa preservando rótulos originais.
3. Avalia `GF-001`–`GF-006`, separando achados em `issues[]` e verificações ignoradas em `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (somente leitura) | Lê um registro local JSON/YAML de tramitação documental oficial e retorna achados por linha e contagens |

Para parâmetros completos, todas as 6 regras e opções por regra, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opções por regra (`field`, `dueAt`, `values`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas entradas fornecidas; nunca modifica originais, grava em disco, acessa a rede ou invoca modelos externos.
- **Não determina responsabilidade por atraso**: Como o regulamento não define prazo universal em dias, `GF-003` compara apenas com `dueAt` registrado.
- **Não verifica diagramação documental**: Inspeciona apenas registros de tramitação e não verifica tipografia GB/T 9704.
- **Semântica de data local**: Compara strings sem conversão de fuso horário; formatos não ISO como `2026年3月2日` são sinalizados como não analisáveis.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Norma de referência**: *Regulamento de Processamento de Documentos Oficiais dos Órgãos do Partido e do Governo* (Zhongbanfa [2012] nº 14)

## Extensões e uso avançado

- **Configurar vocabulário de status**: Copie `rules/gongwen-flow-check.yaml`, preencha `values` em `GF-004` (ex.: `[待办, 承办中, 已办结, 已归档]`) e aponte `rulesFile`.
- **Execuções focadas**: Use `onlyRules` no perfil (ex.: `[GF-001, GF-002, GF-003]`).
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## Perguntas frequentes

**1. Se `dueAt` estiver em branco, o plugin assumirá um prazo padrão?**  
Não. `GF-003` nunca inventa prazos e se registra em `skipped[]` quando `dueAt` está ausente.

**2. Por que datas chinesas como `2026年3月2日` são marcadas como não analisáveis?**  
O analisador aceita `YYYY-MM-DD` e `YYYY-MM-DD HH:mm` para destacar formatos inconsistentes.

**3. Os registros de tramitação são enviados externamente?**  
Não. Tudo é executado localmente em memória sem acesso à rede.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-gongwen-word-check`, `dsh-archive-check` e `dsh-rulefile-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
