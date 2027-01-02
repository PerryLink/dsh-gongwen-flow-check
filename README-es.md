# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Eje 1: Plugin Local-Only · Eje 2: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## Descripción general

`dsh-gongwen-flow-check` es un complemento local sin conexión y de solo lectura de DeepSeek Harness (DSH) para secretarios administrativos y responsables de control documental. Lee un registro JSON o YAML de entrada y tramitación de documentos oficiales y ejecuta 6 reglas (`GF-001`–`GF-006`) basadas en Zhongbanfa [2012] N.º 14 para comprobar responsables asignados, orden entre fechas de recepción y cierre, plazos `dueAt` registrados, vocabulario institucional de estados, unicidad de números de documento y encabezados.

![Tarjeta de herramienta dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instala el complemento

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. Ejecuta la verificación sin conexión

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resultado esperado: 1 `warn` (`GF-001` sin responsable en la fila 1) y 1 `skipped` (`GF-004` sin lista de estados configurada).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **6 reglas de flujo documental (`GF-001`–`GF-006`)**: Responsable obligatorio, orden `receivedAt <= doneAt`, comparación contra `dueAt` del propio registro, vocabulario institucional `status` (`GF-004`), unicidad de `docNo` y encabezados `title` / `receivedAt`.
- **Trazabilidad literal y tope de severidad**: Los 10 extractos son citas literales verificadas (línea base 0) con severidad limitada a `warn` / `info`.
- **Sin plazos inventados**: Si falta `dueAt` o no se configura `GF-004`, se informa explícitamente en `skipped[]`.
- **Análisis estricto de fechas**: Acepta `YYYY-MM-DD` y `YYYY-MM-DD HH:mm` y marca cadenas no analizables con `warnings`.

## Cómo funciona

![Diagrama de flujo dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. Carga el registro JSON/YAML en modo solo lectura desde `file` o `material`.
2. Normaliza 7 campos de encabezado y 8 de paso conservando las etiquetas originales.
3. Evalúa `GF-001`–`GF-006`, enviando discrepancias a `issues[]` y reglas omitidas a `skipped[]`.
4. Devuelve `markdown`, `reportJson` y `summary`.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura (`R0`):

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (solo lectura) | Lee un registro JSON/YAML local de tramitación y devuelve hallazgos por fila y resumen |

Consulta [docs/configuration.md](docs/configuration.md) para ver los parámetros completos y las 6 reglas.

## Configuración

Opciones principales del complemento:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Ruta al paquete de reglas YAML relativa al complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas deshabilitadas (listadas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota institucional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera en milisegundos |

Consulta opciones por regla en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Nunca modifica originales, no escribe en disco ni realiza llamadas de red o a modelos externos.
- **No determina responsabilidad por retrasos**: `GF-003` solo compara contra el `dueAt` anotado en el registro.
- **Sin verificación de maquetación**: No comprueba el formato tipográfico GB/T 9704.
- **Semántica de reloj local**: Compara cadenas de fecha sin conversión de zona horaria.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Norma de referencia**: Zhongbanfa [2012] N.º 14

## Extensiones y uso avanzado

- **Vocabulario de estados**: Copia `rules/gongwen-flow-check.yaml`, define `values` en `GF-004` y apúntalo en `rulesFile`.
- **Ejecuciones enfocadas**: Usa `onlyRules` en tu perfil para ejecutar solo un subconjunto.
- **Desinstalación**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## FAQ

**1. Si `dueAt` está vacío, ¿asume un plazo predeterminado?**
No. `GF-003` nunca inventa días y se registra en `skipped[]`.

**2. ¿Por qué fechas como `2026年3月2日` se marcan como no analizables?**
El analizador acepta `YYYY-MM-DD` y `YYYY-MM-DD HH:mm` para facilitar la normalización previa.

**3. ¿Se suben los registros a servidores externos?**
No. Todo se ejecuta localmente en memoria con cero red.

## Ecosistema e interoperabilidad

Se combina con `dsh-gongwen-word-check`, `dsh-archive-check` y `dsh-rulefile-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).
