---

description: "Aufgabenliste für Feature 001: Merlin, Fundament und Thema „Quadratische Funktionen“"
---

# Tasks: Merlin, Fundament und Thema „Quadratische Funktionen“

**Input**: Entwurfsdokumente aus `specs/001-quadratische-funktionen/`

**Voraussetzungen**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/checker.md](contracts/checker.md), [contracts/content-format.md](contracts/content-format.md), [quickstart.md](quickstart.md), [DESIGN.md](../../DESIGN.md)

**Tests**: Enthalten. Die Verfassung verlangt Tests zu Verhaltensänderungen (general-coding), und SC-002, SC-008, SC-010 bis SC-014 sind ohne Tests nicht belegbar. Tests liegen in eigenen `*.test.ts`-Dateien neben dem Code, nie in Produktionsdateien. Zeit und Zufall kommen nur als Parameter in die Logik (`now`, `seed`).

**Organisation**: Nach Nutzergeschichten (US1 bis US5), jede für sich prüfbar. Die Zuordnung zur Spec: US1 = Einheit durcharbeiten (P1), US2 = Lösungswege (P2), US3 = ganzes Thema (P3), US4 = Themen-Check (P4), US5 = zeitversetzte Wiederholung und Tagesziel (P5).

## Format: `[ID] [P?] [Story] Beschreibung mit Dateipfad`

- **[P]**: kann parallel laufen (andere Dateien, keine Abhängigkeit von unfertigen Aufgaben)
- **[Story]**: US1 bis US5, oder VIS für die Phase 9 (Szenen und Bildsystem, ein Anliegen über alle Geschichten); Setup, Grundlage und Abschluss tragen keine Marke
- Pfade sind relativ zur Wurzel dieses Repositories, außer wo „Repository haextension“ steht

## Regeln für alle Aufgaben

- Dateien bleiben unter etwa 500 Zeilen; größere Module werden geteilt (Verfassung: general-coding).
- Jede Aufgabe, die einen neuen benannten Baustein anlegt, befragt vorher den Graphen von Merlin (T012, graphify-first-authoring).
- Commits: Conventional Commits, keine Mitautor-Zeile, im Worktree, lokal ohne Squash.
- Keine Fotos, Scans oder Texte der privaten Aufzeichnungen im Repository (FR-021).

---

## Phase 1: Setup

**Zweck**: Gerüst nach dem Muster von `haexmas`; Voraussetzungen außerhalb dieses Repositories.

- [ ] T001 **Repository haextension (nicht dieses Repository):** Formelcode aus `apps/haex-notes/app/lib/math.ts` und `apps/haex-notes/app/lib/formulaNotation.ts` samt `math.test.ts` und `formulaNotation.test.ts` in ein gemeinsames Paket unter `packages/` herauslösen; `mhchem` optional machen (Mathe ohne Chemie nutzbar); `apps/haex-notes/app/components/notes/FormulaEditor.vue` und `apps/haex-notes/app/lib/latexElement.ts` auf das Paket umstellen; Tests von `haex-notes` laufen unverändert grün; Paket veröffentlichen. **Blockiert** T048 und T050. **Rückfall, falls das Paket sich verzögert:** T048 und T050 werden zunächst mit einer lokalen Kopie der beiden Dateien gebaut (Herkunft im Dateikopf) und später auf das Paket umgestellt; der Nutzer hat das Paket gewählt, der Rückfall ändert nur die Reihenfolge. Paketname und Veröffentlichung entscheidet der Nutzer dort. **Stand Phase 3:** Der Rückfall ist angewendet (lokale Kopie unter `app/lib/formula/`, nur Mathematik, Umstellung in `docs/nachfolgearbeiten.md`); T001 selbst bleibt offen.
- [x] T002 Schlüsselpaar der Erweiterung ist erzeugt (mit `haex keygen`) unter `haextension/`: `public.key` gehört ins Repository, `private.key` liegt dort lokal und ist über `.gitignore` ausgeschlossen (`private.key`, `*.key`, `!public.key`), nie einchecken. **Nutzer:** den privaten Schlüssel in den Passwortmanager des Vaults ablegen und, wenn das geschehen ist, die lokale Datei löschen oder dort lassen, wie es ihm passt. Der öffentliche Schlüssel legt die Tabellennamen fest und ändert sich nicht mehr (research.md R7);.
- [x] T003 Nuxt-Anwendung anlegen nach dem Muster von `haexmas`: `package.json` (Skripte `dev`, `build` mit statischem Preset, `check` = Lint + `nuxt typecheck` + `check:design` + `vitest run`, `content:verify`, `package`), `nuxt.config.ts` (`extends: ["@haex-space/ui"]`, `ssr: false`, Module wie in `haexmas`, Komponentenpfad `~/components/merlin` mit `pathPrefix: false`, Kopfskript `installMemoryStorage`), `tsconfig.json` (`strict`), `eslint.config.mjs`, `commitlint.config.mjs`, `vitest.config.ts`, Paketname `merlin` (er fließt über `getTableName(publicKey, packageJson.name, …)` in alle Tabellennamen und ändert sich später nicht mehr; vor T025 vom Nutzer zu bestätigen), `drizzle.config.ts` (Schema `./app/database/schemas/index.ts`, Ausgabe `./app/database/migrations`, `strict: true`), `haextension.config.json` (eigener freier Port).
- [x] T004 `pnpm install` in der Nix-Umgebung (`nix develop`), Sperrdatei einchecken; belegen, dass `pnpm check` auf dem leeren Gerüst durchläuft (Ergebnis im Commit-Text, nicht beschönigen, wenn etwas nicht läuft).
- [x] T005 [P] `app/lib/sandbox/memoryStorage.ts` aus `haexmas/app/lib/sandbox/memoryStorage.ts` übernehmen (Herkunft im Dateikopf) und Test `app/lib/sandbox/memoryStorage.test.ts`: wo das Lesen von `localStorage` wirft, steht ein Speicher im Arbeitsspeicher an seiner Stelle.
- [x] T006 [P] `haextension/manifest.json` mit **leeren** Berechtigungen (`database`, `filesystem`, `shell`, `http` je `[]`), `publicKey` aus `haextension/public.key` (T002), `signature` leer, Name und Beschreibung auf Deutsch und Englisch (FR-020: Merlin berührt nur seine eigene Datenbank). Kein privater Schlüssel, keine absoluten Pfade (repo-safety).
- [x] T007 [P] `design-check.config.json` (`themeFile` auf das Theme von `@haex-space/ui`, `include: ["app/**"]`) mit den Ausnahmen aus DESIGN.md §8, je Eintrag Pfad, Regeln und Grund: `app/assets/merlin/**` (Illustrationen), `app/assets/css/merlin.css` (Rolle `star`, Umbruchbreiten), `app/assets/css/motion.css` (Bewegungs-Tokens), `app/**/*.test.ts` (Testdaten). **Umsetzung:** `check:design` (`@haex-space/ui` 0.4.0) meldet eine Ausnahme ohne Fund oder ohne passende Datei als Fehler, prüft nur Farben und liest nur `.vue`, `.ts`, `.css`, `.html`. Die Datei steht daher mit leerer Ausnahmenliste; jede Ausnahme kommt in den Commit, in dem ihre Datei den ersten Fund auslöst (`merlin.css` mit T032, Illustrationen und Testdaten, sobald dort ein Farbwert steht). `motion.css` braucht keine Ausnahme, weil keine Farbe darin steht.
- [x] T008 [P] Sprachdateien `app/i18n/locales/de.json` und `app/i18n/locales/en.json` als Gerüst und Test `app/i18n/locales.test.ts`: beide Dateien haben dieselben Schlüssel, und in `app/components` und `app/pages` steht kein fest eingebauter sichtbarer Text.
- [x] T009 [P] Quelltext-Test `app/lib/motionRule.test.ts` für DESIGN.md §9: meldet `animate-*`, `transition-*` und `@keyframes` in `app/**` außerhalb von `app/assets/css/motion.css` und der erlaubten Bausteine `MerlinCompanion.vue`, `Celebration.vue`, `StarRating.vue`, `LessonPhaseBar.vue`. Der Test schlägt beim Einfügen einer Probe-Datei außerhalb der Liste fehl und besteht ohne sie.
- [x] T010 `app/stores/haexvault.ts` und `app/stores/ui/index.ts` von `haexmas` übernehmen (ohne `docStorage`, ohne `~/lib/document`), mit Bezug im Dateikopf; Nachfolgearbeit „dritte Kopie in gemeinsame Stelle herauslösen“ als Eintrag in `docs/nachfolgearbeiten.md` festhalten.
- [x] T011 [P] `app/app.vue` und `app/plugins/` nach dem Muster von `haexmas` (Vault-Plugin, Farbmodus); `app/assets/css/tailwind.css` mit Import des Layers.
- [x] T012 Graphen für Merlin aufbauen (`graphify`), sobald T003 bis T011 Code enthalten, und ab den Aufgaben der Grundlage vor jedem neuen benannten Baustein abfragen (T005 und T010 sind Kopien und entstehen davor) (Verfassung: graphify-first-authoring); Ergebnis `graphify-out/` ist in `.gitignore`, falls dort nicht schon stehend.

**Checkpoint**: `pnpm check` läuft auf dem Gerüst durch; Tests T005, T008, T009 grün.

---

## Phase 2: Grundlage (blockiert alle Nutzergeschichten)

**Zweck**: Der Prüfer-Kern für Antworten, das Inhaltsschema, das Freigabe-Tor, die Datenbank des Lernstands, die Bausteine und Layouts.

### Prüfer-Kern (contracts/checker.md §1, §3, §4)

- [x] T013 [P] Zahlbereich `app/lib/checker/number.ts`: Brüche aus `bigint`, Summen `p + q·√r` mit rationalem `p`, `q` und quadratfreiem ganzem `r`; Addition, Multiplikation, Division durch Zahlen mit höchstens einer Wurzel (sonst `unverifiable`), Dezimalzahl als Bruch (`1,5 = 3/2`); Test `app/lib/checker/number.test.ts` mit Tabellenfällen (Wurzel aus 8 gleich 2√2, Gleichheit exakt, Nenner mit zwei Wurzeln ergibt `unverifiable`).
- [x] T014 Polynome und Normalform `app/lib/checker/polynomial.ts` über dem Zahlbereich in benannten Variablen (höchstens die der Aufgabe); Test `app/lib/checker/polynomial.test.ts` (Ausmultiplizieren, binomische Formeln, Zusammenfassen, Gleichheit zweier Normalformen). Abhängig von T013.
- [x] T015 [P] Parser `app/lib/checker/parse.ts` nach der Grammatik in contracts/checker.md §1 (Dezimalkomma und -punkt, `·`/`*`/Nebeneinanderstellen, `x^2`/`x²`, `√`/`sqrt`, Indizes `x₁`/`x_1`/`x1`, `S(−d | e)`, `L = {…}`); nicht lesbare Eingabe ergibt `unreadable` mit Stelle und Grund und **nie** „falsch“ (FR-008); Test `app/lib/checker/parse.test.ts`, darunter jede Schreibweise der Tabelle und mehrere nicht lesbare Eingaben.
- [x] T016 Gleichheit `app/lib/checker/equal.ts` (`equalTerms` über die Normalform) und Test `app/lib/checker/equal.test.ts`; Hilfe für die Kreuzprobe `tests/helpers/crosscheck.ts` (Auswertung an mindestens 50 zufälligen rationalen Stellen mit festem Startwert, nur für Tests); Eigenschaftstest: exakte Prüfung und Kreuzprobe liefern denselben Wahrheitswert. Abhängig von T014, T015.
- [x] T017 Typische Fehler als Schnittstelle `app/lib/checker/errors.ts`: `TypicalError { id, label, hint, produce(prevLine) → Line[] }` und Funktion, die die Eingabe mit den erzeugten Fehlzeilen vergleicht und `errorKind` liefert; kein Raten ohne Treffer (contracts/checker.md §5 Regel 5); Test `app/lib/checker/errors.test.ts`.
- [x] T018 Antwortprüfung `app/lib/checker/answer.ts` (`checkAnswer` für `number`, `choice`, `term`, `solutionSet`): äquivalente Eingaben gelten als richtig (Bruch/Dezimalzahl/Wurzel, vertauschte Lösungsreihenfolge, gleichwertige Termform); Rundungsregel vergleicht den **exakten** Wert gerundet mit der Eingabe; Urteil `correct`/`wrong`/`unreadable` mit `errorKind` und `hint`; Test `app/lib/checker/answer.test.ts`. Abhängig von T016, T017.
- [x] T019 [P] Zeitgrenze `tests/perf/checker.perf.test.ts`: Prüfung einer Zeile und einer Antwort bleibt unter einer im Test festgelegten Grenze (Wert im Test begründen; Messung, keine Schätzung): Wert und Messbasis stehen im Test, damit „ohne spürbare Wartezeit“ nachprüfbar ist. Abhängig von T018.
- [x] T020 [P] Messtest `app/lib/checker/answer.sc004.test.ts` für SC-004: ein Satz typischer Fehleingaben je Aufgabentyp (aus `typicalErrors` und eigenen Fehleingaben), mindestens 90 % bekommen einen Hinweis, der den Fehler benennt (FR-009). Abhängig von T018.

### Inhalte und Freigabe-Tor (contracts/content-format.md)

- [x] T021 [P] Schema `app/content/schema.ts` mit Typen für `Topic`, `Area`, `LearningGoal`, `Unit`, `TheoryStep`, `Context`, `TaskType`, `TypicalError`, `Task` nach data-model.md §1, mit Laufzeitprüfung beim Laden (Bibliothek für die Prüfung wählen, offline und ohne Netz nachweisen, Wahl in research.md R3 ergänzen); `Unit.phases` genau sechs in der Reihenfolge `activation`, `theory`, `workedExample`, `guidedPractice`, `freePractice`, `finalRecall` (FR-002); `TaskType.hints` genau drei Stufen (FR-010); `TaskType.aids` ∈ `none`, `calculator`; Test `app/content/schema.test.ts` (gültige und ungültige Beispiele, auch weniger als sechs Phasen).
- [x] T022 [P] Erzeugung aus Startwert `app/lib/tasks/random.ts` (kleiner Zufallsgenerator mit festem Startwert, kein `Math.random()`) und `app/lib/tasks/generate.ts` (`generate(type, seed)`, Prüfung der `properties` je Variante, entartete Werte wie unbeabsichtigtes `D = 0` oder `a = 0` werden nie geliefert, FR-031); Tests `app/lib/tasks/random.test.ts` und `app/lib/tasks/generate.test.ts` (gleicher Startwert gleiche Aufgabe; verschiedene Startwerte mindestens 10 verschiedene Varianten, SC-012).
- [x] T023 Freigabe-Tor `scripts/content-verify.ts` (Skript `pnpm content:verify`): erzeugt je Aufgabentyp mindestens 25 Varianten, prüft `properties`, löst mit `solve`, kreuzt mit der Kreuzprobe, prüft für jeden `typicalError`, dass seine Fehlzeile **nicht** gleichwertig zur richtigen ist und der Prüfer sie mit der richtigen `errorKind` erkennt; schreibt bei Erfolg den Hash der Typdefinition nach `app/content/verified.json`. Test `app/content/gate.test.ts`: eine freigegebene Einheit mit einem Aufgabentyp ohne gültigen Hash schlägt fehl (SC-002). Abhängig von T018, T021, T022.
- [x] T024 `app/content/index.ts`: lädt und prüft alle Themen, bietet nur Aufgabentypen mit gültigem Hash an (auch im Entwicklungsmodus nie ohne) und nur Einheiten mit `released: true` (im Entwicklungsmodus zusätzlich die nicht freigegebenen, sofern ihre Aufgabentypen gültig sind); Test `app/content/index.test.ts`.

### Datenbank des Lernstands (data-model.md §2)

- [x] T025 Tabelle `attempts` in `app/database/schemas/index.ts` nach dem Muster von `haexmas` (`getTableName(manifest.publicKey, packageJson.name, …)`), Spalten nach data-model.md: `id` text Primärschlüssel; `task_type_id` text; `task_seed` integer; `unit_id`, `area_id` text; `phase` text mit den Werten `guided`, `free`, `final`, `check`, `repetition`, `deepening`; `help_level` integer „0 bis 3“ (0 = ohne Hilfe); `outcome` text mit den Werten `solved`, `wrong`, `skipped`, `gave_up`; `answer_json` text, einmal geschrieben; `first_error_line` integer, null; `error_kind` text, null; `submission_no` integer ab 1 (1 = erste Abgabe der Aufgabe, höher = verbesserte Wiederabgabe nach der Auswertung; nur Abgabe 1 belegt Sterne, FR-037); `attempted_at` integer (ms). Ein Versuch ist eine Abgabe je Aufgabe, in der geführten Übung wird er beim Abschluss der Aufgabe geschrieben, nicht je Zeile. **Keine SQL-Einschränkungen (Fremdschlüssel, CHECK) außer dem Primärschlüssel**. Abhängig von T002.
- [x] T026 [P] Tabelle `star_awards` in derselben Datei: `id` text Primärschlüssel mit dem Format `<area_id>:<stern>`; `area_id` text; `star` integer „1 bis 5“; `earned_at` integer (ms); `evidence_attempt_id` text. Keine Löschfunktion und kein Leeren von `earned_at` im Code.
- [x] T027 [P] Tabellen `sessions` (`id` text Primärschlüssel; `day` text `YYYY-MM-DD`; `goal` text mit den Werten `repetition_only`, `one_unit`, `two_units`; `started_at` integer (ms); `goal_reached_at` integer (ms), null), `unit_runs` (`unit_id` text Primärschlüssel, „höchstens ein laufender Durchgang je Einheit“; `phase_index`, `step_index` integer; `draft_json` text; `updated_at` integer (ms)) und `settings` (`id` text Primärschlüssel, fest `me`; `animations_enabled` boolean; `default_daily_goal` text; `repetition_intervals_json` text, null). Keine Spalte für Name, E-Mail oder Alter (FR-020).
- [x] T028 Test `app/database/schemas/schema.test.ts`: keine Tabelle hat Fremdschlüssel oder CHECK; jedes einzeln änderbare Feld hat eine eigene Spalte; keine Spalte mit personenbezogenem Inhalt. Migration erzeugen (`pnpm drizzle-kit generate`) nach `app/database/migrations/` und Test `app/database/migrations/migration.test.ts` (Migration entspricht dem Schema). Abhängig von T025 bis T027.
- [x] T029 [P] Validatoren `app/lib/progress/validators.ts` für Versuche, Stern-Vergaben und Sitzungen (`help_level` nur 0 bis 3, `phase` und `outcome` nur aus den Listen, `star` nur 1 bis 5, Stern 4 oder 5 nur, wenn `<area>:3` vorhanden, Versuch in `phase = repetition` nur mit einem `task_seed`, der für den Typ noch nicht vorkam); Test `app/lib/progress/validators.test.ts`. Die Regeln stehen hier, nicht im SQL.
- [x] T030 Versuche und Vergaben `app/lib/progress/attempts.ts` und `app/lib/progress/starAwards.ts`: anhängendes Schreiben, Lesen, Speicher als Parameter (kein Vault im Test); `starAwards` hat **keinen** Pfad zum Löschen; Tests `app/lib/progress/attempts.test.ts`, `app/lib/progress/starAwards.test.ts` (Löschen nicht möglich, doppeltes Vergeben desselben Schlüssels fällt zusammen). Abhängig von T029.

### Gestaltung, Layouts, Bausteine der Grundlage

- [x] T031 `DESIGN.md` §4 und §5 ergänzen, **bevor** Seiten sie benutzen: neue Zeilen in der Tabelle für `TodayCard` und `SettingsPanel` (`TaskSolutionTabs`, `TaskHeader`, `SolutionPages` stehen schon), dazu die Liste der genutzten haex-ui-Bausteine um `ShadcnSwitch`, `ShadcnSeparator`, `ShadcnScrollArea`, `ShadcnToggleGroup`, `ShadcnLabel`, `UiEntityTile`; Variante „gelöstes Beispiel“ bei `TheoryStep`; Zustand „Auswertung“ bei `SolutionPath`; Variante „Ergebnis“ bei `AreaCard`; Pfade bleiben wie geplant. Keine Zahlenwerte im Dokument.
- [x] T032 [P] `app/assets/css/merlin.css`: Rolle `star` (Gold, feste Rolle, vom Nutzer nicht änderbar; Kontrast auf hellem und dunklem Grund messen und das Ergebnis im Commit nennen; Unterscheidbarkeit von `warning` prüfen) und Umbruchbreiten `split` und `wide` als benannte Tokens; Einbindung in `app/assets/css/tailwind.css`. Hier steht der Wert, nirgends sonst (DESIGN.md §2, §8).
- [x] T033 [P] `app/assets/css/motion.css`: benannte Tokens für Dauer und Easing; keine Zahl in Komponenten (DESIGN.md §6, §8).
- [x] T034 Layouts `app/layouts/default.vue` (eine Spalte, Höchstbreite von haex-ui) und `app/layouts/lesson.vue` (Kopf mit Phasenleiste und Merlin, Hauptbereich, Darstellungsbereich, Fuß; ab `split` nebeneinander, darunter übereinander mit der Darstellung zuerst; unterhalb von `md` kompakt) nach DESIGN.md §5. Bedienflächengröße folgt zusätzlich dem Eingabegerät `pointer: coarse` (DESIGN.md §5). Konkrete Breiten am ersten Bild mit Tablet und Computer festlegen und die zugehörigen `[OPEN]`-Punkte in DESIGN.md schließen.
- [x] T035 [P] Pinia-Stores `app/stores/progress.ts` (lädt Versuche und Vergaben, Sternanzeige) und `app/stores/session.ts` (aktuelle Sitzung); Tests der reinen Teile in `app/stores/progress.test.ts`.

**Checkpoint**: Prüfer-Kern, Schema, Freigabe-Tor, Datenbank und Layouts stehen; `pnpm check` grün. Die Nutzergeschichten können beginnen.

---

## Phase 3: Nutzergeschichte 1 — Eine Einheit durcharbeiten (Priorität: P1) 🎯 MVP

**Ziel**: Der Schüler arbeitet die Referenz-Einheit „Normalparabel verschieben“ mit allen sechs Phasen durch und erreicht ★1 und, soweit ohne Lösungsweg möglich, ★2.

**Prüfbar (mit den genannten Abhängigkeiten)**: Quickstart B1 und B7; automatisiert durch die Tests dieser Phase und `pnpm content:verify`.

### Tests

- [x] T036 [P] [US1] Test `app/lib/lesson/flow.test.ts`: Phasen laufen in der Reihenfolge Aktivierung, Theorie, gelöstes Beispiel, geführte Übung, freie Übung, Abschlussabruf (FR-002); die Musterlösung erscheint nicht vor dem ersten eigenen Versuch, außer der Schüler gibt ausdrücklich auf (FR-010); Hilfen als Leiter Hinweis, Teilschritt, Musterlösung; Abschlussabruf und Themen-Check ohne Hilfen (FR-012).
- [x] T037 [P] [US1] Test `app/lib/stars/rules.test.ts`: ★1 nur durch bestandenen Abschlussabruf ohne Hilfe; ★2 durch freie oder gemischte Aufgaben ohne Hilfe; sehr viele falsche, übersprungene oder nur mit Hilfen beantwortete Aufgaben erhöhen die Sternzahl nicht, kein Stern wird entzogen (SC-014, FR-033); eine verbesserte Wiederabgabe (`submission_no > 1`) belegt keinen Stern (FR-037). Test `app/lib/stars/reconcile.test.ts`: der Abgleichschritt ist idempotent und vergibt fehlende Sterne aus den Versuchen, entzieht nie.
- [x] T038 [P] [US1] Test `app/lib/parabola/model.test.ts`: Scheitelpunkt, Verschiebung, Faktor `a` (Strecken, Stauchen, Spiegeln), Nullstellen und Punkte der Parabel exakt aus den Parametern; Vorhersage-Abweichung.
- [x] T039 [P] [US1] Test `app/lib/motion/useMotion.test.ts`: Bewegung ist aus, wenn der Schalter in den Einstellungen aus ist **oder** die Systemeinstellung „Bewegung reduzieren“ gilt (FR-036, SC-016).

### Inhalte

- [x] T040 [US1] Aufgabentypen `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/01-normalparabel-verschieben/tasks.ts`: Typen für Scheitelpunkt aus `y = (x + d)² + e` mit `S(−d | e)` ablesen (in sich stimmige Notation der Aufzeichnungen; die andere Schreibweise `(x − d)² + e` mit `S(d | e)` steht als Hinweis im letzten Theorieschritt) (Zahlenfelder), Richtung der Verschiebung (Auswahl), Funktionsterm aus Verschiebung (Termeingabe), je mit Parametern und `properties` (ganzzahlige Werte bei Einstiegsaufgaben, kein unbeabsichtigtes Entarten), `aids`, drei Hilfestufen in neutraler Sprache (FR-011) und typischen Fehlern, darunter die Vorzeichenverwechslung `−d` gegen `+d` (FR-009). Eigene Formulierungen, nichts aus den Fotos (FR-021). Abhängig von T021, T022.
- [x] T041 [US1] Einheit `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/01-normalparabel-verschieben/unit.ts`: ein Lernziel, geschätzt 10 bis 15 Minuten (FR-001), sechs Phasen, ein tragender Realitätskontext für die Altersgruppe, derselbe Gedanke in einem zweiten Kontext und abstrakt, keine dekorativen Details (FR-004); Theorieschritte mit je einem Gedanken und genau einem Schritt mit der veränderbaren Darstellung samt Vorhersage (FR-003); gelöstes Beispiel; Notation wie in den Aufzeichnungen, abweichende Namen benannt (FR-006). `topic.ts` für das Thema mit dem Stoffgebiet und seinen Sternkriterien als Daten (data-model.md §1). `released` bleibt `false`, bis ein Erwachsener die Erklärungen gesehen hat.
- [x] T042 [US1] Freigabe-Tor für diese Einheit ausführen (`pnpm content:verify`), `app/content/verified.json` einchecken; Fehler sind Fehler des Inhalts und werden dort behoben, nicht im Prüfer umgangen (SC-002, SC-012).

### Logik

- [x] T043 [P] [US1] `app/lib/lesson/flow.ts`: reiner Ablauf der Phasen, Hilfeleiter und Freigabe der Musterlösung nach den Regeln aus T036. Abhängig von T036.
- [x] T044 [P] [US1] `app/lib/stars/rules.ts` (Kriterien aus `Area.starCriteria`, ★1 und ★2) und `app/lib/stars/reconcile.ts` (idempotent, vergibt über `starAwards`, entzieht nie). Abhängig von T037, T030.
- [x] T045 [P] [US1] `app/lib/parabola/model.ts` (Berechnung der Darstellung und der Vorhersage-Abweichung). Abhängig von T038.
- [x] T046 [P] [US1] `app/composables/useMotion.ts` (Schalter und Systemeinstellung) und `app/lib/motion/useMotion.ts` für die reine Entscheidung. Abhängig von T039.
- [x] T047 [US1] `app/lib/progress/unitRuns.ts`: begonnenen Durchgang sichern und fortsetzen (FR-014), Test `app/lib/progress/unitRuns.test.ts` (Unterbrechen und Wiederaufnehmen mitten in der geführten Übung, `draft_json` bleibt erhalten).

### Bausteine und Oberfläche

- [x] T048 [P] [US1] `app/components/merlin/MathText.vue`: Zeile und Block, nutzt das gemeinsame Formelpaket aus T001; sprechbarer Text für Hilfstechnik (DESIGN.md §4). **Abhängig von T001** (oder dem Rückfall dort: lokale Kopie).
- [x] T049 [P] [US1] `app/components/merlin/NumberAnswer.vue` (`ShadcnNumberField`; nicht lesbarer Wert als Eingabeproblem am Feld, nicht als falsche Antwort, DESIGN.md §6) und `app/components/merlin/ChoiceAnswer.vue` (`UiRadioGroupTile`).
- [x] T050 [P] [US1] `app/components/merlin/TermAnswer.vue`: freie Termeingabe mit Hilfstasten für Potenz, Wurzel und Bruch neben dem Feld, auch mit normaler Tastatur bedienbar (FR-024), Vorschau des **gelesenen** Terms in `MathText`; die Eingabe geht durch denselben Parser wie der Prüfer (`app/lib/checker/parse.ts`). **Abhängig von T048** und damit von T001 (oder dem Rückfall dort).
- [x] T051 [P] [US1] `app/components/merlin/StarRating.vue`: Varianten `compact` und `detail`; erreichte Sterne in der Rolle `star`, offene als Kontur in `muted`; Sterne 4 und 5 als Gruppe „Vertiefung“ erst ab drei Sternen; fehlende Sterne nie als Rückstand; ein neuer Stern animiert einmal über die Tokens aus `motion.css` und nur, wenn Bewegung erlaubt ist (FR-033, FR-034, DESIGN.md §4).
- [x] T052 [P] [US1] `app/components/merlin/LessonPhaseBar.vue` (benannte Phasen im Stil von `UiProgress`, rein anzeigend), `app/components/merlin/TheoryStep.vue` (Text, Text mit Darstellung, Variante „gelöstes Beispiel“ deckt Zeilen einzeln auf).
- [x] T053 [P] [US1] `app/components/merlin/ParabolaExplorer.vue`: erst Vorhersage, dann Regler (`ShadcnSlider`, `ShadcnNumberField`), danach Abweichung; Linien und Punkte in `chart-1` bis `chart-5`; ohne Bewegung bedienbar. Abhängig von T045.
- [x] T054 [P] [US1] `app/components/merlin/HintLadder.vue` (drei Stufen als `ShadcnCollapsible`, Musterlösung erst nach einem Versuch oder ausdrücklichem Aufgeben, FR-010) und `app/components/merlin/FeedbackNote.vue` (auf `ShadcnAlert`, nennt Stelle und Fehlerart, neutral, lobt Vorgehen statt Person, nicht schließbar, FR-009, FR-011).
- [x] T055 [US1] Platzhalterfigur `app/assets/merlin/` (einfache Vektorfigur, Zustände ruhig, freut sich, überlegt, hilft; eigene Farben nur dort, Ausnahme aus T007) und `app/components/merlin/MerlinCompanion.vue` (reagiert kurz, verdeckt nie Aufgabe oder Darstellung; ohne Bewegung wechselt nur das Standbild) sowie `app/components/merlin/Celebration.vue` (kurz, überspringbar, ohne Bewegung nur das Ergebnis). Merlins Texte in `app/i18n/locales/` in Merlins Stimme, Mathematik bleibt neutral (FR-035).
- [x] T056 [US1] Seite `app/pages/unit/[id].vue` im Layout `lesson`: führt durch die sechs Phasen über `app/lib/lesson/flow.ts`, schreibt Versuche über `app/lib/progress/attempts.ts` und Vergaben über `reconcile`, zeigt `Celebration` bei neuem Stern oder geschaffter Einheit. Geführte Übung: sofortige Rückmeldung je Antwort (FR-037). Abhängig von T034, T043 bis T055.
- [ ] T057 [US1] Quickstart-Szenarien B1 und B7 im Vault mit dem Schüler durchgehen: Einheit in höchstens 15 Minuten ohne Hilfe eines Erwachsenen abschließbar (SC-001), kurze Rückfrage (SC-009), mit abgeschalteten Animationen und mit „Bewegung reduzieren“ keine dekorative Animation (SC-016). Beobachtungen im Checklisten-Eintrag festhalten.
- [ ] T058 [US1] **Freigabe Einheit 1:** Ein Erwachsener sieht die Erklärungen der Einheit „Normalparabel verschieben“ durch und setzt `released: true` per Commit, damit der Schüler sie außerhalb des Entwicklungsmodus nutzen kann.

**Checkpoint**: Die Referenz-Einheit ist von Anfang bis Ende nutzbar; ★1 wird nur durch Verstehen vergeben.

---

## Phase 4: Nutzergeschichte 2 — Lösungswege Zeile für Zeile (Priorität: P2)

**Ziel**: Der Schüler schreibt Lösungswege als Zeilen; Merlin prüft jede Zeile deterministisch, nennt die erste fehlerhafte Zeile und die Fehlerart.

**Prüfbar (mit den genannten Abhängigkeiten)**: Quickstart B2; automatisiert durch SC-010- und SC-011-Tests.

### Tests

- [x] T059 [P] [US2] Test `app/lib/checker/equation.test.ts`: lineare, quadratische und biquadratische Gleichungen werden exakt gelöst; Sonderfälle `D < 0` ergibt die leere Menge, `D = 0` eine Lösung, `p = 0`, `q = 0`, Faktor `a ≠ 1`, biquadratisch mit negativer innerer Lösung.
- [x] T060 [P] [US2] Test `app/lib/checker/path.test.ts` für die acht Regeln aus contracts/checker.md §5: Anfang gegen die Aufgabenstellung, Schritt aus Vorzeile, erste ungültige Zeile, Folgefehler, Fehlerart nur bei Treffer, Umformungsangabe, Bestandteile, `complete`; Verzweigung für `x₁` und `x₂`; ein `unverifiable`-Fall wird nie als `invalid` ausgegeben (Eigenschaftstest).
- [x] T061 [P] [US2] Fixtures `tests/fixtures/paths/` (gültige Wege, Wege mit je einem eingebauten Fehler, gültige abweichende Wege mit anderem Verfahren und zusammengefassten Schritten) und die Messtests `app/lib/checker/path.sc010.test.ts` (mindestens 90 % richtige erste fehlerhafte Zeile, SC-010) und `app/lib/checker/path.sc011.test.ts` (mindestens 95 % gültige abweichende Wege nicht als falsch gewertet, SC-011). Fehler entstehen durch Mutationen der richtigen Wege mit festem Startwert. Eigene Wege, nichts aus den privaten Fotos.
- [x] T062 [P] [US2] Test `app/lib/lesson/submission.test.ts`: Rückmeldungszeitpunkt nach Phase (FR-037): in `guided` sofort je Zeile; in `free`, `final`, `check`, `repetition`, `deepening` erst nach „Abgeben“, davor nur Lesbarkeit; nach der Auswertung kann verbessert und erneut abgegeben werden, jede Abgabe ist ein eigener Versuch mit `submission_no`, `help_level` und Phase, die Musterlösung kommt danach (FR-010).

### Logik

- [x] T063 [US2] `app/lib/checker/equation.ts`: Lösen linearer, quadratischer und biquadratischer Gleichungen exakt (Substitution), `SolutionSet`; Gleichwertigkeit einer Gleichung mit einer Unbekannten über gleiche Lösungsmengen. Abhängig von T013, T014, T059.
- [x] T064 [US2] `app/lib/checker/line.ts`: Zeilen und Umformungsangaben lesen (`| − 3`, `| : 2`, `| √`, `| ·(−1)`, Verzweigung); `app/lib/checker/path.ts` mit `checkPath` nach den Regeln aus contracts/checker.md §5; Gleichungen mit mehreren Unbekannten nur bis auf einen Faktor ungleich null und mit den Beziehungen aus `context` (contracts/checker.md §3). Abhängig von T015, T017, T063, T060.
- [x] T065 [P] [US2] `app/lib/lesson/submission.ts`: Zeitpunkt der Rückmeldung nach Phase, Abgabe, Auswertung, erneute Abgabe. Abhängig von T062.

### Inhalte

- [x] T066 [US2] Aufgabentypen für Verfahren `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/05-quadratische-gleichungen/tasks.ts` (Sonderfälle, p-q-Formel mit Diskriminante `D = (p/2)² − q`) mit Lösungswegen als Zeilen, Bestandteilen laut FR-030, typischen Fehlern je Schritt (Vorzeichen beim Auflösen einer Klammer, `D < 0` gegen `D ≤ 0`, fehlendes `±`) und drei Hilfestufen. Stelle (1) der Annahmen („Ist D ≤ 0 …“) ist entschieden: Die Einheit verwendet die mathematisch korrekte Fassung D < 0, ohne Rückfrage am Heft.
- [x] T067 [US2] Einheit `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/05-quadratische-gleichungen/unit.ts` mit sechs Phasen nach contracts/content-format.md §2, einem tragenden Realitätskontext (zum Beispiel Wurfbahn), geführter Übung mit Lücken; `released` bleibt `false`. Freigabe-Tor ausführen und `verified.json` aktualisieren (T042 gilt entsprechend). Abhängig von T064, T066.

### Bausteine und Oberfläche

- [x] T068 [P] [US2] `app/components/merlin/SolutionLine.vue`: eine Zeile mit Term oder Gleichung (Eingabe über `TermAnswer`), optionaler Umformungsangabe rechts, Prüfergebnis nach FR-037; Verzweigungen für `x₁` und `x₂` als zwei Äste. **Abhängig von T050.**
- [x] T069 [US2] `app/components/merlin/SolutionPath.vue`: Modi „geführt“ (Lücken, sofortige Zeilenbewertung) und „frei“ (bis „Abgeben“ neutral, nur Lesbarkeit) und Zustand „Auswertung“ (erste fehlerhafte Zeile markiert, Folgefehler ruhiger, Bestandteile Ansatz, Umformungen, Ergebnis, Lösungsmenge, Probe, Antwortsatz getrennt ausgewiesen, FR-030). Abhängig von T065, T068.
- [x] T070 [P] [US2] `app/components/merlin/TaskHeader.vue` (feste Aufgabenstellung mit `MathText` auf jeder Lösungsseite) und `app/components/merlin/TaskSolutionTabs.vue` (auf `ShadcnTabs`, Wechsel verliert keine Eingabe, FR-038).
- [x] T071 [P] [US2] `app/components/merlin/SolutionPages.vue`: Lösungsweg als Seiten in Heft-Optik mit Seitenliste (Computer) bzw. Blättern mit Seitenzahl (unter `md`), neue Seite anlegen, keine Zeile geht beim Blättern verloren; Hintergrundmuster kariert oder liniert als reines CSS (kein `PageBackground` aus `haex-notes`). Abhängig von T070.
- [x] T072 [US2] Einbindung in `app/pages/unit/[id].vue`: Rechenaufgaben der freien Übung, des Abschlussabrufs und der geführten Übung mit Lösungsweg zeigen `TaskSolutionTabs` mit `SolutionPages`; Aufgaben mit Zahlen- und Auswahlfeldern bleiben wie in US1. Sterne: ★2 bei Verfahrensaufgaben nur mit fehlerfreiem Lösungsweg in der **ersten** Abgabe (`app/lib/stars/rules.ts` ergänzen, Test in `rules.test.ts` ergänzen, FR-033).
- [ ] T073 [US2] Am ersten Bild beobachten, ob der Wechsel zwischen Aufgabe und Lösung in der Praxis stört (dann steht die Aufgabe auf großen Bildschirmen neben der Lösung) und das Ergebnis in DESIGN.md eintragen. Die ungültige Zeile in der Auswertung ist entschieden (`tertiary` mit Symbol, DESIGN.md §6) und wird hier nur umgesetzt und angesehen.
- [ ] T074 [US2] Quickstart-Szenario B2 im Vault durchgehen (bis „Abgeben“ keine Bewertung der Zeilen, danach erste fehlerhafte Zeile mit Fehlerart, verbessern und erneut abgeben, danach Musterlösung, Aufgabenstellung auf jeder Seite sichtbar).
- [ ] T075 [US2] **Freigabe Einheit Quadratische Gleichungen:** Ein Erwachsener sieht die Erklärungen durch (Stelle (1) ist entschieden: D < 0) und setzt `released: true` per Commit.

**Checkpoint**: Ein Lösungsweg lässt sich Zeile für Zeile schreiben und deterministisch auswerten; SC-010 und SC-011 sind belegt.

---

## Phase 5: Nutzergeschichte 3 — Das ganze Thema lernen (Priorität: P3)

**Ziel**: Übersicht über alle sieben Stoffgebiete mit Sternen, freie Reihenfolge, mindestens eine Einheit je Gebiet mit sechs Phasen; Vertiefung für ★4 und ★5 darf ins zweite Release.

**Prüfbar (mit den genannten Abhängigkeiten)**: Quickstart B3; Test `app/content/coverage.test.ts`.

### Tests

- [ ] T076 [P] [US3] Test `app/content/coverage.test.ts`: jedes der sieben Stoffgebiete aus FR-005 hat mindestens eine Einheit mit allen sechs Phasen, jede freigegebene Einheit besteht das Freigabe-Tor (SC-003, SC-002), keine Einheit setzt eine Reihenfolge voraus.
- [ ] T077 [P] [US3] Test `app/lib/schedule/suggest.test.ts`: Vorschlag der nächsten Einheit (schwächstes Gebiet oder fällige Wiederholung, FR-016); der Vorschlag ist nur ein Vorschlag, jede Einheit bleibt wählbar. **Ersetzt durch 002 (research.md R11).**

### Inhalte (je Einheit eine Aufgabe, parallel möglich)

- [ ] T078 [P] [US3] Einheit „Strecken, Stauchen und Spiegeln mit dem Faktor a“ unter `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/02-strecken-stauchen-spiegeln/` (`unit.ts`, `tasks.ts`) mit Aufgabentypen, typischen Fehlern, drei Hilfestufen und Sternkriterien; Freigabe-Tor.
- [ ] T079 [P] [US3] Einheit „Scheitelpunktform und allgemeine Form“ unter `.../03-scheitelpunktform-allgemeine-form/`; **Autor klärt vor der Freigabe Stelle (2)** (a(x − d)² + e gegen a(x + d)² + e mit S(−d | e)); eine Notation wird einheitlich verwendet; Freigabe-Tor.
- [ ] T080 [P] [US3] Einheit „Quadratische Ergänzung“ unter `.../04-quadratische-ergaenzung/` mit Lösungswegen; **Autor klärt vor der Freigabe Stelle (3)** (Vorzeichen der y-Koordinate `−(p/2)² + q`); Freigabe-Tor.
- [ ] T081 [P] [US3] Einheit „Linearfaktorform und Satz von Vieta“ unter `.../06-linearfaktorform-vieta/`; Freigabe-Tor.
- [ ] T082 [P] [US3] Einheit „Extremwertaufgaben“ unter `.../07-extremwertaufgaben/`: Strategie in sechs Schritten; Hauptbedingung und Nebenbedingung als strukturierte Eingabefelder, Schritte ab der Zielfunktion über `checkPath` mit den Beziehungen der Aufgabe (Annahmen der Spec); Freigabe-Tor.
- [ ] T083 [US3] Ergänzung der Stoffgebiete in `topic.ts` (Titel, `order` nur zur Anzeige, `starCriteria` als Daten) und der Notationen (FR-006); fehlendes Grundlagenwissen zur Seite „a) Normalparabel“ als „vom Autor ergänzt“ kennzeichnen, nichts erfinden.

### Logik und Oberfläche

- [ ] T084 [P] [US3] `app/lib/schedule/suggest.ts` (Vorschlag der nächsten Einheit; keine Reihenfolgepflicht, keine Termine). Abhängig von T077. **Ersetzt durch 002 (research.md R11).**
- [ ] T085 [P] [US3] `app/components/merlin/AreaCard.vue`: Titel, `StarRating compact`, Zahl der Einheiten, eine Aktion zum Starten oder Weitermachen; „Auffrischen“ als neutrales `muted`-Badge; Variante „Ergebnis“ für den Themen-Check (Anteil ohne Hilfe, Verweis auf die passende Einheit, SC-007); Liste der Einheiten eines Gebiets mit `UiEntityTile`. **Ersetzt durch 002 (research.md R11).**
- [ ] T086 [US3] Seite `app/pages/index.vue` (Layout `default`, Übersicht aller Stoffgebiete mit Sternen, leer-Zustand mit einem Satz, Skeleton beim Laden) und `app/pages/area/[id].vue` (Einheiten eines Gebiets). Abhängig von T084, T085. **Ersetzt durch 002 (research.md R11).**
- [ ] T087 [US3] Quickstart-Szenario B3 durchgehen: eine Einheit außer der ersten wählen und abschließen, die Übersicht zeigt danach den Stand des Gebiets als Sterne, nicht als Prozent. **Ersetzt durch 002 (research.md R11).**
- [ ] T088 [US3] **Vertiefung ★4 und ★5 (darf in das zweite Release):** Aufgabentypen mit `kind: "deepening"` je Gebiet (Transfer in neuen Kontext, Fehlersuche in einem fremden Lösungsweg, Rückwärtsaufgaben, Verknüpfung von Gebieten), deterministisch nachrechenbar, ohne Freitext (FR-034); Sternregeln ★4 und ★5 in `app/lib/stars/rules.ts` mit Test; Gruppe „Vertiefung“ in `StarRating` freigeschaltet erst ab drei Sternen. Entfällt für das erste Release, wenn die Inhalte nicht fertig sind; dann zeigt die Oberfläche die Gruppe nicht an (Spec Assumptions).
- [ ] T089 [US3] **Inhaltsfreigabe:** Ein Erwachsener sieht die Erklärungen der **übrigen** Einheiten (Gebiete 2, 3, 4, 6, 7) durch und setzt `released: true` je Einheit per Commit (Spec Assumptions: Inhaltsfreigabe). Die Einheiten für Gebiet 1 und 5 geben die eigenen Freigabeaufgaben am Ende von US1 und US2 frei.

**Checkpoint**: Alle sieben Gebiete sind bearbeitbar; die Übersicht zeigt je Gebiet bis zu fünf Sterne.

---

## Phase 6: Nutzergeschichte 4 — Themen-Check (Priorität: P4)

**Ziel**: Gemischte Aufgabenrunde über mehrere Stoffgebiete ohne Hilfen, danach Auswertung je Gebiet mit Verweis auf passende Einheiten.

**Prüfbar (mit den genannten Abhängigkeiten)**: Quickstart B4.

### Tests

- [ ] T090 [P] [US4] Test `app/lib/check/compose.test.ts`: die Runde mischt Aufgaben aus mehreren Stoffgebieten, ein Teil ist ohne Rechenhilfsmittel lösbar (`aids: "none"`, FR-013), der Schüler kann Gebiete wählen, nicht bearbeitete Gebiete sind zulässig (Standortbestimmung), gleicher Startwert gleiche Runde. **Ersetzt durch 002 (research.md R11).**
- [ ] T091 [P] [US4] Test `app/lib/check/evaluate.test.ts`: Anteil der ohne Hilfe gelösten Aufgaben je Gebiet, die zwei bis drei schwächsten Gebiete, Verweis auf eine passende Einheit (SC-007). **Ersetzt durch 002 (research.md R11).**

### Umsetzung

- [ ] T092 [P] [US4] `app/lib/check/compose.ts` (Auswahl und Mischung über `generate`, Ablauf ohne Hilfen, FR-012) und `app/lib/check/evaluate.ts` (Auswertung). Abhängig von T090, T091. **Ersetzt durch 002 (research.md R11).**
- [ ] T093 [US4] Seite `app/pages/check.vue` im Layout `lesson`: Gebietsauswahl, Leerzustand „dient dann als Standortbestimmung“, Runde mit denselben Bausteinen wie die Einheiten (Lösungswege mit `TaskSolutionTabs`, Rückmeldung erst nach „Abgeben“), Auswertung mit `AreaCard` Variante „Ergebnis“; die Versuche tragen `phase = check`. Abhängig von T092, T069, T085. **Ersetzt durch 002 (research.md R11).**
- [ ] T094 [US4] Quickstart-Szenario B4 durchgehen: ein bis drei schwächste Gebiete in unter einer Minute erkennbar, von dort startet eine passende Einheit (SC-007). **Ersetzt durch 002 (research.md R11).**

---

## Phase 7: Nutzergeschichte 5 — Zeitversetzte Wiederholung und Tagesziel (Priorität: P5)

**Ziel**: Sitzungen beginnen mit drei bis fünf fälligen Aufgaben als **neue Varianten**; der Schüler wählt ein Tagesziel; bei Erreichen „Für heute fertig“, ohne Druck.

**Prüfbar (mit den genannten Abhängigkeiten)**: Quickstart B5 und B6.

### Tests

- [ ] T095 [P] [US5] Test `app/lib/schedule/repetition.test.ts` mit fester Uhr: am Folgetag (anderes Kalenderdatum in Ortszeit, nicht 24 Stunden) ist der Aufgabentyp einer abgeschlossenen Einheit fällig (SC-008); Fehler führen zu früherer, sichere Lösungen zu späterer Wiederholung; die Abstände kommen aus einer Datei und aus `settings`, nicht aus dem Code der Logik (FR-015, research.md R9). **Ersetzt durch 002 (research.md R11).**
- [ ] T096 [P] [US5] Test `app/lib/schedule/variants.test.ts`: die Wiederholung wählt einen Startwert, der für den Typ noch nicht vorkam, und liefert nie die schon gesehene Aufgabe (FR-015). **Ersetzt durch 002 (research.md R11).**
- [ ] T097 [P] [US5] Test `app/lib/schedule/session.test.ts`: Tagesziel `repetition_only`, `one_unit`, `two_units`; Voreinstellung Wiederholung (falls fällig) plus eine Einheit; bei erreichtem Ziel erscheint „Für heute fertig“ und nichts wird blockiert (FR-017, SC-015); Standardwert in `settings`: `one_unit`; sind weniger als drei Aufgaben fällig, besteht die Wiederholung aus den fälligen (auch null), ohne mit alten Aufgaben aufzufüllen; keine Benachrichtigung von Merlin aus (FR-018). **Ersetzt durch 002 (research.md R11).**
- [ ] T098 [P] [US5] Test `app/lib/stars/rules.test.ts` ergänzen: ★3 durch eine zeitversetzte Wiederholung nach mindestens einem Tag ohne Hilfe bestanden (FR-033). **Ersetzt durch 002 (research.md R11).**

### Umsetzung

- [ ] T099 [P] [US5] `app/lib/schedule/intervals.ts` (Startwerte: Folgetag, 3 bis 4 Tage, 1 bis 2 Wochen, etwa 4 Wochen als Parameter-Datei) und `app/lib/schedule/repetition.ts` (reine Funktion `(Versuche, heute) → fällige Aufgabentypen`). Abhängig von T095. **Ersetzt durch 002 (research.md R11).**
- [ ] T100 [P] [US5] `app/lib/schedule/variants.ts` (noch nicht gesehene Startwerte) und `app/lib/schedule/session.ts` (Tagesziel, erreicht oder nicht). Abhängig von T096, T097. **Ersetzt durch 002 (research.md R11).**
- [ ] T101 [P] [US5] Sternregel ★3 in `app/lib/stars/rules.ts` ergänzen. Abhängig von T098. **Ersetzt durch 002 (research.md R11).**
- [ ] T102 [US5] `app/lib/progress/sessions.ts` (Sitzungen schreiben, `goal_reached_at` einmal) mit Test `app/lib/progress/sessions.test.ts`; `app/lib/progress/settings.ts` (eine Zeile `me`) mit Test. **Ersetzt durch 002 (research.md R11).**
- [ ] T103 [P] [US5] `app/components/merlin/DailyGoalPicker.vue` (`UiDrawerModal`, drei Auswahlen in `UiRadioGroupTile`, Voreinstellung vorgewählt und mit einer Aktion übernehmbar), `app/components/merlin/SessionEnd.vue` (ruhige Karte im Fluss, kein Modal, Weitermachen bleibt möglich, keine Zähler, Serien oder Druck), `app/components/merlin/TodayCard.vue` (Tagesziel und fällige Wiederholung auf der Übersicht). **Ersetzt durch 002 (research.md R11).**
- [ ] T104 [P] [US5] `app/components/merlin/SettingsPanel.vue` (Animationen ein/aus über `ShadcnSwitch`, Voreinstellung des Tagesziels, Wiederholungsabstände anpassbar, FR-015, FR-036) und Seite `app/pages/settings.vue`.
- [ ] T105 [US5] Einbindung: `app/pages/index.vue` zeigt `TodayCard`; eine Sitzung beginnt mit drei bis fünf fälligen Aufgaben (`phase = repetition`); `app/stores/session.ts` hält das Tagesziel; `SessionEnd` erscheint beim Erreichen. Abhängig von T099 bis T104. **Ersetzt durch 002 (research.md R11).**
- [ ] T106 [US5] Quickstart-Szenarien B5 und B6 durchgehen (Einheit abschließen, am nächsten Tag beginnt die Sitzung mit fälligen Aufgaben als neue Varianten; „Für heute fertig“ als ruhige Karte, ohne Zusatzschritt weiterarbeiten). **Ersetzt durch 002 (research.md R11).**

---

## Phase 8: Abschluss und übergreifende Prüfungen

- [ ] T107 [P] Test `app/lib/progress/merge.test.ts`: zwei unabhängig entstandene Versuchsmengen (je mindestens fünf Versuche) werden vereinigt, kein Versuch fehlt, `reconcile` vergibt dieselben Sterne auf beiden Seiten, ein Stern wird nie entzogen (SC-013, SC-014, FR-032).
- [ ] T108 Quickstart-Szenario B8 mit zwei Geräten im Vault (Abgleich) durchgehen und die Annahme aus research.md R2 bestätigen oder korrigieren (Zusammenführen pro Spalte); das Ergebnis in research.md R2 festhalten.
- [ ] T109 [P] Durchsicht gegen FR-018 (Quickstart B11, SC-006): keine Serien, Leben, Herzen, Ranglisten, Vergleiche, kaufbaren Vorteile, Belohnung für bloße Teilnahme, keine Benachrichtigung von Merlin; Ergebnis als Eintrag in `specs/001-quadratische-funktionen/checklists/requirements.md`.
- [ ] T110 [P] Offline-Prüfung (Quickstart B9, SC-005): Netz trennen, alle Szenarien wiederholen; im Quelltext keine Netzwerkaufrufe von Merlin (Suche nach `fetch`, `XMLHttpRequest`, `WebSocket`, Fremd-URLs in `app/**`), Manifest ohne Berechtigungen.
- [ ] T111 [P] Geräteprüfung (Quickstart B10): Computer, Tablet mit Touch, Smartphone; Bedienflächen, Bildschirmtastatur verdeckt die aktive Zeile nicht, Aufgabe und Lösung auf dem Smartphone als Tabs; die offenen Punkte zu Umbruchbreiten in DESIGN.md schließen.
- [ ] T112 [P] Figur (Endfassung) mit Blender und, falls der Nutzer sie anbindet, Higgsfield; Ausgabeformat, Rechte an erzeugten Grafiken und Einbindung offline im Bundle entscheidet der Nutzer vorher; die Figur wirkt lebendig und sympathisch (DESIGN.md Offen); Freigabe durch den Nutzer; Platzhalter in `app/assets/merlin/` ersetzen.
- [ ] T113 [P] Dateigrößen prüfen: keine handgepflegte Quelldatei über etwa 500 Zeilen; Test oder Skript `scripts/check-file-size.ts` in `pnpm check` einbinden; Ausnahmen mit Begründung.
- [ ] T114 [P] Repository-Sicherheit: Suche nach `/home/`, `~/` und Schlüsselmaterial in allen eingecheckten Dateien (repo-safety), `git ls-files` enthält keine Fotos, Scans oder Kopien des privaten Materials (FR-021, Quickstart B12).
- [ ] T115 [P] `README.md` für Merlin nach dem Muster von `haexmas` (Start in der Nix-Umgebung, `pnpm check`, Entwicklung im Vault, Aufbau), `docs/nachfolgearbeiten.md` (Feature 002 gezieltes Üben für einen Anlass, Feature 003 Avatar-Items, gemeinsame Vault-Anbindung); keine absoluten Pfade.
- [ ] T116 Gesamtlauf: `pnpm check`, `pnpm content:verify`, Graph von Merlin aktualisieren (T012); Ergebnis und alles, was nicht lief (zum Beispiel Oberflächentests im Browser), im Übergabetext nennen, nichts verschweigen.
- [ ] T117 Entscheidungen und Annahmen aktualisieren: `DESIGN.md` („Offen“ leeren, was entschieden ist), research.md (R2 nach T108, R3 nach T021), `specs/001-quadratische-funktionen/checklists/requirements.md` (Abschlussvermerk).

---

## Phase 9: Szenen und Bildsystem (Priorität: nach US2, dient FR-004, FR-035, FR-036, FR-039, FR-040)

**Ziel**: Ein fachneutraler Kern für steuerbare Szenen (Szenenvertrag, Uhr, Player, Bühne, Quellenmanifest, Galerie) mit einer ersten Szene „Wurf wird Parabel“, in der Merlin als Akteur den Ball wirft oder schießt. Grundlage: `docs/research/03-visualisierung.md` (Abschnitte 10 und 11) und DESIGN.md §10. Marke **[VIS]**. Der Kern kennt weder Mathematik noch Merlin-Inhalte und liegt unter `app/lib/scene/` und `app/components/scene/`, damit er später wie der Formelcode in ein gemeinsames Paket herausgelöst werden kann.

**Prüfbar**: Szenenvertrag und Uhr mit Tests ohne Browser; die Wurfbahn stimmt mit der Parabel der Aufgabe überein; die Galerie `/dev/scenes` zeigt die Szene in Hell und Dunkel, mit Bewegung an und aus.

### Tests

- [x] T118 [P] [VIS] Test `app/lib/scene/contract.test.ts`: Der Szenenvertrag (Felder laut docs/research/03-visualisierung.md Abschnitt 11) wird geprüft: `purpose` ist Pflicht und nicht leer, `endState` liegt in der Zeitdomäne, Parameterbereiche sind gültig, `a11y` hat Kurzbeschreibung und Text je Schritt, alle Textschlüssel gibt es in `de` und `en`, `provenance` ist bei jedem Symbol da.
- [x] T119 [P] [VIS] Test `app/lib/scene/clock.test.ts`: Die Uhr (Abspielen, Pause, Wiederholen, Regler, Schritt vor und zurück, Tempo) ist mit festem Zeittakt ohne Browser reproduzierbar; bei abgeschalteter Bewegung springt sie auf den Endzustand und der Regler bleibt benutzbar (FR-036, SC-016).
- [x] T120 [P] [VIS] Test `app/lib/scene/throw.test.ts`: Der Zustand der Wurfszene zum Zeitpunkt `t` kommt aus der Formel; die Bahn ist die Parabel der Aufgabe (Vergleich mit `app/lib/parabola/model.ts`), Treffer und Fehlschlag gegen Ziel und Hindernis stimmen, Winkel und Geschwindigkeit werden aus derselben Formel abgeleitet; Stützpunkte aus der Hand gerechnet.

### Kern

- [x] T121 [VIS] `app/lib/scene/contract.ts` (Typen und valibot-Schema), `app/lib/scene/clock.ts` (Uhr), `app/lib/scene/throw.ts` (Wurf- und Schussmodell: Abwurfpunkt, Ziel mit Position, Höhe und Breite, Hindernis wie Mauer oder Netz); reine Funktionen, keine Abhängigkeit von Vue. Abhängig von T118 bis T120.
- [x] T122 [P] [VIS] `app/components/scene/ScenePlayer.vue` (Steuerung nach DESIGN.md §4, Tastatur, Live-Ansage der Schritte) und `app/components/scene/SceneStage.vue` (Bühne mit `viewBox`, Achsen optional, Textalternative). Abhängig von T121.
- [x] T123 [P] [VIS] `app/components/merlin/MerlinPuppet.vue` und `app/lib/scene/puppet.ts`: Merlin aus benannten SVG-Gruppen (Hut, Bart, Robe, Arme, Beine, Stab) mit Posen (steht, wirft, schießt, zeigt, freut sich, überlegt); die Pose ist eine Funktion von Zeit und Zustand; erste Fassung aus einfachen Formen, die Kunst ist austauschbar, solange die Gruppen so heißen; eigene Farben nur laut Ausnahme in DESIGN.md §8 (Eintrag in `design-check.config.json`).
- [x] T124 [VIS] `app/components/scene/ThrowScene.vue`: Szene „Wurf wird Parabel“: Merlin wirft oder schießt den Ball, die Bahn wächst als Parabel, Ziel und Hindernis, Regler für Zeit; Parameter Abwurfhöhe, höchster Punkt, Entfernung (in der Sprache der Mathematik-Einheiten), dazu Anzeige von Winkel und Geschwindigkeit; `purpose` und Textalternative; erster Kontext Ballsport mit echten Maßen **und Quelle** (Maße vorher an der Regelquelle prüfen). Abhängig von T121 bis T123.
- [x] T125 [P] [VIS] `app/pages/dev/scenes.vue` (nur im Entwicklungsmodus, sonst leer): Szenengalerie mit jeder Szene und Pose in Hell und Dunkel, Bewegung an und aus, Tablet- und Handybreite, Regler. Abhängig von T124.

### Inhalte und Prüfung

- [x] T126 [VIS] Inhaltsformat: `Context` und `TheoryStep` bekommen ein optionales `scene` (Verweis auf eine Szene mit Parametern, Schema in `app/content/schema.ts`), das Freigabe-Tor prüft, dass die Szene existiert und ihre Parameter in den Bereichen liegen und dass die Größen eines Kontexts eine `source` haben; `UnitIntro` und `TheoryStep` zeigen die Szene. `contracts/content-format.md` nachziehen. Abhängig von T121.
- [x] T127 [P] [VIS] Quellenmanifest `app/assets/scenes/manifest.json` (Symbol, Quelle, Autor, Lizenz, Alternativtext) mit Test, der nur erlaubte Lizenzen zulässt (CC0, gemeinfrei, MIT, ISC, BSD, CC BY) und Pflichtfelder verlangt.
- [x] T128 [P] [VIS] Prüfregel (Quelltext-Test) für `app/components/scene/**` und `app/lib/scene/**`: Bewegung nur über die Tokens aus `motion.css`, keine Farbliterale, keine Palettenklassen; Größenlimit für Szenendateien. Eintrag in DESIGN.md §9.
- [x] T129 [P] [VIS] WASM-Probe `app/pages/dev/wasm.vue` (nur im Entwicklungsmodus): lädt ein winziges WebAssembly-Modul, startet einen Worker und meldet Erfolg oder Grund des Scheiterns, damit der Nutzer im Vault sieht, ob WASM dort läuft.
- [x] T130 [VIS] Die Einheiten „Normalparabel verschieben“ und „Quadratische Gleichungen lösen“ bekommen Kontexte aus der Lebenswelt (Ballsport) mit echten, belegten Größen und der Szene aus T124 im Einstieg; Aufgabentypen, Hashes und `verified.json` neu; Freigabe-Tor und Prüfer bleiben die Grundlage (FR-004, FR-039). Abhängig von T124, T126; die Zahlen und die Texte liest vor der Freigabe ein Erwachsener. **Erledigt**: Einheit 5 trägt den Freistoß (Szene „throw“, Ansicht `freekick`, Zahlen in `kick.ts`, Test `unit.scene.test.ts` vergleicht Text und Szene); Einheit 1 nutzt die Szene bewusst nicht (die Wurfparabel öffnet nach unten, die Normalparabel nach oben) und bekommt stattdessen eine Mulde im Skatepark mit Maßstab und als „angenommen“ gekennzeichneten Maßen (`skatepark.ts`). Die Wurfszene kommt in Einheit 1 erst mit der Spiegelung (Einheit mit dem Faktor a) wieder.
- [x] T131 [VIS] **Anwendungsfrage** am Ende jeder Einheit (FR-039): eine Frage, die zeigt, was man mit dem Gelernten in der Umgebung anfangen kann; Format im Inhaltsvertrag, Anzeige im Abschlussbild (`ApplicationQuestion`, Feld `application` im Inhaltsformat). Abhängig von T130. Dazu die Dev-Seite `/dev/units`, die Einstieg, Szenen und Anwendungsfrage jeder Einheit ohne Vault zeigt.

### Von Menschen

- [ ] T132 [VIS] Szene und Merlin-Puppe im Vault ansehen (Tablet und Handy), Stil beurteilen; Entscheidung zur Endfassung der Figur (Entwurf mit Blender oder Higgsfield, Zeichnung in Inkscape), Rechte und Abgrenzung zu geschützten Filmfiguren (ersetzt die offene Frage in T112). Higgsfield anbinden, wenn Entwürfe gebraucht werden.

**Checkpoint**: Die Wurfszene läuft mit Merlin als Akteur, ist über den Regler steuerbar, hat ohne Bewegung einen aussagekräftigen Endzustand, und ihre Zahlen stimmen mit dem Modell der Aufgabe überein.

---

## Phase 10: Aufgabenkomfort (Marke [CMF]; Priorität: nach Phase 9, dient FR-041 bis FR-044)

**Ziel**: Vier Muster aus einer früheren Lern-App zu linearen Funktionen, neu und im Stil von Merlin gebaut: Verfahrenskasten ohne Abzug, „Graph zeichnen“ durch Antippen, Notizfläche je Aufgabe und Zahleneingabe mit den üblichen Schreibweisen. Keine Erfahrungspunkte, Ränge, Streaks oder Punktabzüge (FR-018); keine Lehrbuchaufgaben oder -bilder.

**Prüfbar**: Ein Aufgabentyp mit Verfahrenskasten zeigt ihn, ohne die Hilfeleiter oder einen Versuch zu verändern; ein „Graph zeichnen“-Versuch wird gegen das Modell geprüft und lässt sich auch mit Zahlen eingeben; die Notizfläche überlebt Zurückgehen und Neustart; `3/4`, `0,75`, `−3` und `1 000,5` werden als dieselben Zahlen gelesen wie ihre Normalform.

### Tests

- [ ] T133 [P] [CMF] Test `app/content/schema.test.ts` und `app/lib/lesson/procedure.test.ts`: Ein Aufgabentyp darf ein `procedure` haben (`title`, `steps` mit mindestens einem Schritt, `example` als Zeilen mit Umformungsangabe); das Freigabe-Tor rechnet das Beispiel mit dem Prüfer nach, und ein Beispiel, das das Ergebnis der gestellten Aufgabe enthält, wird abgelehnt (FR-041).
- [ ] T134 [P] [CMF] Test `app/lib/checker/number.test.ts` und `app/lib/checker/parse.test.ts`: Zahleneingaben mit Dezimalkomma und Dezimalpunkt, Bruch `a/b` (auch mit Vorzeichen), Minuszeichen `-`, `−` und `–`, Leerzeichen und Tausendertrennung (`1 000,5`, `1.000,5`) ergeben dieselbe exakte Zahl; mehrdeutige Eingaben (`1.000` als eintausend oder Eins Komma Null Null Null) werden nach einer festen Regel gelesen und die Regel ist getestet; eine gerundete Eingabe gilt nur, wo die Aufgabe Rundung zulässt (FR-044).
- [ ] T135 [P] [CMF] Test `app/lib/checker/graph.test.ts`: Prüfung einer Punktauswahl gegen das Modell der Aufgabe: Gerade `y = mx + n` durch zwei gesetzte Punkte, Parabel durch Scheitelpunkt und einen weiteren Punkt; zu viele, zu wenige oder auf einer Linie liegende Punkte; Punkte auf dem Raster mit Fangradius; Ergebnis `correct`, `wrong` oder `unverifiable`, nie „falsch“ ohne Beweis (FR-042, FR-007).
- [ ] T136 [P] [CMF] Test `app/lib/progress/sketches.test.ts`: Notizen werden als anhängende Zeilen mit Zeitstempel je Aufgabe gespeichert, die jüngste gilt, das Laden liefert sie zurück, nichts davon fließt in Sterne, Versuche oder Lernstand (FR-043, Regel R2 der Datenhaltung).

### Umsetzung

- [ ] T137 [CMF] Inhaltsformat: `procedure` am Aufgabentyp (`app/content/schema.ts`, `contracts/content-format.md`), Prüfung im Freigabe-Tor (`app/content/gate.ts`); Baustein `app/components/merlin/ProcedureBox.vue` (aufklappbar, nach DESIGN.md §4), Einbau in `TaskPractice.vue` für geführte und freie Übung, nicht für Abschlussabruf und Themen-Check; Zeile in DESIGN.md. Abhängig von T133.
- [ ] T138 [CMF] Zahlenparser in `app/lib/checker/number.ts` und `app/lib/checker/parse.ts` ergänzen, soweit T134 fehlende Fälle zeigt; Eingabefeld `NumberAnswer.vue` zeigt, was gelesen wurde. Abhängig von T134.
- [ ] T139 [CMF] `app/lib/checker/graph.ts` (Prüfung gegen das Modell) und Baustein `app/components/merlin/GraphPlot.vue` (Antippen mit Fangradius, Punkte verschieben und entfernen, Eingabe der Koordinaten als Zahlen als gleichwertige Alternative, Tastaturbedienung, Textalternative); Aufgabentyp-Art `graph` im Schema und im Freigabe-Tor; DESIGN.md. Abhängig von T135.
- [ ] T140 [CMF] Notizfläche: Tabelle `sketches` (anhängend, `task_key`, `strokes` als JSON, `saved_at`) in `app/lib/progress/` und im Schema der Datenbank, Baustein `app/components/merlin/SketchPad.vue` (Stift, Finger, Maus, Radierer, Löschen mit Rückfrage), Einbau in `TaskPractice.vue`; Daten nur lokal; `data-model.md` und DESIGN.md ergänzen. Abhängig von T136.

### Von Menschen

- [ ] T141 [CMF] Verfahrenskasten, Zeichnen per Antippen und Notizfläche auf Tablet und Handy im Vault ausprobieren: treffen die Finger die Punkte, stört die Notizfläche beim Tippen, ist der Kasten klein genug, um nicht zu überladen.

**Checkpoint**: Mindestens ein Aufgabentyp in Einheit 1 hat einen Verfahrenskasten, die Notizfläche ist an jeder Aufgabe, Zahlenfelder lesen die üblichen Schreibweisen; „Graph zeichnen“ ist als Art im Schema und in der Prüfung vorhanden. `pnpm check` und `content:verify` sind grün.

---

## Phase 11: Bibliothek und Lehrplan trennen (Marke [LIB]; Priorität: vor dem zweiten Thema, dient der Annahme „Themenbibliothek und Lehrpläne“)

**Ziel**: Themen, Einheiten und Aufgaben gehören zur Themenbibliothek und kennen weder Bundesland noch Klassenstufe. Ein **Lehrplan** (Datei im Inhalt) wählt Stoffgebiete oder Einheiten aus und ordnet sie für ein Bundesland, eine Schulform und eine Klassenstufe. Die Übersicht liest den Lehrplan. Eigene Lehrpläne der Schüler und weitere Lehrpläne sind spätere Features; dieser Schritt macht sie möglich.

**Prüfbar**: Das Thema „Quadratische Funktionen“ liegt in der Bibliothek ohne `region` und `grade`; ein Lehrplan „Sachsen, Gymnasium, Klasse 9“ verweist auf seine Stoffgebiete; die Übersicht sieht aus wie vorher; Kennungen von Stoffgebiet, Lernziel und Aufgabentyp sind unverändert, ein vorhandener Lernstand bleibt gültig; `verified.json` ändert sich nicht, nur weil Dateien verschoben wurden.

### Tests

- [ ] T142 [P] [LIB] Test `app/content/schema.test.ts` und `app/content/curriculum.test.ts`: `Topic` hat keine `region` und keine `grade` mehr; `Curriculum` hat `id`, `title`, `region`, `schoolType`, `grade`, `entries` (Verweise auf `areaId` oder `unitId` mit `order`) und `curriculumRef?`; ein Verweis auf ein nicht vorhandenes Stoffgebiet oder eine nicht vorhandene Einheit stoppt das Laden mit dem Namen der Datei; ein Stoffgebiet darf in mehreren Lehrplänen vorkommen. **Ersetzt durch 002 (research.md R11).**
- [ ] T143 [P] [LIB] Test `app/content/index.test.ts`: Der Lader findet Themen unter `app/content/<fach>/<thema>/` (Bibliothek) und Lehrpläne unter `app/content/lehrplaene/`; nur Aufgabentypen mit gültigem Hash und nur freigegebene Einheiten werden angeboten wie bisher (SC-002); Pfadwechsel allein ändert keinen Hash. **Ersetzt durch 002 (research.md R11).**
- [ ] T144 [P] [LIB] Test `app/lib/progress/vaultStorage.test.ts` und `app/lib/stars/stars.test.ts`: Der Lernstand eines Schülers vor der Umstellung (Versuche, Sterne, Sitzungen) wird nach der Umstellung unverändert gelesen und angezeigt; die Schlüssel `<area>:<star>`, `goalId` und Aufgabentyp-Kennungen ändern sich nicht. **Ersetzt durch 002 (research.md R11).**

### Umsetzung

- [ ] T145 [LIB] Entwurf: `specs/001-quadratische-funktionen/contracts/curriculum-format.md` (Felder, Verweise, Beispiel „Sachsen, Gymnasium, Klasse 9“, Lehrplanbezug als Metadatum mit Prüfstatus), `data-model.md` (Abschnitt Thema ohne Region und Klassenstufe, neuer Abschnitt Lehrplan), `contracts/content-format.md` (Ordnerstruktur der Bibliothek). Abhängig von T142 bis T144. **Ersetzt durch 002 (research.md R11).**
- [ ] T146 [LIB] Umsetzung: `app/content/schema.ts` (`Topic` ohne `region` und `grade`, neues `Curriculum`), `app/content/index.ts` (Bibliothek und Lehrpläne laden), Dateien von `app/content/mathematik/sachsen/klasse-9/quadratische-funktionen/` nach `app/content/mathematik/quadratische-funktionen/` verschieben (`git mv`, kleine Commits), neue Datei `app/content/lehrplaene/sachsen-gymnasium-klasse-9.ts`; `scripts/verify.ts` und `scripts/content-verify.ts` anpassen; `content:verify` ausführen und prüfen, dass `verified.json` bis auf die Pfade unverändert ist. Abhängig von T145. **Ersetzt durch 002 (research.md R11).**
- [ ] T147 [LIB] Übersicht und Stores lesen den Lehrplan statt `Topic.region` und `Topic.grade` (`app/pages/index.vue` und die Stellen, die `topic.grade` benutzen); gibt es nur einen Lehrplan, wählt die Übersicht ihn ohne Auswahlfeld; Spec-Annahmen und DESIGN.md nachführen. Abhängig von T146. **Ersetzt durch 002 (research.md R11).**

### Von Menschen

- [ ] T148 [LIB] Entscheidung, wie ein Lehrplan benannt und gefunden wird (Bundesland und Klassenstufe als Auswahl, Schulform, „eigener Lehrplan“ als späterer Schritt), und wo der verifizierte Lehrplanbezug (`curriculumRef`) herkommt; danach eigene Features: Lehrpläne je Bundesland, eigene Lehrpläne, Thema „Lineare Funktionen“ (Klasse 8, Aufgaben neu geschrieben). **Ersetzt durch 002 (research.md R11).**

**Checkpoint**: Die Bibliothek enthält das Thema ohne Region und Klassenstufe, der Lehrplan „Sachsen, Gymnasium, Klasse 9“ trägt die Zuordnung, die Übersicht und der Lernstand sind unverändert. `pnpm check`, `content:verify` und `pnpm build` sind grün.

---

## Phase 12: 3D-Merlin (Marke [3DM]; Priorität: nach Phase 9, dient FR-045, FR-035, FR-036)

**Ziel**: Merlin als niedliche, verspielte 3D-Figur (three.js, prozedural), gesteuert von derselben `Pose` wie die flache Figur. Entscheidung und Gründe: `research.md` R6 (Nachtrag). Marke **[3DM]**. Die flache `MerlinPuppet` bleibt als Rückfall.

**Prüfbar**: Haltung, Bewegung im Leerlauf und Aufbau der Figur ohne Browser (Hände und Füße liegen an den Gelenken von `jointsOf`); die Galerie zeigt die Figur im Vault in allen Posen und Gesichtern, hell und dunkel, mit Bewegung an und aus.

### Tests

- [x] T149 [P] [3DM] Test `app/lib/scene3d/idle.test.ts`: Die Eigenbewegung (Atmen, Blinzeln, Wippen, Hut) ist eine reine Funktion der Zeit und ohne Browser reproduzierbar; das Blinzeln ist selten und kurz; bei `still` bleibt alles auf null.
- [x] T150 [P] [3DM] Test `app/lib/scene3d/figure.test.ts`: Die Figur hat die Gruppen aus `PUPPET_PARTS`; nach `apply(pose)` liegen Hände und Füße an den Gelenken von `jointsOf(pose)` (Toleranz einige cm); Gesicht und Stab folgen den Eigenschaften; `dispose` gibt alles frei.
- [x] T151 [P] [3DM] Test `app/lib/scene3d/sources.test.ts`: Keine Farb-Literale im Quelltext der Figur (nur Rollen `--merlin-*`), keine Netz-Adressen, `three` wird nur in `app/lib/scene3d/` geladen und dort nachgeladen (dynamischer Import), keine Quelldatei über 500 Zeilen.

### Umsetzung

- [x] T152 [3DM] Abhängigkeit `three` und `@types/three` (Entwicklung) in `package.json`; Freigabe durch den Nutzer liegt vor (2026-12-17); Lizenz MIT in `docs/research/04-werkzeuge-und-lizenzen.md` eintragen.
- [x] T153 [3DM] `app/lib/scene3d/idle.ts` (Eigenbewegung), `app/lib/scene3d/palette.ts` (Rollen `--merlin-*` aus dem Stylesheet lesen, hell und dunkel), `app/lib/scene3d/figure.ts` (Aufbau und `apply(pose, idle)`).
- [x] T154 [3DM] `app/lib/scene3d/renderer.ts`: ein gemeinsamer WebGL-Kontext, Zeichnen in die Leinwand jeder Figur per `drawImage`; meldet, ob WebGL da ist.
- [x] T155 [3DM] Baustein `app/components/merlin/MerlinFigure.vue` (3D, sonst `MerlinPuppet`; Bewegung aus: ein Bild; zeichnet nur, solange sichtbar); `MerlinCompanion` und `Celebration` nutzen ihn; `DESIGN.md` anpassen.
- [x] T156 [3DM] Galerie `app/pages/dev/scenes.vue`: Abschnitt „Merlin in 3D“ mit Wahl von Pose und Gesicht.

### Von Menschen

- [ ] T157 [3DM] 3D-Merlin im Vault ansehen (Tablet und Handy): niedlich genug, was stört, Tempo und Akku; danach Entscheidung, ob die Szenen (`ThrowScene`) die 3D-Figur bekommen (T158) und ob später ein Blender-Modell die Grundformen ersetzt.
- [ ] T158 [3DM] `ThrowScene` zeigt die 3D-Figur statt der flachen, Ball und Hand bleiben deckungsgleich (nach T157).

**Checkpoint**: Begleiter und Feier zeigen die 3D-Figur, ohne WebGL oder bei abgeschalteter Bewegung bleibt alles benutzbar. `pnpm check` ist grün.

---

## Phase 13: Ton und Bildsprache überarbeiten (Marke [TON]; Priorität: vor weiteren Einheiten, dient FR-046, FR-004, FR-035)

**Anlass** (Rückmeldung des Nutzers, 2026-12-17): Die Texte klingen steif und kompliziert („Mulde“ statt „Half Pipe“), die Diagramme tragen viel unnötigen Text, wirken überfrachtet und füllen ihren Platz schlecht. Befund an `/dev/units`: Eine Szene steht in Einheit 5 viermal untereinander, jedes Mal mit Abspielleiste, Statuszeile, zwei Reglern, vier Messwerten, Gleichungszeile, Faktenzeile und Ergebnissatz; die Figur ist klein in einer weitgehend leeren Bühne.

**Ziel**: Die Regeln stehen in `DESIGN.md` (Abschnitte 11 und 12, erledigt) und werden an den beiden vorhandenen Einheiten und der Wurfszene durchgesetzt. Marke **[TON]**. Reihenfolge: Regeln prüfbar machen, Szene aufräumen, Texte neu schreiben, Nutzer sieht es im Vault. Erst danach kommen weitere Einheiten.

**Prüfbar**: Ein Test über den Inhalt fängt verbotene Wörter und zu lange Sätze; ein Test zählt die sichtbaren Textknoten der Szene in der Standardansicht; die Galerie und `/dev/units` zeigen das Ergebnis, der Nutzer urteilt.

### Tests

- [x] T159 [P] [TON] Test `app/content/style.test.ts` (rot zuerst): Im Lesetext aller Einheiten hat kein Satz mehr als 25 Wörter (Formeln zählen als ein Wort); der Einstieg (`intro.hook`) hat höchstens zwei Sätze und höchstens 40 Wörter. **Keine Wortliste** (Nutzer: eine Half Pipe ist eine Half Pipe, eine Mulde eine Mulde; die Wortwahl prüft ein Mensch).
- [x] T160 [P] [TON] Test `app/components/scene/density.test.ts` (rot zuerst): Die Szene „Wurf“ zeigt in der Standardansicht höchstens die Textknoten „Abspielen“-Steuerung, einen Satz Ergebnis und höchstens drei Beschriftungen im Bild; Regler, Zahlen und Quelle erscheinen erst nach dem Öffnen von „Mehr Zahlen“; die Quelle erscheint dem Schüler nie.
- [x] T161 [P] [TON] Test `app/lib/scene/framing.test.ts` (rot zuerst): Der zugeschnittene Weltausschnitt jeder Ansicht lässt die Parabel mindestens zwei Drittel der Breite und die Hälfte der Höhe füllen; die Figur ist mindestens ein Viertel so hoch wie die Bühne; Teilstriche der Achsen stehen in Schritten 1, 2, 5 oder 10.

### Umsetzung

- [x] T162 [TON] `app/content/style.ts` (Satzzähler) und die Prüfung im Tor `content:verify`, damit ein Verstoß die Freigabe sperrt.
- [x] T163 [TON] (Stand 2026-12-17: Standardansicht, „Mehr Zahlen“, Quellen nur auf den Prüfseiten, Icon-Knöpfe ohne Tempo; offen bleibt der Zuschnitt in T164) `ThrowScene` aufräumen: Standardansicht nur Bühne, Abspielen und ein Ergebnissatz am Gegenstand („Tor!“); Beschriftung höchstens am Scheitelpunkt und an den Nullstellen; Regler nur, wenn die Szene als steuerbar eingebunden ist; Messwerte, Gleichung und Zahlen hinter `ShadcnCollapsible` „Mehr Zahlen“; Quelle und Modellannahmen nur auf den Prüfseiten (Nutzer: sie haben mit der Aufgabe nichts zu tun); kein Tempo, Abspielen und Pause als Icon-Knopf gleicher Größe; die doppelte Statuszeile und der Bedienhinweis entfallen (Hinweis als Symbol mit Tooltip). Texte in `app/i18n/locales/` (de, en).
- [x] T164 [TON] Weltausschnitt, Figurengröße und Achsen: `app/lib/scene/stage.ts` und die Ansichten in `app/lib/scene/throwScene.ts` auf den Inhalt zuschneiden (T161); `ParabolaExplorer` bekommt dieselben Achsenregeln und nur noch Beschriftungen am Scheitelpunkt.
- [x] T165 [TON] Szene nur einmal je Einheit: `UnitRunner` und `TheoryStep` zeigen eine Szene, die mehrere Gedanken nennen, im Bereich `visual` des Layouts `lesson` (ab `split` neben dem Text, darunter oben), nicht in jedem Gedanken; `SceneBlock` und `app/content/sceneRefs.ts` bleiben die Verbindung. `/dev/units` zeigt dieselbe Anordnung.
- [x] T166 [TON] Texte der Einheit 1 (`01-normalparabel-verschieben`) neu schreiben nach `DESIGN.md` Abschnitt 11 (zuerst das Ziel Verstehen statt Auswendiglernen, FR-047: Herkunft der Formel, Warum je Schritt, Grenze, mindestens eine Verständnisaufgabe): Einstieg, Ziele, Theorie, Beispiel (Half Pipe), Anwendungsfrage, Aufgabentexte und Rückmeldungen in `tasks.ts`. Mathematik und Kennungen bleiben unverändert; die Inhaltsprüfung (`content:verify`) bleibt grün, die Einheit braucht danach die Freigabe neu (T057).
- [x] T167 [TON] Texte der Einheit 5 (`05-quadratische-gleichungen`) ebenso (auch hier FR-047: die p-q-Formel entsteht vor den Augen des Schülers aus der quadratischen Ergänzung); der Freistoß bleibt der Aufhänger, solange er die Mathematik klarer macht, die Rechenschritte werden kürzer erzählt.
- [x] T168 [TON] Die Oberflächentexte (`app/i18n/locales/de.json`) durchgehen: Knöpfe, Hinweise, Fehlermeldungen, Szenentexte nach Abschnitt 11; englische Fassung nachziehen.
- [x] T169 [TON] `DESIGN.md` nachführen: Zeilen von `ThrowScene`, `SceneBlock`, `UnitRunner`, `ParabolaExplorer` (neue Standardansicht, „Mehr Zahlen“, „Woher die Zahlen?“, Szene im Bereich `visual`); `pnpm check` und `pnpm content:verify` grün.

### Von Menschen

- [ ] T170 [TON] Neue Texte und Bilder in `/dev/units` und in der Szenen-Galerie im Vault ansehen (Tablet und Handy): klingt es, wie man spricht; sind die Bilder ruhig und füllend; fehlt etwas Wichtiges. Auffälliges fließt als Beispiel in `DESIGN.md` Abschnitt 11.
- [x] T171 [TON] Verständnisprüfung je Einheit (FR-047): Jede Einheit hat eine Herleitung oder Entdeckung vor dem Merksatz, nennt die Grenze der Regel und enthält mindestens eine Aufgabe, die Begründen, Fehlersuchen oder einen anderen Weg verlangt. Mechanisch prüfbar ist das Vorhandensein dieser Bausteine (Test über den Inhalt, `app/content/understanding.test.ts`, rot zuerst); ob die Erklärung trägt, beurteilt der Nutzer in T170.

### Phase 14: Einstieg und Führung (FR-048, FR-049)

Anlass: Der Nutzer sah die Einheit im Vault: Sie beginnt mitten in einer Geschichte, hat keine Struktur, der dauerhafte Kopf mit Merlin und Fortschrittsbalken nimmt Platz und lenkt ab, die Schritte sind nicht anklickbar, „Zur Übersicht“ gehört in den Kopf des Fensters, und von der Half Pipe ist nichts zu sehen.

- [x] T172 [US1] Fensterkopf des Vaults: `app/lib/lesson/header.ts` (Beschreibung mit „Zur Übersicht“, Titel und den sechs Phasen als Auswahl; Ereignisse lesen), `app/composables/useWindowHeader.ts` (übergibt an `sdk.header`, leert beim Verlassen, meldet, ob der Host einen Kopf hat), Test `header.test.ts` (FR-048).
- [x] T173 [US1] Das Layout `lesson` ohne dauerhaften Kopf (nur schmale Leiste, wenn der Host keinen Kopf hat); `LessonSteps` (anklickbare Phasen) ersetzt `LessonPhaseBar`; `useUnitRun.goToPhase`; Ort in der Phase im Fuß; Merlin nur zur Begrüßung und am Ende (FR-048).
- [x] T174 [US1] Einstieg neu: `Unit.intro.lead` („Worum geht es?“), `hook` als abgesetzte Frage, „So läuft es ab“ als nummerierte Liste der sechs Schritte; Längenprüfung des `lead` in `style.ts` (FR-049).
- [x] T175 [US1] Das Bild der Geschichte: `HollowFigure` (Half Pipe, Tal im Koordinatensystem, `app/lib/scene/hollow.ts`), Inhaltsfeld `figure` an Einstieg und Kontext, `SceneBlock` zeigt es; Einheit 1 nutzt es im Einstieg und in den Kontexten (FR-049).
- [ ] T176 [US1] Im Vault ansehen (Nutzer): Kopf mit „Zur Übersicht“ und den Phasen, Einstieg mit Bild, Platz im Hauptbereich. Auffälliges fließt als Beispiel in `DESIGN.md`.
- [x] T177 [US1] Die veränderbare Darstellung der Parabel nur noch mit zwei Reglern, die sofort wirken, ohne Vorhersage davor; das Inhaltsfeld `predictionPrompt` heißt jetzt `challenge` (Aufgabe zum Ausprobieren); FR-003 angepasst (Nutzerwunsch).
- [x] T178 [US1] Die zwei Regler sitzen auf den Achsen (d waagerecht auf der x-Achse, e senkrecht auf der y-Achse), die Gleichung steht groß über dem Bild mit d und e in der Farbe ihres Reglers (Nutzerwunsch); `app/components/merlin/ParabolaExplorer.vue`.
- [x] T179 [US1] Echte Fotos statt Zeichnungen im Einstieg: Ball, Wasserstrahl und Half Pipe mit eingezeichneter Parabel, als gleich große Quadrate (`app/lib/scene/photos.ts`, `app/components/scene/ArcExamples.vue`, `app/assets/photos/`); freie Lizenzen, Bildnachweis in der App (`UnitIntro`) und in `CREDITS.md` (FR-049, Nutzerwunsch).

**Checkpoint**: Eine Einheit liest sich, als hätte sie ein netter Mensch geschrieben; ein Bild zeigt eine Sache und füllt seine Fläche; die Regeln aus `DESIGN.md` 11 und 12 sind durch Tests gehalten, die den Rückfall fangen.

---

## Abhängigkeiten und Reihenfolge

### Phasen

- **Setup (Phase 1)**: keine Abhängigkeit; T001 und T002 laufen außerhalb dieses Repositories bzw. beim Nutzer und können früh beginnen.
- **Grundlage (Phase 2)**: nach T003 bis T011; **blockiert** alle Nutzergeschichten.
- **US1 (Phase 3)**: nach Phase 2; ist das MVP. Abhängig von T001 nur für `MathText` (T048) und `TermAnswer` (T050); mit dem Rückfall in T001 (lokale Kopie) blockiert das Paket das MVP nicht.
- **US2 (Phase 4)**: nach Phase 2; nutzt die Bausteine aus US1 (`TermAnswer`, `FeedbackNote`, die Seite `unit/[id].vue`). Die Logik (T059 bis T065) ist unabhängig von US1 und kann parallel entstehen.
- **US3 (Phase 5)**: nach Phase 2; Inhalte (T078 bis T082) hängen von der Logik der Gebiete ab: T079, T080 und T082 brauchen `checkPath` (T064).
- **US4 (Phase 6)**: nach US1 und US3 (Aufgaben aus mehreren Gebieten); nutzt `SolutionPath` aus US2 für Verfahrensaufgaben.
- **US5 (Phase 7)**: nach US1; ★3 braucht den Abschluss einer Einheit.
- **Abschluss (Phase 8)**: nach den gewünschten Geschichten.
- **Szenen und Bildsystem (Phase 9)**: nach US1 (nutzt `UnitIntro`, `TheoryStep` und das Inhaltsformat); der Kern (T118 bis T123, T125, T127 bis T129) ist unabhängig von US3 bis US5. T130 und T131 ändern die Einheiten aus US1 und US2 und brauchen deren erneute Freigabe.
- **Aufgabenkomfort (Phase 10)**: nach US1 und US2 (nutzt `TaskPractice`, `NumberAnswer`, den Prüfer und die Aufgabentypen); T133 bis T136 sind voneinander unabhängig; T139 braucht `parabola/model.ts` für die Prüfung; unabhängig von Phase 9.
- **3D-Merlin (Phase 12)**: nach Phase 9 (nutzt `Pose`, `jointsOf`, `MerlinPuppet` als Rückfall); T149 bis T151 sind voneinander unabhängig; T152 vor T153; T154 vor T155; T158 erst nach T157. Unabhängig von Phase 10 und 11.
- **Ton und Bildsprache (Phase 13)**: nach Phase 9 und US1/US2 (überarbeitet deren Texte und die Wurfszene); T159 bis T161 sind voneinander unabhängig und stehen vor T162 bis T165; T163 vor T164 (Zuschnitt auf der aufgeräumten Szene), T165 nach T163; T166 und T167 nach T162; T169 zuletzt. Vor weiteren Einheiten und vor Phase 11; berührt die Einheiten wie T130 und T131, also nicht gleichzeitig mit Phase 11.
- **Bibliothek und Lehrplan (Phase 11)**: nach den Einheiten von US1 und US2 und vor dem zweiten Thema; ändert nur Pfade, Zuordnung und die Übersicht, keine Inhalte und keine Kennungen. Unabhängig von Phase 10, aber nicht gleichzeitig mit größeren Umbauten an `app/content/` (T130, T131).

### Innerhalb einer Geschichte

Tests zuerst und rot, dann die Umsetzung; Logik vor Bausteinen, Bausteine vor Seiten; `DESIGN.md` (T031) vor jedem Baustein, der dort fehlt.

### Parallele Möglichkeiten

```text
Setup:      T005, T006, T007, T008, T009, T011 gleichzeitig (andere Dateien)
Grundlage:  T013 | T015 | T021 | T022 | T026 | T027 | T029 | T032 | T033 | T035 gleichzeitig; T014, T016 bis T018 folgen auf T013 und T015
US1:        T036 bis T039 gleichzeitig; T043 bis T046 gleichzeitig; T048 bis T054 gleichzeitig
US2:        T059 bis T062 gleichzeitig; T070 und T071 gleichzeitig
US3:        T078 bis T082 gleichzeitig (je eine Einheit), T084 und T085 gleichzeitig
US5:        T095 bis T098 gleichzeitig; T099 bis T101 gleichzeitig; T103 und T104 gleichzeitig
```

---

## Umsetzungsstrategie

### MVP zuerst (US1)

1. Phase 1 und 2 abschließen (Prüfer-Kern, Schema, Freigabe-Tor, Datenbank, Layouts).
2. Phase 3: Referenz-Einheit „Normalparabel verschieben“ mit sechs Phasen und ★1/★2.
3. **Anhalten und prüfen**: Quickstart B1 mit dem Schüler (SC-001, SC-009), `pnpm check` und `pnpm content:verify` grün.
4. Danach US2, weil Lösungswege laut Nutzer das Entscheidende sind; US3 bis US5 in der Reihenfolge der Spec.

### Schrittweise Lieferung

Jede Nutzergeschichte ist ein eigener Merge mit Tests und `DESIGN.md`-Änderung; kein Merge enthält ungeprüfte Inhalte. ★4 und ★5 (T088) und die Endfassung der Figur (T112) dürfen in ein zweites Release.

### Was nur von Menschen kommt

T001 (Paket in `haextension`), T002 (privaten Schlüssel im Passwortmanager ablegen), T057, T074, T087, T094, T106, T108, T111 (Prüfung im Vault), T112 und T132 (Entscheidung zur Figur und Blick auf die Szene), T141 (Aufgabenkomfort im Vault ausprobieren), T148 (Benennung der Lehrpläne und Herkunft des Lehrplanbezugs), T079, T080, T066 (Klärung der drei Stellen in den Aufzeichnungen), T058, T075 und T089 (Freigabe der Erklärungen je Einheit).
