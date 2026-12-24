# dsh-gongwen-flow-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,703** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-gongwen-flow-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-gongwen-flow-check` es un complemento verificador de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a secretarios administrativos y responsables de control documental. Lee un registro JSON o YAML de recepción y trámite de documentos oficiales (encabezado del documento + una fila por paso) y ejecuta 6 reglas basadas en datos (`GF-001` a `GF-006`) fundamentadas en el *Reglamento de Tramitación de Documentos Oficiales de los Órganos del Partido y del Gobierno* (Zhongbanfa [2012] N.º 14) para comprobar responsables asignados, orden cronológico `receivedAt <= doneAt`, plazos declarados, vocabularios de estado, números de documento únicos y declaraciones de encabezado.

![dsh-gongwen-flow-check tool card screenshot](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-gongwen-flow-check
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/GF-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resultado esperado: 1 `warn` (`GF-001` responsable faltante en fila 1) y 1 `skipped` (`GF-004` lista de estados sin configurar).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `gongwen_flow_check` en su registro:

```text
Run gongwen_flow_check on samples/quickstart/input/GF-001-unsafe.json.
```

## Capacidades principales

- **6 reglas de registro de trámite (`GF-001`–`GF-006`)**: Verifica presencia de responsable, fechas analizables y ordenadas `receivedAt <= doneAt`, cumplimiento frente a `dueAt` registrado en el libro, valores `status` definidos por la organización (`GF-004`), `docNo` único y encabezados `title` / `receivedAt`.
- **Trazabilidad de citas textuales y límites de severidad**: Los 10 extractos en `rules/gongwen-flow-check.yaml` son citas textuales validadas por `check:citations` (base 0), manteniendo los hallazgos en `warn` / `info`.
- **Sin plazos inventados**: `GF-003` compara únicamente con `dueAt` registrado en el propio libro; cuando falta `dueAt` o `GF-004` `values`, se informa en `skipped[]`.
- **Análisis estricto de fechas**: Admite `YYYY-MM-DD` y `YYYY-MM-DD HH:mm` y señala explícitamente cadenas no analizables junto con `warnings`.

## Cómo funciona

![dsh-gongwen-flow-check workflow diagram](docs/assets/dsh-gongwen-flow-v5-light.svg)

1. Carga el registro JSON o YAML desde `file` o `material` en línea sin modificar los archivos de origen.
2. Normaliza 7 campos de encabezado y 8 campos de paso preservando etiquetas originales.
3. Evalúa `GF-001`–`GF-006`, separando hallazgos en `issues[]` y comprobaciones omitidas en `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson` y recuentos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (solo lectura) | Lee un registro local JSON/YAML de trámite documental oficial y devuelve hallazgos por fila y recuentos |

Para parámetros completos, las 6 reglas y opciones por regla, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opciones por regla (`field`, `dueAt`, `values`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee entradas proporcionadas; nunca modifica originales, escribe en disco, accede a la red ni invoca modelos externos.
- **No determina responsabilidad por retraso**: Como el reglamento no fija un plazo universal en días, `GF-003` solo compara contra `dueAt` registrado.
- **No verifica maquetación documental**: Inspecciona únicamente registros de trámite y no revisa tipografía ni formato GB/T 9704.
- **Semántica de fecha local**: Compara cadenas sin conversión de zona horaria; cadenas no ISO como `2026年3月2日` se marcan como no analizables.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Norma de referencia**: *Reglamento de Tramitación de Documentos Oficiales de los Órganos del Partido y del Gobierno* (Zhongbanfa [2012] N.º 14)

## Extensiones y uso avanzado

- **Configurar vocabulario de estados**: Copie `rules/gongwen-flow-check.yaml`, complete `values` en `GF-004` (ej.: `[待办, 承办中, 已办结, 已归档]`) y apunte `rulesFile`.
- **Ejecuciones acotadas**: Use `onlyRules` en el perfil (ej.: `[GF-001, GF-002, GF-003]`).
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## Preguntas frecuentes

**1. Si `dueAt` está vacío, ¿el complemento asumirá un plazo predeterminado?**  
No. `GF-003` nunca inventa días y se registra en `skipped[]` cuando falta `dueAt`.

**2. ¿Por qué cadenas de fecha en chino como `2026年3月2日` se marcan como no analizables?**  
El analizador acepta `YYYY-MM-DD` y `YYYY-MM-DD HH:mm` para detectar formatos inconsistentes y facilitar su normalización.

**3. ¿Se suben los registros de trámite a servicios externos?**  
No. Todo se analiza localmente en memoria sin acceso a la red.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-gongwen-word-check`, `dsh-archive-check` y `dsh-rulefile-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
