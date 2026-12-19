# Implementation Plan: Lehrpläne und Routen

**Branch**: `002-lehrplaene-und-routen` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-lehrplaene-und-routen/spec.md`

## Summary

Merlin gibt Wege vor. Der Stoff liegt in einer Bibliothek aus Modulen über einem Graphen aus Fertigkeiten. Ein Lehrplan ordnet Module in Etappen. Aus dem aktuellen Plan und dem Lernstand berechnet Merlin die Route:

- „Du bist hier“ und der nächste Schritt;
- Abstecher und Wiederholungsstationen;
- ein Etappen-Check am Ende jeder Etappe und ein Sprungtest.

Schüler bauen eigene Pläne, auch mit einem Datum. Lehrkräfte bauen Klassenpläne und geben sie über haex-vault an ihre Kontakte weiter. Die Sterne aus 001 bleiben und gelten je Fertigkeit.

Technischer Ansatz (Begründungen in [research.md](research.md)):

- **Fertigkeit = bisheriges Stoffgebiet** (R1): Kennungen und Sternschlüssel bleiben. Es gibt keine Datenmigration des Lernstands.
- **Merlin-Lehrpläne als gebündelte, geprüfte Inhalte** (R2). Eigene und empfangene Pläne liegen in einer neuen Vault-Tabelle `plans` (R4).
- **Route, Tagesverteilung und Wiederholung als reine Funktionen** (R5, R6, R8), ohne Uhr und ohne Vault testbar.
- **Weitergabe über die Kanäle von haex-vault** (R9): Der Plan reist in der Einladung, die Vault bestätigt den Absender. Merlin führt keine eigenen Schlüssel.
- **Modul-Ablauf als Sicht auf die bestehenden sechs Phasen** (R10), dazu `kind` und ein Merksatz je Modul.
- **Übernahme der offenen Phasen 5, 6, 7 und 11 aus 001** (R11), statt eine Übersicht zu bauen, die die Route gleich ersetzt.

## Technical Context

**Language/Version**: TypeScript (`strict`), Vue 3 / Nuxt 4, wie in 001. Node und pnpm aus der Nix-Umgebung.

**Primary Dependencies**:

- `@haex-space/ui` ^0.4 (Layer);
- `@haex-space/vault-sdk` mit `peers` und `contacts`. Dafür wird die vault-sdk auf ^6.6 angehoben, Stand gepinnt in research.md.
- unverändert aus 001: `drizzle-orm`, `pinia`, `valibot` (Inhaltsschema), `@nuxtjs/i18n`.

Es kommen keine neuen Pakete hinzu.

**Storage**:

- Vault-Datenbank: Versuche und Sterne wie bisher, neu die Tabelle `plans` (mit `for_class`) und die Spalten `settings.current_plan_id` und `settings.plan_choices_json` (Migration `0001_plans.sql`);
- Bibliothek und Merlin-Lehrpläne gebündelt im Repository.

**Testing**: `vitest`, Tests in eigenen Dateien neben dem Code (Liste in [quickstart.md](quickstart.md) A). `peers` und `contacts` werden in Tests über einen Nachbau des SDK-Teils geprüft, wie die Vault-Speicher in 001.

**Target Platform**: Erweiterung im haex-vault auf Computer und Tablet, nutzbar auf dem Smartphone.

**Project Type**: Webanwendung (Nuxt, statisch) als haextension, ohne Backend.

**Performance Goals**:

- Die Route wird nach jedem Modul neu berechnet und erscheint ohne spürbare Wartezeit. Test in `tests/perf/` mit 12 Etappen, 200 Modulen und 5000 Versuchen, Grenze 50 ms.
- Die Prüfung eines Plans beim Bauen läuft bei jeder Änderung.

**Constraints**:

- vollständig offline außer der Weitergabe (FR-050);
- keine personenbezogenen Daten über Schüler: Ein Plan nennt nur Module, und gespeichert wird nur der Name des Absenders von seiner Vault-Karte (R9);
- neue Berechtigungen im Manifest nur `peers` und `contacts` (lesen);
- eine Datei höchstens 500 Zeilen;
- Zeit und Zufall nur als Parameter in der Logik.

**Scale/Scope**: ein Lernender je Installation. Ein Merlin-Lehrplan (Sachsen, Gymnasium, Klasse 9, Mathematik, sechs Etappen, zunächst zwei Module). Eigene Pläne in beliebiger Zahl, je höchstens 60 Module zum Weitergeben.

## Reuse

**Unverändert wiederverwendet**
- Anhängender Lernstand: `recordAttempt`/`listAttempts` [app/lib/progress/attempts.ts:24](../../app/lib/progress/attempts.ts#L24), `awardStar` [app/lib/progress/starAwards.ts:27](../../app/lib/progress/starAwards.ts#L27), `reconcileStars` [app/lib/stars/reconcile.ts:13](../../app/lib/stars/reconcile.ts#L13), die Vault-Speicher [app/lib/progress/vaultStorage.ts](../../app/lib/progress/vaultStorage.ts). Wenn die Kennung der Fertigkeit gleich der bisherigen Kennung des Stoffgebiets bleibt, braucht es keine Datenmigration.
- Sternanzeige: `starDisplay`/`starSlots` [app/lib/progress/stars.ts:18](../../app/lib/progress/stars.ts#L18), `StarRating.vue`.
- Unverändert bleiben auch der Ablauf eines Moduls (`flow.ts`, `useUnitRun.ts`, `UnitRunner.vue`), Prüfer, Aufgabenerzeugung, Szenen, Freigabe-Tor (`gate.ts`, `hash.ts`) und Sitzungen (`sessions.ts`, `stores/session.ts`).
- Die Kanäle zu Kontakten aus dem SDK, `client.peers` (haex-vault Spec 057, vault-sdk ≥ 6.6). Über `inviteAsync` mit dem Plan als Nutzlast liefert die Vault `from.name` und `contactId`.

**Erweitert**
- Inhaltsschema [app/content/schema.ts](../../app/content/schema.ts) (403 Zeilen):
  - `Topic` verliert `region` und `grade` (übernimmt T146 aus 001).
  - `Area` wird zur Fertigkeit mit `requires: id[]`.
  - `Unit` bekommt `kind: "concept" | "procedure"`, `skillId` und `requires`, außerdem den Theorie-Schritt `role: "rule"` für den Merksatz.
  - Das neue Lehrplanschema kommt in eine eigene Datei `app/content/curriculum.ts`, weil `schema.ts` sonst über 500 Zeilen wächst.
  - Betroffen sind alle Inhaltsdateien und `index.ts`.
- Inhaltslader [app/content/index.ts](../../app/content/index.ts): lädt zusätzlich die Lehrpläne unter `app/content/lehrplaene/`, prüft die Verweise und den Graphen auf Kreise. Die Bibliothek zieht nach `app/content/mathematik/quadratische-funktionen/` um.
- Sternregeln [app/lib/stars/rules.ts](../../app/lib/stars/rules.ts):
  - neue Versuchsphase `placement` (Sprungtest), die Stern 1 und 2 zusammen belegt;
  - Stern 3 über eine Wiederholung nach Tagen (bisher nicht gebaut, aus 001 US5).
  - Betroffen: `reconcile.ts`, `vocabulary.ts` (`ATTEMPT_PHASES`), `validators.ts`.
- Datenbankschema [app/database/schemas/index.ts](../../app/database/schemas/index.ts): neue Tabelle `plans`, in `settings` die Spalten `current_plan_id` und `daily_minutes`, dazu die Migration `0001`.
- Stoffgebiet einer Einheit `areaOfUnit` [app/lib/stars/recalls.ts:8](../../app/lib/stars/recalls.ts#L8): wird zu `skillOfUnit`. Aufrufer: `index.vue`, `useUnitRun.ts`.
- Phasenleiste `LessonSteps.vue` und `PHASE_KINDS`: zeigen die sechs neuen Namen (Frage und Ziel … Weiterdenken) über eine Zuordnung zu den bestehenden Phasen; die gespeicherte Phase ändert sich nicht.
- Startseite [app/pages/index.vue](../../app/pages/index.vue): Route statt Kartenliste.
- `useLearningRecord` [app/composables/useLearningRecord.ts](../../app/composables/useLearningRecord.ts): verbindet zusätzlich den Speicher für Pläne.
- Manifest [haextension/manifest.json](../../haextension/manifest.json): Berechtigungen `peers` (`connect`, `*`) und `contacts` (lesen).

**Neu**
| Was | Datei | Warum nicht erweitert |
|---|---|---|
| Graphprüfung: fehlende Voraussetzungen, Kreis | `app/lib/plan/graph.ts` | nichts Vergleichbares vorhanden |
| Route aus Plan und Lernstand | `app/lib/plan/route.ts` | `suggest.ts` aus 001 war nur geplant (Phase 5) und wird durch die Route ersetzt |
| Tagesverteilung bis zum Datum | `app/lib/plan/schedule.ts` | nicht vorhanden |
| Fälligkeit der Wiederholung | `app/lib/schedule/repetition.ts` | in 001 geplant (T-Phase 7), nicht gebaut; Name übernommen |
| Etappen-Check und Sprungtest zusammenstellen | `app/lib/check/compose.ts` | in 001 als Themen-Check geplant (Phase 6), nicht gebaut; ein Baustein für beide |
| Plan-Speicher (Vault) und Store | `app/lib/plan/storage.ts`, `app/stores/plans.ts` | getrennt vom Lernstand, weil Pläne überschrieben werden dürfen, Versuche nicht |
| Weitergabe über Kanäle | `app/lib/plan/share.ts` | kein Netzcode in Merlin vorhanden |
| Seiten Route, Plan wählen, Plan bauen, Etappen-Check, Sprungtest | `app/pages/…` | ersetzen die in 001 geplanten Seiten `area/[id].vue` und `check.vue` |

Übernommen aus 001 und dort als ersetzt zu markieren: Phase 5 (Übersicht) wird zur Route, Phase 6 (Themen-Check) zum Etappen-Check, Phase 7 (Wiederholung, Tagesziel) zu den Wiederholungsstationen, Phase 11 (Bibliothek und Lehrplan) zur Bibliothek und den Lehrplänen.

**Korrekturen nach Phase 0** (die Liste oben bleibt, wie der Schritt sie ausgegeben hat):

- `settings.daily_minutes` entfällt; das Tagesziel bleibt in Einheiten (research.md R8).
- `Unit.requires` entfällt; die Voraussetzungen eines Moduls folgen aus seiner Fertigkeit (data-model.md, Unit).
- Neu ist `Unit.version`, `replaces`, `publisher` und `license` (data-model.md).
- Für Dateien kommen `client.filesystem.saveFileAsync`/`openFileAsync` hinzu (contracts/share.md §3). Die vault-sdk steigt auf ^6.6.

## UI Building Blocks

**Unverändert wiederverwendet**
- `StarRating` (`compact` für Stationen und die Liste der Fertigkeiten, `detail` in der Fortschrittsansicht): [app/components/merlin/StarRating.vue](../../app/components/merlin/StarRating.vue)
- `TaskPractice`, `FeedbackNote`, `HintLadder`, `Celebration`, `MerlinCompanion`, `UnitRunner` und das Layout `lesson` für Module, Etappen-Check, Sprungtest und Wiederholungsstation
- `DailyGoalPicker` und `SessionEnd`: in `DESIGN.md` schon geplant, werden hier wie beschrieben gebaut
- aus haex-ui:
  - `ShadcnCard`, `ShadcnBadge`, `ShadcnAlert`, `UiDrawerModal` (Vorschau vor der Übernahme)
  - `ShadcnDatePicker` (Datum des Plans), `ShadcnCommand` (Suche in der Bibliothek und den Kontakten), `ShadcnItem` (Zeilen in Listen)
  - `UiButton` `move-up`/`move-down` (Umordnen ohne Ziehen) und `UiButton` `add`/`delete`
  - `ShadcnSonner` (Fehler beim Speichern oder Senden), `ShadcnSkeleton`

**Erweitert**
- `LessonSteps` ([app/components/merlin/LessonSteps.vue](../../app/components/merlin/LessonSteps.vue)): zeigt die sechs Schritte des Modul-Ablaufs (Frage und Ziel … Weiterdenken) statt der sechs Phasen; die Phasen werden darauf abgebildet. In `DESIGN.md` wird die Zeile angepasst.
- `TodayCard` (geplant, `app/components/merlin/TodayCard.vue`): wird zum Kopf der Route. Er zeigt den nächsten Schritt als Hauptaktion, das Tagesziel und eine fällige Wiederholung. Neue Variante „mit Datum“: der heutige Anteil eines Plans mit Datum, ohne Countdown.
- Layout `default` ([app/layouts/default.vue](../../app/layouts/default.vue)): bekommt den optionalen Bereich `aside` für die Etappen. Auf breiten Fenstern steht er neben der Route, auf schmalen als einklappbare Leiste darüber. `DESIGN.md` Abschnitt 5 wird ergänzt.
- `AreaCard` (geplant, nicht gebaut): entfällt. An seine Stelle treten `SkillList` und `CheckResult` (siehe unten), die Zeile in `DESIGN.md` wird ersetzt.

**Neu** (alle unter `app/components/merlin/`, je eine Zeile in `DESIGN.md` Abschnitt 4)
| Baustein | Wofür | Warum nichts Vorhandenes passt |
|---|---|---|
| `RouteMap` | Die Hauptlinie einer Etappe: Stationen als senkrechte Linie mit „Du bist hier“ | eine neue Form; kein vorhandener Baustein zeigt einen Weg |
| `RouteStation` | Eine Station mit Art (Modul, Abstecher, Wiederholung, Etappen-Check, Sprungtest) und Zustand (offen, aktuell, erledigt, gesperrt mit Grund, fehlt, nicht mehr verfügbar) | `UnitCard` ist eine Karte mit „Öffnen“ und kennt keine Zustände und keinen Grund; sie wird durch die Station ersetzt |
| `StageList` | Die Etappen eines Plans mit Zahl der erarbeiteten Fertigkeiten, „kommt noch“, Wahlteil | nicht vorhanden |
| `PlanCard` | Ein Plan in der Planwahl: Titel, Herkunft, Etappen, Datum, Aktion „wählen“ | `UnitCard` zeigt eine Einheit mit Sternen; ein Plan hat Herkunft und Etappen |
| `OriginBadge` | Die Herkunft eines Plans oder Moduls: Von Merlin, Von [Kontakt], Selbst gebaut, Absender unbekannt | `ShadcnBadge` mit festgelegter Rolle je Herkunft, damit sie überall gleich aussieht |
| `PlanEditor` | Plan bauen: Name, Datum, geordnete Module in Etappen, Umordnen, Gesamtdauer | nicht vorhanden |
| `ModulePicker` | Module aus der Bibliothek suchen und hinzufügen | baut auf `ShadcnCommand`, mit Dauer und Herkunft je Modul |
| `PrerequisiteHint` | Hinweis auf eine fehlende Voraussetzung mit „davor einfügen“ und „so lassen“ | `FeedbackNote` gilt für Rechenschritte und hat keine Aktionen; als neutraler Hinweis mit zwei Aktionen auf `ShadcnAlert` |
| `DayPlan` | Die Tagesverteilung bis zum Datum | nicht vorhanden; ruhige Liste ohne Countdown und Warnfarben |
| `PlanPreview` | Vor der Übernahme: Herkunft, Lizenz, Version, Module, fehlende Module | Inhalt eines `UiDrawerModal`, nicht vorhanden |
| `ContactPicker` | Empfänger eines Klassenplans aus den Kontakten wählen | baut auf `ShadcnCommand`; haex-vault bietet keine Kontaktauswahl für Erweiterungen |
| `SkillList` | Fortschritt je Fertigkeit über alle Pläne, mit `StarRating compact` und „Auffrischen“ | ersetzt das geplante `AreaCard` |
| `CheckResult` | Ergebnis von Etappen-Check und Sprungtest je Fertigkeit, mit dem neuen „Du bist hier“ | ersetzt die geplante Variante „Ergebnis“ von `AreaCard` |

**Rückmeldungen** (geprüft gegen Abschnitt 6)
- Erfolg: Ein erledigtes Modul oder ein neuer Stern zeigt `Celebration`, wie bisher.
- Fehler beim Speichern, Senden oder bei einer abgelehnten Übernahme: Toast mit dem Grund. Bei einer abgelehnten Übernahme steht der Grund außerdem in `PlanPreview`.
- Leere Zustände sagen in einem Satz, was zu tun ist:
  - noch kein Plan gewählt: Hinweis auf die Planwahl;
  - leerer eigener Plan: „Füge Module aus der Bibliothek hinzu“;
  - Etappe ohne Module: „kommt noch“.
- Eine zu knappe Zeit bis zum Datum ist ein ruhiger Hinweis (`ShadcnAlert`, neutral), keine Warnfarbe (FR-021).
- Löschen: Pläne werden archiviert, nicht gelöscht. Die Regel „keine zerstörende Aktion“ bleibt damit unberührt.

## Constitution Check

*GATE: vor Phase 0, nach Phase 1 erneut geprüft.*

Die Spec-Kit-Verfassung `.specify/memory/constitution.md` ist noch die leere Vorlage. Maßgeblich ist `.spaex/constitution.md`. Geprüft sind die Regeln, die diesen Plan berühren:

| Regel (Quelle) | Stand im Plan |
| -------------- | ------------- |
| Spec-Kit-Ablauf, Pflicht-Hooks, Prüfung gegen die Verfassung (harness-governance/speckit-workflow-adherence) | Beide Hooks (`reuse`, `design`) sind gelaufen, ihre Listen stehen oben unverändert; Korrekturen stehen getrennt darunter. |
| Externe Verweise auf feste Commits (harness-governance/cross-repo-refs-pin-immutable-revisions) | haex-vault und vault-sdk sind in research.md mit vollem Commit und Pfad gepinnt. |
| Arbeit im Worktree, nicht im Hauptcheckout (general-coding) | Erfüllt: `.worktrees/002-lehrplaene-und-routen`. |
| Datei höchstens 500 Zeilen, Tests in eigenen Dateien (general-coding) | `schema.ts` hat 403 Zeilen; das Planschema kommt deshalb nach `curriculum.ts`. Route, Graph, Tagesverteilung, Speicher und Weitergabe sind eigene Dateien. |
| Prüfungen vor Übergabe (general-coding) | `pnpm check`, `content:verify`, `build` (quickstart.md A). |
| `strict`, Daten an Vertrauensgrenzen prüfen (JS/TS) | Empfangene Pläne und Dateien gehen durch `parsePlan`, bevor etwas gespeichert wird (plan-format.md §3). Die Nutzlast einer Einladung gilt als fremde Eingabe. |
| Keine Agenten-Verweise in Commits (general-coding, code-checks) | Keine Mitautor-Zeile; der Check `agent-attribution` gilt. |
| Conventional Commits, kein Squash, PR für `main` (git-workflow) | Eingeplant; `main` ist geschützt, der Weg nach `main` geht über einen Pull Request. |
| Keine Geheimnisse, keine absoluten lokalen Pfade (repo-safety) | Merlin führt keine Schlüssel (FR-043). Die Dokumente nennen nur Repository-Pfade und gepinnte URLs. |
| Eine Designquelle, geteilte Bausteine (ui-design) | `DESIGN.md` wird **vor** den Seiten um die neuen und erweiterten Bausteine ergänzt; keine Rohelemente in Seiten. |
| Keine unnötige Abstraktion (ponytail) | Keine Katalogdatei, keine Signaturen, kein eigenes Paketformat neben dem Planformat, kein Export nach CASE. Die Phasen aus 001 bleiben und werden nur anders benannt angezeigt. |

**Ergebnis**: keine Verletzung.

## Project Structure

### Documentation (this feature)

```text
specs/002-lehrplaene-und-routen/
├── spec.md
├── plan.md              # dieses Dokument
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── plan-format.md   # Format eines Plans
│   └── share.md         # Weitergabe über haex-vault und als Datei
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
app/
├── content/
│   ├── schema.ts                    # erweitert: Topic ohne region/grade, Skill, Unit.kind/skillId/version/…
│   ├── curriculum.ts                # neu: Planformat, parsePlan, serializePlan
│   ├── index.ts                     # erweitert: lädt Lehrpläne, prüft Graph
│   ├── lehrplaene/
│   │   └── sn-gym-9-mathe.ts        # neu: Merlin-Lehrplan Sachsen Gymnasium Klasse 9
│   └── mathematik/quadratische-funktionen/   # verschoben aus mathematik/sachsen/klasse-9/…
├── database/
│   ├── schemas/index.ts             # erweitert: plans, settings.current_plan_id
│   └── migrations/0001_plans.sql    # neu
├── lib/
│   ├── plan/
│   │   ├── graph.ts                 # neu: Voraussetzungen, Kreis
│   │   ├── route.ts                 # neu: Route aus Plan und Lernstand
│   │   ├── schedule.ts              # neu: Tagesverteilung
│   │   ├── storage.ts               # neu: Plan-Speicher über die Vault
│   │   └── share.ts                 # neu: Senden und Empfangen über peers, Datei
│   ├── schedule/repetition.ts       # neu: Fälligkeit, Auffrischen
│   ├── check/compose.ts             # neu: Etappen-Check und Sprungtest
│   ├── stars/rules.ts               # erweitert: placement, Stern 3
│   └── progress/vocabulary.ts       # erweitert: placement
├── stores/plans.ts                  # neu
├── components/merlin/               # neue und erweiterte Bausteine (UI Building Blocks)
├── layouts/default.vue              # erweitert: Bereich aside
└── pages/
    ├── index.vue                    # Route (oder Planwahl, wenn kein Plan gewählt ist)
    ├── plans/index.vue              # Planwahl
    ├── plans/build.vue              # Plan bauen (auch „Für meine Klasse“, Weitergeben)
    ├── check/[stage].vue            # Etappen-Check
    ├── placement/[stage].vue        # Sprungtest
    ├── repetition.vue               # Wiederholungsstation
    └── progress.vue                 # Fortschritt je Fertigkeit
haextension/manifest.json            # erweitert: peers, contacts
tests/perf/route.perf.test.ts        # neu
```

**Structure Decision**: eine Anwendung wie in 001. Neue Logik liegt als reine Funktionen unter `app/lib/plan/`, `app/lib/schedule/` und `app/lib/check/`. Die Seiten setzen nur Bausteine zusammen.

## Lieferschritte

Jeder Schritt endet mit grünem `pnpm check` und einem Commit.

1. **Grundlage**:
   - Schema und Inhalte umziehen (R1, R2, R10), `curriculum.ts`, Merlin-Lehrplan;
   - Migration `0001` und Plan-Speicher;
   - Sternregeln `placement` und Stern 3, Wiederholung (R6).
   
   Vorher werden in 001 die ersetzten Aufgaben markiert (R11). Der Lernstand aus 001 muss unverändert lesbar bleiben (SC-008).
2. **Story 1 (P1)**:
   - `DESIGN.md` ergänzen;
   - Bausteine `RouteMap`, `RouteStation`, `StageList`, `PlanCard`, `OriginBadge`, `TodayCard`, `aside`, `LessonSteps`;
   - `route.ts`, Planwahl und Route auf der Startseite;
   - Etappen-Check (`compose.ts`, `CheckResult`), Wiederholungsstation, `DailyGoalPicker`, `SessionEnd`.
   
   MVP.
3. **Story 2 (P2)**: `graph.ts`, `schedule.ts`, `PlanEditor`, `ModulePicker`, `PrerequisiteHint`, `DayPlan`, Archivieren.
4. **Story 3 (P3)**: Sprungtest (`compose.ts` Modus `placement`, Seite, `CheckResult`).
5. **Story 4 (P4)**:
   - Manifest-Berechtigungen und vault-sdk ^6.6;
   - `share.ts`, `ContactPicker`, `PlanPreview`, Datei-Export und -Import.
6. **Story 5 (P5)**: `SkillList`, Seite Fortschritt.
7. **Abschluss**: quickstart.md B und C im Vault, Performance-Test, `graphify` nachführen.

## Risiken

- **Kanäle nur, wenn beide erreichbar sind**: Eine Einladung an einen Schüler, dessen Gerät aus ist, endet als `unreachable` oder `expired`. Die Lehrkraft sendet erneut. Die Datenfreigaben von haex-vault (Spec 028) lösen das später; als Nachfolgearbeit vermerkt.
- **Peer-Kanäle sind in haex-vault noch nicht vollständig abgeschlossen** (2 von 87 Aufgaben offen). Story 4 hängt daran, die übrigen Stories nicht. Die Reihenfolge der Lieferschritte setzt Story 4 deshalb bewusst spät.
- **Umzug der Inhalte**: Verschobene Dateien ändern die Hashes in `verified.json` nicht, solange die Aufgabentypen gleich bleiben. Das prüft `content:verify` vor dem Commit.
- **Sachsen-Plan mit fünf leeren Etappen**: Die Route muss mit „kommt noch“ gut aussehen und darf nicht nach unfertiger App wirken. Am Bild zu prüfen (quickstart.md B1).
- **Eine Fertigkeit je Stoffgebiet**: R1 setzt voraus, dass jedes Stoffgebiet aus 001 genau ein Lernziel hat. Ein Test sichert das beim Umzug; neue Fertigkeiten bekommen eigene Kennungen.

## Complexity Tracking

Keine Verletzung der Verfassung, nichts zu begründen.

## Post-Design Constitution Check

Nach Phase 1 erneut geprüft:

- data-model.md, contracts/ und quickstart.md nennen keine absoluten lokalen Pfade.
- Externe Stände sind gepinnt.
- Die neuen Bausteine stehen in der Liste oben und werden vor den Seiten in `DESIGN.md` eingetragen.
- Kein Dokument verlangt eine Datei über 500 Zeilen.
- Die Weitergabe nutzt nur Mittel der Vault und speichert nichts über Schüler.

**Ergebnis**: keine Verletzung.
