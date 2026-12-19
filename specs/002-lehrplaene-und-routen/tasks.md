---

description: "Aufgabenliste für Feature 002: Lehrpläne und Routen"
---

# Tasks: Lehrpläne und Routen

**Input**: Entwurfsdokumente aus `specs/002-lehrplaene-und-routen/`

**Voraussetzungen**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/plan-format.md](contracts/plan-format.md), [contracts/share.md](contracts/share.md), [quickstart.md](quickstart.md)

**Tests**: Enthalten. Die Verfassung verlangt Tests zu Verhaltensänderungen (general-coding). SC-005, SC-007, SC-008, SC-009, SC-011 und SC-012 sind ohne Tests nicht belegbar. Tests liegen in eigenen `*.test.ts`-Dateien neben dem Code. Jede Testaufgabe steht vor ihrer Umsetzung und schlägt zuerst fehl.

**Organisation**: nach Nutzergeschichten der Spec.

| Marke | Nutzergeschichte | Priorität |
|---|---|---|
| US1 | Lehrplan wählen und Route gehen | P1 |
| US2 | eigener Plan mit Datum | P2 |
| US3 | Sprungtest | P3 |
| US4 | Klassenplan der Lehrkraft | P4 |
| US5 | Fortschritt je Fertigkeit | P5 |

## Format: `[ID] [P?] [Story] Beschreibung mit Dateipfad`

- **[P]**: kann parallel laufen (andere Dateien, keine Abhängigkeit von unfertigen Aufgaben)
- **[Story]**: US1 bis US5; Setup, Grundlage und Abschluss tragen keine Marke
- Pfade sind relativ zur Wurzel des Repositorys

## Regeln für alle Aufgaben

- Dateien bleiben unter 500 Zeilen. Tests stehen in eigenen Dateien.
- Vor einem neuen benannten Baustein den Graphen befragen, wenn `graphify-out/` existiert (graphify-first-authoring); sonst die Reuse-Liste in plan.md.
- Jeder sichtbare Text steht in `app/i18n/locales/de.json` und `en.json`, Inhaltstexte in den `de.json`/`en.json` des Inhalts. `app/i18n/locales.test.ts` und `app/content/languages.test.ts` müssen grün bleiben.
- Keine Rohelemente (`<button>`, `<input>`, `<select>`, `<textarea>`) außerhalb der geteilten Bausteine (DESIGN.md Abschnitt 4).
- Zeit und Zufall nur als Parameter in `app/lib/`.
- Commits: Conventional Commits, keine Mitautor-Zeile, im Worktree, ohne Squash; nach `main` über einen Pull Request.

---

## Phase 1: Setup

**Ziel**: 001 und 002 abgrenzen, bevor Code entsteht.

- [x] T001 In `specs/001-quadratische-funktionen/tasks.md` die offenen Aufgaben der Phasen 5 (nur Übersicht, Gebietsseite, `AreaCard`, `TodayCard`, `suggest.ts`; nicht die Inhaltsaufgaben für weitere Einheiten), 6, 7 und 11 mit dem Zusatz „ersetzt durch 002 (research.md R11)“ markieren, ohne sie abzuhaken. In `specs/001-quadratische-funktionen/spec.md` unter Assumptions einen Satz ergänzen, dass FR-005 (letzter Satz) und FR-016 sowie die Annahme „Themenorientiert statt terminorientiert“ durch Spec 002 abgelöst sind.
- [x] T002 [P] In `docs/nachfolgearbeiten.md` zwei Punkte ergänzen. Erstens: Weitergabe über die Datenfreigaben von haex-vault (Spec 028) statt Kanälen, sobald 028 gebaut ist. Zweitens: eigene Module von Lehrkräften (Spec 002, FR-045).

---

## Phase 2: Grundlage (blockiert alle Nutzergeschichten)

**Ziel**: Bibliothek mit Fertigkeiten, Planformat, Merlin-Lehrplan, Graph, Sternregeln für Sprungtest und Wiederholung, Plan-Speicher. Der Lernstand aus 001 bleibt unverändert lesbar.

**Prüfbar**: `pnpm check` und `pnpm content:verify` grün. Die bestehende Übersicht (`app/pages/index.vue`) zeigt die beiden Einheiten wie vorher, jetzt mit den Sternen ihrer Fertigkeit.

### Tests (zuerst, schlagen fehl)

- [x] T003 [P] Test `app/content/schema.test.ts`:
  - `Topic` hat `id`, `title`, `subject`, `skills` und kein `region`/`grade` mehr.
  - Ein Skill hat `id`, `title`, `requires` („jede Kennung muss existieren“) und `starCriteria` wie in 001.
  - `Unit` hat `skillId` statt `goalId`, `kind` (`concept` | `procedure`), `version` („ganze Zahl ≥ 1“), `replaces?`, `publisher` (`merlin`), `license` (SPDX-Kennung).
  - Theorie-Schritte erlauben `role: "rule"`. Eine Einheit mit null oder zwei `rule`-Schritten wird abgelehnt.
- [x] T004 [P] Test `app/content/curriculum.test.ts` nach contracts/plan-format.md:
  - `format` „genau `merlin-plan/1`“;
  - `id` „Kleinbuchstaben, Ziffern, Bindestrich; 1 bis 64 Zeichen“;
  - `title` „1 bis 120 Zeichen“;
  - `stages` „1 bis 12 Etappen“, `stages[].title` „1 bis 80 Zeichen“, `stages[].optional` „höchstens 2 Modul-Kennungen“;
  - kein Modul doppelt, auch über Etappen und Wahlteile hinweg;
  - eine unbekannte Modul-Kennung ist kein Fehler und wird gezählt;
  - `parsePlan` wirft mit allen Gründen;
  - `serializePlan` eines Plans mit sechs Etappen, 60 Modulen (Kennungen mit 32 Zeichen, Titel mit 40 Zeichen) ergibt höchstens 4096 Byte, ein größerer wirft „Der Plan ist zu groß zum Weitergeben (höchstens etwa 60 Module)“;
  - Rundweg `toRow`/`toPlan` verlustfrei.
- [x] T005 [P] Test `app/lib/plan/graph.test.ts`:
  - `findCycle` meldet einen Kreis in `requires` mit den beteiligten Kennungen;
  - `missingPrerequisites(plan, skills, progress)` meldet eine Voraussetzung genau dann, wenn sie in keinem Modul vor der Stelle im Plan steht und weniger als zwei Sterne hat (FR-018, SC-005), mit Grund und dem Modul, das sie lehrt.
- [x] T006 [P] Test `app/content/index.test.ts`:
  - Der Lader findet Themen unter `app/content/<fach>/<thema>/` und Lehrpläne unter `app/content/lehrplaene/`.
  - Ein Kreis in den Fertigkeiten stoppt das Laden mit Dateiname und Kennungen.
  - Eine Einheit mit unbekannter `skillId` stoppt das Laden.
  - Weiter gilt: nur Aufgabentypen mit gültigem Hash, nur freigegebene Einheiten (SC-002 aus 001).
- [x] T007 [P] Test `app/content/modules.test.ts`: Jede freigegebene Einheit hat `kind` und genau einen `rule`-Schritt (SC-011). Die Dauer ist nur ein Richtwert und wird nicht begrenzt (FR-001). Jede Fertigkeit aus 001 hat genau ein Modul, und ihre Kennung ist die alte Kennung des Stoffgebiets (R1). Jedes freigegebene `procedure`-Modul hat ein gelöstes Beispiel und eine geführte Übung vor der freien Übung (FR-031).
- [x] T008 [P] Test `app/lib/stars/rules.test.ts` erweitern:
  - Phase `placement`: `requiredCorrect` Aufgabentypen einer Fertigkeit ohne Hilfe gelöst ergibt Stern 1 und Stern 2 mit demselben Beleg; misslungen ergibt keinen Stern, und vorhandene bleiben.
  - Stern 3: eine Wiederholung (Phase `repetition`), ohne Hilfe gelöst, frühestens `repetitionAfterDays` Tage nach dem Beleg für Stern 2.
  - Bestehende Fälle unverändert.
- [x] T009 [P] Test `app/lib/schedule/repetition.test.ts`:
  - `dueSkills(progress, attempts, intervals, today)`: fällig erst ab zwei Sternen; Abstände Folgetag, 3, 10, 28 Tage; nach einer misslungenen Wiederholung beginnt die Folge von vorn;
  - `refresh` ist wahr, solange die letzte Wiederholung misslungen ist;
  - Intervalle aus den Einstellungen überschreiben die Startwerte.
- [x] T010 [P] Tests `app/database/schemas/schema.test.ts` und `app/database/migrations/migration.test.ts`:
  - Die Tabelle `plans` hat die Spalten aus data-model.md §2 („`origin` `self` | `contact` | `file`“, „`sender_name` nur bei `contact`“, „`for_class` Wahrheitswert … nur bei `self`“, `archived_at` optional, keine Spalte für einen Schüler).
  - `settings.current_plan_id` und `settings.plan_choices_json` sind optional.
  - Migration `0001` lässt bestehende Zeilen unberührt.
- [x] T011 [P] Test `app/lib/plan/storage.test.ts`:
  - Speichern, Lesen, Überschreiben mit höherer Version, `archive` setzt `archived_at`.
  - Es gibt keine Löschfunktion.
  - Die Rückfrage-Regel für ältere Versionen liefert `needsConfirmation`.
- [x] T012 [P] Test `app/lib/progress/vaultStorage.test.ts` erweitern (SC-008): Versuche und Sternvergaben im Stand von 001 werden nach der Umstellung mit gleicher Zahl gelesen. `starDisplay(awards, skillId)` zeigt für `normalparabel-verschieben` und `quadratische-gleichungen` dieselben Sterne wie vorher `areaId`.

### Umsetzung

- [x] T013 `app/content/schema.ts` nach T003 umbauen:
  - `areaSchema` wird `skillSchema` mit `requires`; `topicSchema` ohne `region`/`grade` mit `skills`;
  - `unitSchema` mit `skillId`, `kind`, `version`, `replaces?`, `publisher`, `license`, Prüfung „genau ein `rule`-Schritt“; `estimatedMinutes` bleibt, wie es ist;
  - `taskTypeSchema` mit `skillId` statt `goalId`; Typen `Skill` statt `Area` exportieren;
  - Die Datei bleibt unter 500 Zeilen.
- [x] T014 [P] `app/content/curriculum.ts` neu nach contracts/plan-format.md: Schema (valibot), `parsePlan`, `serializePlan` mit der 4096-Byte-Grenze, `toRow`/`toPlan`, Typ `Plan`, `Stage`.
- [x] T015 [P] `app/lib/plan/graph.ts` neu: `findCycle(skills)`, `missingPrerequisites(plan, skills, progress)`.
- [x] T016 Inhalte umziehen und anpassen:
  - `git mv app/content/mathematik/sachsen/klasse-9/quadratische-funktionen app/content/mathematik/quadratische-funktionen`;
  - `topic.ts` mit `skills` (Kennungen `normalparabel-verschieben` und `quadratische-gleichungen`, `requires` von „quadratische-gleichungen“ auf „normalparabel-verschieben“ nur, wenn der Inhalt es braucht, sonst leer);
  - Einheiten mit `skillId`, `kind` (Einheit 1 `concept`, Einheit 5 `procedure`), `version: 1`, `publisher: "merlin"`, `license: "CC-BY-SA-4.0"`;
  - Aufgabentypen mit `skillId`;
  - in jeder Einheit den Theorie-Schritt, der die Regel ausspricht, mit `role: "rule"` markieren; gibt es keinen, einen Merksatz-Schritt in `de.json`/`en.json` ergänzen;
  - Importe auf den alten Pfad `~/content/mathematik/sachsen/klasse-9/…` umstellen, mindestens in `app/lib/lesson/pathRun.test.ts`, `app/lib/lesson/submit.test.ts`, `app/lib/scene/framing.test.ts` und `app/lib/stars/recalls.test.ts`; `region`/`grade` aus den Testdaten von `app/content/index.test.ts` und `app/content/schema.test.ts` entfernen. Danach darf `grep -rn "sachsen/klasse-9" app tests scripts` nichts mehr finden.
  
  Danach `pnpm content:verify` laufen lassen. In `verified.json` dürfen sich nur die Hashes der Aufgabentypen ändern, deren `goalId` zu `skillId` wurde. Abhängig von T013.
- [x] T017 `app/content/index.ts`: lädt `./**/topic.ts`, `./**/unit.ts`, `./**/tasks.ts` und `./lehrplaene/*.ts` (Export `plan`). Es prüft `skillId`-Verweise, ruft `findCycle` auf und gibt `content.plans` aus. Abhängig von T013, T014, T015.
- [x] T018 [P] `app/content/lehrplaene/sn-gym-9-mathe.ts` neu: Plan nach contracts/plan-format.md §1.
  - Etappen: Funktionen und Potenzen (48 Std.; Module `normalparabel-verschieben`, `quadratische-gleichungen`), Kreise, Kreiszylinder, Kugeln (8), Rechtwinklige Dreiecke (32), Auswerten von Daten (12), Vernetzung (4), Wahlbereich (Wahlteile Goldener Schnitt, Pythagoras, Baupläne, je leer).
  - `context` mit `curriculumRef` auf den amtlichen Lehrplan; `license` `CC-BY-SA-4.0`; Titel aus den Inhaltstexten (de/en).
- [x] T019 `app/lib/stars/recalls.ts`: `areaOfUnit` wird `skillOfUnit`, `recallsOf(units, skill)`. Aufrufer anpassen: `app/pages/unit/[id].vue`, `app/pages/index.vue`, `app/composables/useUnitRun.ts`. Das Feld `areaId` in `app/lib/lesson/submit.ts` bekommt die Kennung der Fertigkeit (R1). Abhängig von T013.
- [x] T020 [P] `app/lib/progress/vocabulary.ts`: `placement` in `ATTEMPT_PHASES`; `app/lib/progress/validators.ts` akzeptiert es.
- [x] T021 `app/lib/stars/rules.ts`: Regel für `placement` (Stern 1 und 2) und Stern 3 nach R6; `app/lib/stars/reconcile.ts` vergibt sie. Die Datei bleibt unter 500 Zeilen; Stern 3 bei Bedarf in `app/lib/stars/repetitionRule.ts`. Abhängig von T020.
- [x] T022 [P] `app/lib/schedule/repetition.ts` neu: `dueSkills`, `refreshSkills`, Startintervalle `[1, 3, 10, 28]` Tage, überschreibbar aus `settings.repetition_intervals_json`.
- [x] T023 `app/database/schemas/index.ts`: Tabelle `plans` nach data-model.md §2 (mit `forClass`) und `settings.currentPlanId`, `settings.planChoicesJson`. Dann `drizzle-kit generate` für `app/database/migrations/0001_plans.sql` mit Snapshot und Journal. Keine Fremdschlüssel, keine CHECK-Bedingungen (wie 001).
- [x] T024 `app/lib/plan/storage.ts` neu (`PlanStorage` mit `all`, `put`, `archive`; Vault-Umsetzung über drizzle) und `app/lib/progress/settings.ts` neu (Lesen und Schreiben der Zeile `me`: `currentPlanId`, `planChoices`, `repetitionIntervals`, `defaultDailyGoal`). Abhängig von T023.
- [x] T025 `app/stores/plans.ts` neu: Merlin-Pläne aus `content.plans` und eigene/empfangene Pläne aus der Vault in einer Liste mit Herkunft; `current`, `select(id)`, `save`, `archive`, `choose(planId, stage, choice)`. `app/composables/useLearningRecord.ts` verbindet den Store und lädt zusätzlich die `unit_runs` (über `app/lib/progress/unitRuns.ts`), damit die Route „begonnen“ kennt (data-model.md §3, `SkillProgress.started`). Abhängig von T017, T024.

**Checkpoint**: Grundlage steht, die alte Übersicht läuft weiter, der Lernstand ist unverändert.

---

## Phase 3: Nutzergeschichte 1 — Lehrplan wählen und Route gehen (P1) 🎯 MVP

**Ziel**: Planwahl, Route mit „Du bist hier“ und nächstem Schritt, Etappen, Abstecher, Wiederholungsstation, Etappen-Check, Tagesziel.

**Prüfbar**: quickstart.md B1, B2 und B7. Ein Schüler wählt den Sachsen-Plan und startet die erste Station in höchstens einer Minute (SC-001). Der nächste Schritt ist mit einem Tippen erreichbar (SC-002).

### Tests

- [x] T026 [P] [US1] Test `app/lib/plan/route.test.ts`:
  - „Du bist hier“ ist die erste nicht erledigte Station der Hauptlinie;
  - erledigt ab zwei Sternen (FR-027);
  - gesperrt mit Grund, wenn eine Voraussetzung weder begonnen noch besternt ist (FR-015);
  - Abstecher (höchstens 2 je Etappe) zählen nicht zur Vollständigkeit (FR-011);
  - fällige Wiederholung vor dem nächsten neuen Modul (FR-012);
  - Etappen-Check am Ende jeder Etappe mit Stationen (FR-013);
  - Etappe ohne Module ist „kommt noch“ und blockiert nicht;
  - Modul mit Nachfolger zeigt den Nachfolger, ein unbekanntes Modul ist `missing`;
  - Wahlteil: vor der Wahl die Wahl als erste Station der Etappe; danach die gewählte Gruppe in der Hauptlinie, die anderen sichtbar unter der Etappe und nicht als Abstecher gezählt (FR-011);
  - `finished`, wenn alles erledigt ist.
- [x] T027 [P] [US1] Test `app/lib/check/compose.test.ts` (Modus `check`): gemischte Aufgaben über die Fertigkeiten einer Etappe, neue Varianten (nie ein gesehener Seed), Auswertung je Fertigkeit.
- [x] T028 [P] [US1] Test `app/lib/lesson/flow.test.ts` erweitern: `moduleStepOf(phase, step, unit)` bildet die sechs Phasen auf die sechs Schritte des Ablaufs ab (research.md R10). Bei `procedure` gehört das gelöste Beispiel zu „Erkunden“, bei `concept` zu „Üben“; der `rule`-Schritt ist „Ordnen“.
- [x] T029 [P] [US1] Test `app/components/merlin/components.test.ts` erweitern für `OriginBadge`, `RouteStation` (jede Art und jeder Zustand mit Text, nie nur Farbe; gesperrt zeigt den Grund und „trotzdem ansehen“), `RouteMap`, `StageList`, `PlanCard`, `TodayCard`, `CheckResult`, `DailyGoalPicker`, `SessionEnd`, `LessonSteps` (neue Namen).
- [x] T030 [P] [US1] Test `app/layouts/layouts.test.ts` erweitern: `default` mit Bereich `aside` (neben dem Inhalt ab der Breite `wide`, darunter einklappbar über dem Inhalt) und ohne `aside` unverändert.

### Umsetzung

- [x] T031 [US1] `DESIGN.md` ergänzen, bevor ein Baustein gebaut wird:
  - Zeilen für `OriginBadge`, `RouteMap`, `RouteStation`, `StageList`, `PlanCard`, `CheckResult`;
  - geänderte Zeilen `LessonSteps`, `TodayCard` (Kopf der Route, Variante „mit Datum“), Layout `default` mit `aside`;
  - `AreaCard` und `UnitCard` als ersetzt;
  - „Stand“ oben nachführen.
  
  Wortlaut aus plan.md „UI Building Blocks“.
- [x] T032 [P] [US1] `app/components/merlin/OriginBadge.vue`: `ShadcnBadge` je Herkunft (`merlin`, `contact` mit Name, `self`, `file` → „Absender unbekannt“).
- [x] T033 [P] [US1] `app/components/merlin/RouteStation.vue`: Art und Zustand aus data-model.md §3 „Station“, `StarRating compact` der Fertigkeit, Grund bei `locked`, Aktion „trotzdem ansehen“ (`ShadcnButton` `secondary`).
- [x] T034 [US1] `app/components/merlin/RouteMap.vue`: senkrechte Linie der Stationen einer Etappe mit „Du bist hier“, Abstecher seitlich eingerückt. Bewegung nur über die Tokens aus `motion.css`. Abhängig von T033.
- [x] T035 [P] [US1] `app/components/merlin/StageList.vue`: Etappen mit Zahl der erarbeiteten Fertigkeiten (drei Sterne), „kommt noch“, Wahlteil zur Auswahl (`UiRadioGroupTile`).
- [x] T036 [P] [US1] `app/components/merlin/PlanCard.vue`: Titel, `OriginBadge`, Etappen-Zahl, Zahl der erarbeiteten Fertigkeiten (FR-025), Datum, Aktion „Wählen“.
- [x] T037 [P] [US1] `app/components/merlin/TodayCard.vue`: nächster Schritt als Hauptaktion, Tagesziel, fällige Wiederholung als `muted`-Badge; keine Zähler, keine Serien.
- [x] T038 [P] [US1] `app/components/merlin/DailyGoalPicker.vue` und `app/components/merlin/SessionEnd.vue` nach DESIGN.md (aus 001 geplant).
- [x] T039 [P] [US1] `app/layouts/default.vue`: Bereich `aside`.
- [x] T040 [US1] `app/lib/lesson/flow.ts`: `MODULE_STEPS` und `moduleStepOf`; `app/components/merlin/LessonSteps.vue` und `app/lib/lesson/header.ts` zeigen die sechs Ablaufschritte. Wählen springt zur ersten Phase des Schritts. Abhängig von T028.
- [x] T041 [US1] `app/lib/plan/route.ts` neu nach T026: `route(plan, content, progress, due, choices, today)` liefert `{ stages, here, next, finished }`. Abhängig von T015, T022.
- [x] T042 [US1] `app/lib/check/compose.ts` neu, Modus `check` nach T027. `app/components/merlin/CheckResult.vue`: Ergebnis je Fertigkeit mit `StarRating compact`, Verweis auf das passende Modul, neues „Du bist hier“.
- [x] T043 [US1] `app/pages/plans/index.vue` neu (Planwahl, Layout `default`): Merlin-Pläne zuerst, dann eigene und empfangene, archivierte eingeklappt; „Wählen“ setzt `currentPlanId` und führt zur Route.
- [x] T044 [US1] `app/pages/index.vue` neu als Route:
  - Ist kein Plan gewählt, führt die Seite zur Planwahl.
  - Sonst `TodayCard`, `RouteMap` der aktuellen Etappe, `StageList` im Bereich `aside`, Wechsel des Plans.
  - `DailyGoalPicker` zu Beginn der Sitzung; `SessionEnd`, wenn das Tagesziel erreicht ist (über `app/stores/session.ts`).
  - Die Entwicklungs-Links bleiben.
  
  `UnitCard.vue` entfernen, wenn nichts es mehr nutzt.
- [x] T045 [US1] `app/pages/unit/[id].vue` und `app/composables/useUnitRun.ts`: „Zur Übersicht“ heißt „Zur Route“ und führt nach dem Abschluss zur Route zurück (FR-016). Eine gesperrte Station öffnet das Modul nach „trotzdem ansehen“.
- [x] T046 [P] [US1] `app/pages/check/[stage].vue` neu (Layout `lesson`, `TaskPractice` in Phase `check`, danach `CheckResult`).
- [x] T047 [P] [US1] `app/pages/repetition.vue` neu (Layout `lesson`): drei bis fünf fällige Aufgaben neuer Varianten in Phase `repetition` (FR-015 aus 001), danach zurück zur Route; Sterne über `reconcileStars`.
- [x] T048 [US1] Texte für alle Bausteine und Seiten dieser Phase in `app/i18n/locales/de.json` und `en.json`, in Schülerwörtern (DESIGN.md Abschnitt 11).

**Checkpoint**: MVP. Route und Planwahl funktionieren mit dem Sachsen-Plan, offline.

---

## Phase 4: Nutzergeschichte 2 — Eigener Plan mit Datum (P2)

**Ziel**: Plan bauen, Graph-Warnungen, Tagesverteilung, Archivieren.

**Prüfbar**: quickstart.md B3 und B4. Ein Plan mit Datum aus fünf Modulen entsteht in höchstens fünf Minuten (SC-004).

### Tests

- [x] T049 [P] [US2] Test `app/lib/plan/schedule.test.ts`:
  - `distribute(plan, route, dailyGoal, due, today, date)` verteilt offene Stationen in Planreihenfolge auf die Tage von heute bis zum Tag vor dem Datum;
  - je Tag höchstens so viele neue Module, wie das Tagesziel erlaubt (`one_unit` 1, `two_units` 2, `repetition_only` 0), dazu fällige Wiederholungen;
  - Check am letzten Tag vor dem Datum;
  - bei zu wenig Tagen `tight: true` und eine Reihenfolge, die mit dem Sprungtest beginnt und Fertigkeiten mit weniger Sternen vorzieht (FR-021);
  - neues Datum oder verpasste Tage verteilen ab heute neu, ohne Erledigtes zurückzusetzen (FR-022) (SC-012).
- [x] T050 [P] [US2] Test `app/components/merlin/components.test.ts` erweitern für `PlanEditor` (Hinzufügen, Entfernen, Umordnen mit `move-up`/`move-down`, Etappen anlegen, Gesamtdauer sichtbar), `ModulePicker`, `PrerequisiteHint` („davor einfügen“ fügt das lehrende Modul davor ein, „so lassen“ ändert nichts), `DayPlan` (kein Countdown, keine Warnfarbe).

### Umsetzung

- [x] T051 [US2] `DESIGN.md`: Zeilen für `PlanEditor`, `ModulePicker`, `PrerequisiteHint`, `DayPlan`; `TodayCard` Variante „mit Datum“ ausführen.
- [x] T052 [US2] `app/lib/plan/schedule.ts` neu nach T049.
- [x] T053 [P] [US2] `app/components/merlin/ModulePicker.vue`: `ShadcnCommand` über die Bibliothek mit Titel, Dauer, `OriginBadge`.
- [x] T054 [P] [US2] `app/components/merlin/PrerequisiteHint.vue`: `ShadcnAlert` neutral, Grund, Aktionen „davor einfügen“ und „so lassen“.
- [x] T055 [P] [US2] `app/components/merlin/DayPlan.vue`: Liste der Tage mit Stationen; bei `tight` ein ruhiger `ShadcnAlert` mit dem Vorschlag.
- [x] T056 [US2] `app/components/merlin/PlanEditor.vue`: Name (`UiInput`), Datum (`ShadcnDatePicker`), Etappen mit Modulen (`ShadcnItem`, `UiButton` `move-up`/`move-down`/`delete`), `ModulePicker`, `PrerequisiteHint` je Warnung aus `missingPrerequisites`, Gesamtdauer. Merlin ändert den Plan nie selbst (FR-018). Abhängig von T053, T054.
- [x] T057 [US2] `app/pages/plans/build.vue` neu: neuer oder bestehender eigener Plan; Speichern mit `origin: "self"` und `forClass: false`; nach dem Speichern `DayPlan`, wenn ein Datum gesetzt ist.
- [x] T058 [US2] Route und `TodayCard` für Pläne mit Datum: heutiger Anteil aus `distribute`. Ist das Datum vorbei, fragt `app/pages/index.vue` einmal, ob archiviert werden soll (FR-023); `plans.archive`.
- [x] T059 [US2] Texte dieser Phase in `app/i18n/locales/de.json` und `en.json`.

**Checkpoint**: Eigene Pläne mit Datum laufen als Route; der Lernstand ist mit dem Sachsen-Plan geteilt.

---

## Phase 5: Nutzergeschichte 3 — Sprungtest (P3)

**Ziel**: Bekanntes abhaken, „Du bist hier“ springt weiter.

**Prüfbar**: quickstart.md B5. Eine beherrschte Etappe ist in höchstens zehn Minuten abgehakt (SC-006).

- [x] T060 [P] [US3] Test `app/lib/check/compose.test.ts` erweitern (Modus `placement`): Fertigkeiten der offenen Stationen einer Etappe in Planreihenfolge, Aufgabentypen des Abschlussabrufs, Abbruch bei der ersten misslungenen Fertigkeit, geschätzte Dauer vorab.
- [x] T061 [US3] `app/lib/check/compose.ts`: Modus `placement`. `route.ts` bietet den Sprungtest an, wenn eine Etappe mindestens zwei offene Stationen hat (FR-014).
- [x] T062 [US3] `app/pages/placement/[stage].vue` neu (Layout `lesson`, Phase `placement`, ohne Hilfeleiter wie der Abschlussabruf); danach `CheckResult` mit „Hier fangen wir an“ bei der ersten offenen Fertigkeit; `reconcileStars` vergibt Stern 1 und 2.
- [x] T063 [US3] `RouteMap` zeigt den Sprungtest als Station am Anfang der Etappe mit Dauer und Zahl der abgedeckten Stationen; Texte in `de.json`/`en.json`.

**Checkpoint**: Sprungtest hakt ab und nimmt nie einen Stern weg.

---

## Phase 6: Nutzergeschichte 4 — Klassenplan der Lehrkraft (P4)

**Ziel**: Weitergeben über die Kanäle von haex-vault und als Datei, Übernehmen mit Vorschau.

**Prüfbar**: quickstart.md C1 bis C5. Der Absender stimmt immer (SC-007).

### Tests

- [x] T064 [P] [US4] Test `app/lib/plan/share.test.ts` gegen einen Nachbau von `client.peers` und `client.contacts`:
  - `sendPlan` ruft `inviteAsync(contactId, { kind: "merlin-plan", plan })` je Empfänger und meldet jeden Status aus contracts/share.md §1.
  - `receive(channelOpened)`:
    - ignoriert eine fremde `kind` und schließt den Kanal;
    - prüft mit `parsePlan`;
    - liefert eine Vorschau mit `from.name` und der Zahl fehlender Module;
    - schließt den Kanal.
  - `accept(preview)` speichert mit `origin: "contact"`. Eine ältere Version liefert `needsConfirmation`.
  - Es gibt keinen Rückkanal.
- [x] T065 [P] [US4] Test `haextension/manifest.test.ts` neu: Das Manifest enthält genau die Berechtigungen aus contracts/share.md §4, nicht mehr.
- [x] T066 [P] [US4] Test `app/components/merlin/components.test.ts` erweitern für `PlanPreview` (Herkunft, Lizenz, Version, Module, fehlende Module; bei Prüffehler nur Grund und „Schließen“) und `ContactPicker`.

### Umsetzung

- [x] T067 [US4] `package.json`: `@haex-space/vault-sdk` auf `^6.6.0` anheben, `pnpm install`, `pnpm check`. `haextension/manifest.json`: Berechtigungen `peers` (`connect`, `*`) und `contacts` (`read`, `*`) in der Schreibweise der SDK am gepinnten Stand (research.md).
- [x] T068 [US4] `DESIGN.md`: Zeilen für `PlanPreview` und `ContactPicker`.
- [x] T069 [US4] `app/lib/plan/share.ts` neu nach T064 und contracts/share.md (`sendPlan`, `receive`, `accept`, `exportFile`, `importFile`). Die Nutzlast ist fremde Eingabe. Fehler kommen als `PeerError` mit Text für den Toast.
- [x] T070 [P] [US4] `app/components/merlin/ContactPicker.vue`: `ShadcnCommand` über `contacts.searchAsync`, Mehrfachauswahl; ohne Kontaktberechtigung der Hinweis aus contracts/share.md §4.
- [x] T071 [P] [US4] `app/components/merlin/PlanPreview.vue`: Inhalt eines `UiDrawerModal`, Aktionen „Übernehmen“ und „Nicht übernehmen“. Weicht die Lizenz eines enthaltenen Moduls von der des Plans ab, nennt die Vorschau sie je Modul (FR-049).
- [x] T072 [US4] `app/plugins/planInbox.client.ts` neu: hört nach dem Start der Vault auf `peers:channel-opened` und zeigt `PlanPreview`. Eine Rückfrage zur Version erscheint vor dem Speichern.
- [x] T073 [US4] `app/pages/plans/build.vue`: Schalter „Für meine Klasse“ (setzt `forClass`; nur dann erscheinen „Weitergeben“ und „Als Datei speichern“, FR-019), Aktion „Weitergeben“ mit `ContactPicker` und Status je Empfänger, „Als Datei speichern“. In `app/pages/plans/index.vue` „Aus Datei übernehmen“ (Herkunft „Absender unbekannt“).
- [x] T074 [US4] Texte dieser Phase in `app/i18n/locales/de.json` und `en.json`.

**Checkpoint**: Ein Klassenplan erreicht einen Kontakt mit bestätigtem Absender. Eine Datei kommt mit „Absender unbekannt“ an.

---

## Phase 7: Nutzergeschichte 5 — Fortschritt je Fertigkeit (P5)

**Ziel**: Übersicht der Sterne je Fertigkeit über alle Pläne.

**Prüfbar**: quickstart.md B6. Eine in Plan A erledigte Station ist in Plan B erledigt (SC-009).

- [x] T075 [P] [US5] Test `app/lib/plan/route.test.ts` erweitern: Zwei Pläne mit demselben Modul zeigen nach einem Abschluss beide die Station erledigt (SC-009). Test `components.test.ts` für `SkillList` (Sterne, „Auffrischen“ als neutrales Badge, nie ein Mangel).
- [x] T076 [US5] `DESIGN.md`: Zeile `SkillList`.
- [x] T077 [US5] `app/components/merlin/SkillList.vue`: Fertigkeiten nach Thema, `StarRating compact`, „Auffrischen“.
- [x] T078 [US5] `app/pages/progress.vue` neu (Layout `default`), erreichbar von der Route; Texte in `de.json`/`en.json`.

**Checkpoint**: Alle Nutzergeschichten für sich prüfbar.

---

## Phase 8: Abschluss und übergreifende Prüfungen

- [x] T079 [P] Test `tests/perf/route.perf.test.ts` neu: `route()` mit 12 Etappen, 200 Modulen und 5000 Versuchen unter 50 ms (plan.md, Performance Goals).
- [x] T080 [P] `pnpm check`, `pnpm content:verify`, `pnpm build` grün; `.code-checks/check.py` ohne Befund (Dateigröße, Agenten-Verweise).
- [ ] T081 quickstart.md B1 bis B8 im Vault durchgehen; Befunde als Aufgaben nachtragen. Am Bild prüfen, ob der Sachsen-Plan mit fünf leeren Etappen nach unfertiger App aussieht (plan.md, Risiken).
- [ ] T082 quickstart.md C1 bis C5 mit zwei Vaults durchgehen.
- [x] T083 [P] `graphify` für Merlin aufbauen oder nachführen, wenn `graphify-out/` existiert; `DESIGN.md` „Stand“ abschließend nachführen.

### Von Menschen

- [ ] T084 Die Merksätze (`role: "rule"`) und den Sachsen-Plan lesen und freigeben, dabei auf Zierwerk ohne Bezug zur Sache achten (FR-033); Lehrplanbezug (`curriculumRef`) gegen den amtlichen Lehrplan prüfen.

---

## Dependencies & Execution Order

### Phasen

- **Setup (Phase 1)**: keine Abhängigkeit.
- **Grundlage (Phase 2)**: nach Phase 1; blockiert alle Geschichten.
- **US1 (Phase 3)**: nach Phase 2. MVP.
- **US2 (Phase 4)**: nach Phase 2. Für die Route mit Datum braucht es `route.ts` aus US1 (T041) und `TodayCard` (T037).
- **US3 (Phase 5)**: nach US1, weil `compose.ts`, `CheckResult` und `RouteMap` aus US1 stammen.
- **US4 (Phase 6)**: nach Phase 2 und `plans/index.vue` (T043). Für „Weitergeben“ braucht es `plans/build.vue` (T057).
- **US5 (Phase 7)**: nach Phase 2. `SkillList` ist unabhängig; der Test T075 nutzt `route.ts` (T041).
- **Abschluss (Phase 8)**: nach den gewünschten Geschichten.

### Innerhalb der Grundlage

T013 → T016 → T017. T014 und T015 laufen parallel zu T013. T020 → T021. T023 → T024 → T025. T019 nach T013.

### Innerhalb einer Geschichte

Tests zuerst, dann `DESIGN.md`, dann Bausteine, dann Logik und Seiten, dann Texte.

## Parallel Example: Grundlage

```text
T003 schema.test.ts   T004 curriculum.test.ts   T005 graph.test.ts
T006 index.test.ts    T007 modules.test.ts      T008 rules.test.ts
T009 repetition.test.ts   T010 schema/migration tests   T011 storage.test.ts   T012 vaultStorage.test.ts
danach: T014 curriculum.ts | T015 graph.ts | T020 vocabulary | T022 repetition.ts parallel zu T013 schema.ts
```

## Parallel Example: User Story 1

```text
T026 route.test.ts | T027 compose.test.ts | T028 flow.test.ts | T029 components.test.ts | T030 layouts.test.ts
nach T031 DESIGN.md: T032 OriginBadge | T033 RouteStation | T035 StageList | T036 PlanCard | T037 TodayCard | T038 DailyGoalPicker/SessionEnd | T039 layout
danach: T046 check/[stage].vue | T047 repetition.vue
```

## Parallel Example: User Story 4

```text
T064 share.test.ts | T065 manifest.test.ts | T066 components.test.ts
nach T069: T070 ContactPicker | T071 PlanPreview
```

## Implementation Strategy

### MVP zuerst

1. Phase 1 und Phase 2: Grundlage. Der Lernstand aus 001 bleibt lesbar (SC-008).
2. Phase 3: Route mit dem Sachsen-Plan. Halt: quickstart.md B1, B2, B7 im Vault.
3. Vorführen. Ab hier hat Merlin einen vorgegebenen Weg.

### Schrittweise

- US2 (eigener Plan mit Datum) macht Merlin für die nächste Klassenarbeit nützlich.
- US3 (Sprungtest) nimmt dem Weg das Pflichtgefühl.
- US4 (Klassenplan) hängt an den Kanälen von haex-vault (Spec 057) und kommt bewusst spät.
- US5 (Fortschritt) ist klein und kann jederzeit nach Phase 2 kommen.

Jede Geschichte endet mit grünem `pnpm check` und einem Commit; der Weg nach `main` geht über einen Pull Request.
