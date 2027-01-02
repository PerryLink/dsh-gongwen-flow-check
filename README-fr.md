# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Axe 1 : Plugin Local-Only · Axe 2 : `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## Présentation

`dsh-gongwen-flow-check` est un plugin local hors ligne en lecture seule pour DeepSeek Harness (DSH) destiné aux secrétaires administratifs et chargés de gestion documentaire. Il lit un registre JSON ou YAML d'entrée et de circulation des documents officiels et applique 6 règles (`GF-001`–`GF-006`) fondées sur Zhongbanfa [2012] n° 14 pour contrôler responsables, ordre des dates de réception et clôture, échéances `dueAt` inscrites, statuts institutionnels, unicité des numéros et en-têtes.

![Carte outil dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. Lancer la vérification hors ligne

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Sortie attendue : 1 `warn` (`GF-001` responsable manquant ligne 1) et 1 `skipped` (`GF-004` liste de statuts non configurée).

![Capture de démarrage rapide](docs/assets/quickstart.png)

## Capacités principales

- **6 règles de circulation (`GF-001`–`GF-006`)** : Présence du responsable, ordre `receivedAt <= doneAt`, comparaison à `dueAt` du registre, vocabulaire institutionnel `status` (`GF-004`), unicité de `docNo` et en-têtes `title` / `receivedAt`.
- **Traçabilité verbatim et plafond de sévérité** : Les 10 extraits sont vérifiés mot pour mot (ligne de base 0), avec sévérité plafonnée à `warn` / `info`.
- **Aucun délai fabriqué** : Un `dueAt` absent ou un `GF-004` non configuré est signalé dans `skipped[]`.
- **Analyse stricte des dates** : Accepte `YYYY-MM-DD` et `YYYY-MM-DD HH:mm`, signalant les chaînes non analysables via `warnings`.

## Fonctionnement

![Diagramme de flux dsh-gongwen-flow-check](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. Charge le registre JSON/YAML en lecture seule depuis `file` ou `material`.
2. Normalise 7 champs d'en-tête et 8 champs d'étape tout en conservant les libellés d'origine.
3. Évalue `GF-001`–`GF-006`, routant les écarts vers `issues[]` et les règles omises vers `skipped[]`.
4. Renvoie `markdown`, `reportJson` et `summary`.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule (`R0`) :

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (lecture seule) | Lit un registre JSON/YAML local de circulation et renvoie les constats ligne par ligne et la synthèse |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et les 6 règles.

## Configuration

Principales options de configuration :

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | Chemin du pack YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs de règles désactivées (listées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche de règles ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note institutionnelle ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai d'exécution en millisecondes |

Options par règle dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Ne modifie jamais les originaux, n'écrit pas sur disque, aucun réseau ni modèle externe.
- **Aucune qualification de retard fautif** : `GF-003` compare uniquement au `dueAt` consigné dans le registre.
- **Pas de contrôle de mise en page** : Ne vérifie pas la typographie GB/T 9704.
- **Heure locale brute** : Compare les dates sans conversion de fuseau horaire.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Norme de référence** : Zhongbanfa [2012] n° 14

## Extensions et usage avancé

- **Vocabulaire des statuts** : Copiez `rules/gongwen-flow-check.yaml`, renseignez `values` sous `GF-004` et indiquez `rulesFile`.
- **Exécutions ciblées** : Utilisez `onlyRules` pour cibler un sous-ensemble.
- **Désinstallation** : `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## FAQ

**1. Si `dueAt` est vide, un délai par défaut est-il supposé ?**
Non. `GF-003` n'invente jamais de délai et s'inscrit dans `skipped[]`.

**2. Pourquoi `2026年3月2日` est-il signalé comme non analysable ?**
L'analyseur accepte `YYYY-MM-DD` et `YYYY-MM-DD HH:mm` pour faire ressortir les formats à normaliser.

**3. Les registres sont-ils envoyés vers un serveur externe ?**
Non. Tout s'exécute localement en mémoire sans réseau.

## Écosystème et interopérabilité

S'associe avec `dsh-gongwen-word-check`, `dsh-archive-check` et `dsh-rulefile-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`.

Distribué sous licence [Apache-2.0](LICENSE).
