# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Achse 1: Plugin Local-Only · Achse 2: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## Überblick

`dsh-gongwen-flow-check` ist ein lokales Offline-Plugin (Nur Lesen) für DeepSeek Harness (DSH) für Verwaltungssekretariate und Dokumentenkontrolle. Es liest ein JSON- oder YAML-Register für Posteingang und Bearbeitungsschritte und prüft anhand von 6 Regeln (`GF-001`–`GF-006`) auf Basis von Zhongbanfa [2012] Nr. 14 Bearbeiter, Reihenfolge von Eingangs- und Abschlussdatum, eingetragene Fristen `dueAt`, Statusvokabular, Eindeutigkeit der Dokumentnummern und Kopfdaten.

![dsh-gongwen-flow-check Tool-Karte](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. Offline-Schnellprüfung ausführen

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartetes Ergebnis: 1 `warn` (`GF-001` fehlender Bearbeiter in Zeile 1) und 1 `skipped` (`GF-004` unkonfigurierte Statusliste).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **6 Umlaufregister-Regeln (`GF-001`–`GF-006`)**: Bearbeiterpflicht, Reihenfolge `receivedAt <= doneAt`, Abgleich mit im Register genanntem `dueAt`, Statusvokabular (`GF-004`), Eindeutigkeit von `docNo` und Kopfdaten `title` / `receivedAt`.
- **Wörtliche Zitat-Rückverfolgbarkeit**: Alle 10 Auszüge sind wörtlich verifiziert (Baseline 0), mit Schweregrad-Deckel `warn` / `info`.
- **Keine erfundenen Fristen**: Fehlt `dueAt` oder `GF-004`-Konfiguration, erfolgt ein expliziter Eintrag in `skipped[]`.
- **Striktes Datums-Parsing**: Akzeptiert `YYYY-MM-DD` und `YYYY-MM-DD HH:mm` und meldet abweichende Formate samt `warnings`.

## Funktionsweise

![dsh-gongwen-flow-check Ablauf](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. Lädt das JSON/YAML-Register schreibgeschützt via `file` oder `material`.
2. Normalisiert 7 Kopf- und 8 Schrittfelder unter Beibehaltung der Originalspaltennamen.
3. Wertet `GF-001`–`GF-006` aus und schreibt Befunde in `issues[]` sowie Auslassungen in `skipped[]`.
4. Liefert `markdown`, `reportJson` und `summary`.

## Befehle, Werkzeuge & Oberfläche

Registriert 1 Nur-Lese-Werkzeug (`R0`):

| Werkzeug | Berechtigung | Zweck |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (Nur Lesen) | Liest ein lokales JSON/YAML-Umlaufregister und liefert zeilenweise Befunde samt Zusammenfassung |

Details zu Parametern und allen 6 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen im Überblick:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Relativer Pfad zum YAML-Regelpaket |
| `disabledRules` | `string[]` | `[]` | Deaktivierte Regel-IDs (in `skipped` gelistet) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regeln; leer = alle |
| `skipNotes` | `string` | `""` | Optionale Notiz je `skipped`-Eintrag |
| `timeoutMs` | `number` | `120000` | Timeout-Budget in Millisekunden |

Regelspezifische Optionen siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur Lesen & Offline**: Ändert keine Originale, schreibt nicht auf Datenträger, kein Netzwerk, keine externen Modelle.
- **Keine Haftungs- oder Fristbewertung**: `GF-003` vergleicht ausschließlich mit dem im Register notierten `dueAt`.
- **Keine Layout-Prüfung**: Prüft keine GB/T 9704-Typografie.
- **Wanduhr-Datum**: Vergleicht Datumszeichenketten ohne Zeitzonenkonvertierung.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzstandard**: Zhongbanfa [2012] Nr. 14

## Erweiterungen & fortgeschrittene Nutzung

- **Statusvokabular pflegen**: `rules/gongwen-flow-check.yaml` kopieren, `values` unter `GF-004` setzen und über `rulesFile` referenzieren.
- **Fokussierte Läufe**: Mit `onlyRules` gezielt einzelne Regeln ausführen.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## FAQ

**1. Wird bei leerem `dueAt` eine Standardfrist angenommen?**
Nein. `GF-003` erfindet keine Tage und meldet sich unter `skipped[]`.

**2. Warum werden Daten wie `2026年3月2日` als nicht parsbar gemeldet?**
Der Parser akzeptiert `YYYY-MM-DD` und `YYYY-MM-DD HH:mm`, damit abweichende Formate vorab normalisiert werden.

**3. Werden Umlaufregister an externe Server übertragen?**
Nein. Alles läuft lokal im Arbeitsspeicher ohne Netzwerk.

## Ökosystem & Interoperabilität

Arbeitet nahtlos mit `dsh-gongwen-word-check`, `dsh-archive-check` und `dsh-rulefile-check` zusammen. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).
