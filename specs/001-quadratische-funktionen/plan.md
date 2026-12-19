# Implementation Plan: Merlin, Fundament und Thema „Quadratische Funktionen“

**Branch**: `001-quadratische-funktionen` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-quadratische-funktionen/spec.md`

## Summary

Merlin ist eine Lernapp als haextension für haex-vault. Feature 001 liefert das Fundament und das erste Thema „Quadratische Funktionen“ in sieben Stoffgebieten: Einheiten aus sechs Phasen, Lösungswege Zeile für Zeile mit deterministischer Prüfung, Lernstand als bis zu fünf Sterne je Stoffgebiet, zeitversetzte Wiederholung mit neuen Varianten, Themen-Check, Tagesziel mit Ende, Merlin als dezenter Begleiter.

Technischer Ansatz (Begründungen in [research.md](research.md)):

- **Nuxt 4, statisch, `ssr: false`**, haex-ui als Basis, wie `haexmas`. Läuft nur im Vault, ohne Berechtigungen, offline.
- **Eigener exakter Prüfer** für den engen Bereich des Themas statt einer Computer-Algebra-Bibliothek (R1). Er urteilt über Antworten und jede Zeile eines Weges, erkennt typische Fehler aus erzeugten Fehlzeilen und kennt keinen Sprachmodell-Einfluss.
- **Lernstand nur anhängend**: Versuche mit eigener ID, Stern-Vergaben mit deterministischem Schlüssel, alles andere wird berechnet (R2). Der Vault-Abgleich verliert so keinen Versuch.
- **Inhalte als geprüfte Daten** im Repository mit Freigabe-Tor `content:verify` (R3). Die Oberfläche kennt keinen Inhalt.
- **Formeldarstellung und -eingabe** aus `haex-notes` in ein gemeinsames Paket herausgelöst (Entscheidung des Nutzers), der Term-Baum für den Prüfer ist neu.

## Technical Context

**Language/Version**: TypeScript (`strict`), Vue 3 / Nuxt 4. Node und pnpm aus der Nix-Umgebung (`flake.nix`).

**Primary Dependencies**: `@haex-space/ui` ^0.4.0 (Layer), `@haex-space/vault-sdk` ^6.4 (Datenbank, Migrationen), `drizzle-orm` 0.45.1, `pinia`, `@nuxtjs/i18n`, `@nuxtjs/color-mode`, `@lucide/vue`, `mathjax-full` 3.2, `three` (3D-Merlin, FR-045; MIT, nur für die Figur, nachgeladen).2 (über das gemeinsame Formelpaket). Eine Laufzeit-Prüfbibliothek für die Inhaltsformate (Zod oder gleichwertig) wird im Schritt S2 gewählt, mit Nachweis, dass sie offline und ohne Netz arbeitet.

**Storage**: Vault-Datenbank (SQLite über die SDK) für den Lernstand, gebündelte Daten für Inhalte. Keine Dateien, kein Netz.

**Testing**: `vitest`. Tests liegen in eigenen Dateien neben dem Code. Vue-Bausteine prüfen die Szenarien aus [quickstart.md](quickstart.md) im Vault.

**Target Platform**: Erweiterung im haex-vault auf Computer und Tablet, nutzbar auf dem Smartphone (Spec Assumptions).

**Project Type**: Webanwendung (Nuxt, statisch) als haextension. Eine Anwendung, kein Backend.

**Performance Goals**: Prüfung einer Zeile ohne spürbare Wartezeit (Test in `tests/perf/` mit fester Grenze, die im Schritt S1 festgelegt wird); MathJax wird erst bei der ersten Formel geladen (wie in `haex-notes`).

**Constraints**: vollständig offline (FR-019); keine Netzwerkaufrufe, keine Berechtigungen im Manifest (FR-020); keine personenbezogenen Daten; Datei höchstens 500 Zeilen; Zeit und Zufall nur als Parameter in der Logik.

**Scale/Scope**: ein Lernender je Installation; sieben Stoffgebiete, je mindestens eine Einheit mit sechs Phasen (SC-003); jeder Aufgabentyp mit mindestens 10 Varianten (SC-012). Vertiefungsaufgaben für ★4 und ★5 sind deutlich mehr Inhaltsarbeit und dürfen im ersten Release fehlen (Spec Assumptions).

## Reuse

Ergebnis des Pflicht-Hooks `speckit.reuse.plan`, unverändert übernommen.

Merlin hat noch keinen eigenen Code. Gesucht habe ich in `haextension` (Graph und Text), `haexmas`, `vault-sdk` und `haex-ui`, jeweils mit gelesenen Kandidaten.

**Reused as it is**
- `@haex-space/vault-sdk`: `getTableName`, `client.registerMigrationsAsync`, `client.initializeDatabase`, `client.database.transaction` und das Nuxt-Modul `@haex-space/vault-sdk/nuxt`. Merlin nutzt sie wie `haexmas` (`app/database/schemas/index.ts:1`, `app/stores/haexvault.ts`).
- Das Gerüst von `haexmas`: `drizzle.config.ts`, `commitlint.config.mjs`, `design-check.config.json`, `scripts/syncManifest.ts`, die Skripte `check` und `package` (`haex sign`) sowie die Nuxt-Konfiguration (`extends: ["@haex-space/ui"]`, `ssr: false`, statisches Preset). Es wird als Muster übernommen, nicht als Code gebunden.
- `mathjax-full` 3.2.2 als Abhängigkeit, wie in `haex-notes/package.json`.

**Extended**
- `haextension/apps/haex-notes/app/lib/math.ts` (139 Zeilen, MathJax setzt LaTeX zu SVG, `loadMathAsync`, `renderLatexAsync`, `paint`) und `lib/formulaNotation.ts` (337 Zeilen, `toLatex`, `fromLatex`, `MATH_SYMBOLS`, `applySymbol`, `latexOf`), jeweils mit Tests. Entscheidung des Nutzers: **als gemeinsames Paket herauslösen** (Wiederverwendung für `MathText` und `TermAnswer`).
  - Sie gewinnen: Paketgrenze, Mathe ohne Chemie nutzbar (`mhchem` optional), Export aus dem Paket.
  - Betroffen: alle Aufrufer in `haex-notes`, vor allem `components/notes/FormulaEditor.vue` und `lib/latexElement.ts`. Die Tests ziehen mit.
  - Der Aufgabe-Eintrag steht **vor** jedem Merlin-Code, der davon abhängt. Er liegt im Repository `haextension`, nicht hier.
  - Grenze: `formulaNotation` setzt nur Text in LaTeX um und liefert keinen Term-Baum für das Prüfen. Der Baum ist „New“.

**New**
- **Prüfer für Lösungswege** (FR-008, FR-026 bis FR-030, SC-010, SC-011): Parser für die Schreibweise der Schüler, Normalform, Äquivalenz von Gleichungen und Zeilen, Lösungsmengen, Fehlerarten. Ein CAS oder eine Term-Bibliothek gibt es in keinem der durchsuchten Repositories (`package.json`-Suche nach `mathjs`, `nerdamer`, `algebrite`, `compute-engine`: kein Treffer außer `mathjax`). Die Wahl einer Bibliothek oder eines eigenen Prüfers ist Gegenstand von `research.md`. Datei(en): `app/lib/checker/` (geplant, eine Verantwortung je Datei).
- **Lernstand** (Sterne, Wiederholung, Tagesziel; FR-020, FR-032, FR-033): Tabellen mit einer Spalte je einzeln änderbarem Feld, weil der Vault spaltenweise zusammenführt, Muster aus `haexmas/app/database/schemas/index.ts`. Keine Einschränkungen im SQL, Regeln in Validatoren. Datei(en): `app/database/schemas/index.ts`, `app/lib/progress/`.
- **Aufgabenvorlagen und Varianten** (FR-031): parametrisierte Aufgaben mit geprüften Lösungen. Datei(en): `app/lib/tasks/`, `app/content/`.
- **Sternregeln** und **Wiederholungsplanung** (FR-015, FR-033, FR-034): reine Funktionen mit Tests. Datei(en): `app/lib/stars/`, `app/lib/schedule/`.
- **Merlin-Bausteine** aus `DESIGN.md` §4 unter `app/components/merlin/`. Kandidaten aus `haex-notes` geprüft und nicht verwendbar: `FormulaEditor.vue` hängt an Canvas und `FormulaEdit` (`useElementEditing`), `PagesSidebar.vue` am `useNotebookStore` und an `@vue-dnd-kit`. Aus `lib/pageBackground.ts` und `lib/paperRows.ts` genügt Merlin nur ein kariertes oder liniertes Hintergrundmuster als CSS, dafür ist ein eigener kleiner Baustein einfacher als die Bindung an `PageBackground` und `TextElement`.
- **Vault-Anbindung**: `app/stores/haexvault.ts`, `app/stores/ui/index.ts` und `app/lib/sandbox/memoryStorage.ts`, mit dem Bezug zu `haexmas/app/stores/haexvault.ts` (85 Zeilen). Entscheidung des Nutzers: **von `haexmas` kopieren**. Es ist damit die dritte Kopie nach `haex-notes` und `haexmas`; die gemeinsame Herauslösung in `vault-sdk` oder `haex-ui` wird als Nachfolgearbeit festgehalten.

## UI Building Blocks

Ergebnis des Pflicht-Hooks `speckit.design.plan`, unverändert übernommen.

Das Feature hat eine Oberfläche. `DESIGN.md` und das Dokument von haex-ui (`Extends`) habe ich gelesen und die genannten Shadcn-Bausteine im Paket geprüft: alle sind vorhanden. haex-ui hat **keine Layouts**, beide Layouts sind daher neu.

**Reused as it is** (Paket `@haex-space/ui`)
- Aktionen und Flächen: `ShadcnButton` (Hauptaktion `default`, sonst `secondary`), `ShadcnCard`, `ShadcnBadge`, `ShadcnSeparator`, `ShadcnScrollArea`.
- Navigation und Auswahl: `ShadcnTabs`, `UiRadioGroupTile`, `ShadcnToggleGroup` (Papierart, Hilfstasten).
- Eingabe: `ShadcnNumberField`, `ShadcnInput`, `ShadcnSlider`, `ShadcnLabel`.
- Rückmeldung: `ShadcnAlert`, `ShadcnSonner` (technische Fehler), `ShadcnSkeleton` (Laden), `ShadcnTooltip`, `UiProgress`.
- Überlagerungen: `UiDrawerModal` (`ui/drawer/modal.vue`: Schubfach unter `md`, sonst Dialog), `ShadcnCollapsible`.
- Liste der Einheiten eines Gebiets: `UiEntityTile` (`ui/entity-tile`) mit Status-`ShadcnBadge`.
- Einstellungen (Animationen an/aus): `ShadcnSwitch` plus `ShadcnCard`. Beide fehlten in der Liste in `DESIGN.md` §4 und werden dort ergänzt.
- Kompakter Modus unter `md` und `haex-dense` kommen von haex-ui ohne eigenen Code.

**Extended** (Bausteine, die `DESIGN.md` §4 schon als Merlin-eigen aufführt; jeweils die eine Zeile, die hinzukommt)
- `TheoryStep` (`app/components/merlin/TheoryStep.vue`): Variante „gelöstes Beispiel“, deckt die Zeilen des Weges einzeln auf und nutzt `SolutionLine` nur lesend (Phase „gelöstes Beispiel“).
- `SolutionPath` (`app/components/merlin/SolutionPath.vue`): Zustand „Auswertung“. Er weist Ergebnis, Lösungsmenge, Probe und Antwortsatz als eigene Bestandteile aus (FR-030) und markiert die erste fehlerhafte Zeile; Verbessern und erneut Abgeben bleiben möglich (FR-037).
- `AreaCard` (`app/components/merlin/AreaCard.vue`): Variante „Ergebnis“ für die Auswertung des Themen-Checks (Anteil ohne Hilfe richtig, Verweis auf passende Einheit; SC-007).

**New** (nichts Vorhandenes deckt es; jeweils unter `app/components/merlin/`, mit einer neuen Zeile in `DESIGN.md` §4)
- `TodayCard`: Kopf der Übersicht mit Tagesziel und fälliger Wiederholung und einer Aktion zum Weitermachen. `AreaCard` zeigt ein Gebiet, nicht den Tag, und eine eigene Karte in der Seite verbietet `DESIGN.md`.
- `SettingsPanel`: Einstellungen (Animationen ein/aus, Voreinstellung des Tagesziels, FR-017, FR-036) aus `ShadcnSwitch` und `UiRadioGroupTile`.
- Layouts `app/layouts/default.vue` und `app/layouts/lesson.vue`, beschrieben in `DESIGN.md` §5.
- `app/assets/css/merlin.css` (Rolle `star`, Umbruchbreiten `split` und `wide`) und `app/assets/css/motion.css`, beide in `DESIGN.md` §8 als Ausnahme geführt.
- Alle übrigen Bausteine der Tabelle in `DESIGN.md` §4 sind New, weil es in haex-ui keine Entsprechung gibt: `StarRating`, `LessonPhaseBar`, `ParabolaExplorer`, `MathText`, `NumberAnswer`, `ChoiceAnswer`, `TermAnswer`, `SolutionPath`, `SolutionLine`, `SolutionPages`, `TaskSolutionTabs`, `TaskHeader`, `HintLadder`, `FeedbackNote`, `MerlinCompanion`, `Celebration`, `DailyGoalPicker`, `SessionEnd`. Gebaut werden sie über Shadcn*/Ui*; `AvatarEditor` und `ItemPicker` bleiben für Feature 003 reserviert und werden nicht gebaut.
- Eintrag in `design-check.config.json` für die Illustrationen (`app/assets/merlin/**`) und für den Goldwert in `app/assets/css/merlin.css`, jeweils mit Pfad, Regeln und Grund; sonst meldet `pnpm check:design` sie als Farbliteral.

**Rückmeldungen gegen §6 geprüft**: Erfolg (Zeile `success`, kein Toast je Antwort), falsche Antwort und falsche Eingabe (nach FR-037 verzögert, nicht lesbar sofort), Laden und leer (`ShadcnSkeleton`, ein Satz), technischer Fehler (`ShadcnSonner`) sind abgedeckt. Zerstörende Aktionen gibt es im ersten Release nicht.

**Nichts verbietet `DESIGN.md`.** Keine der sechs offenen Fragen blockiert den Plan, sie werden am ersten gebauten Entwurf entschieden und stehen als Aufgaben im Plan: Farbe einer ungültigen Zeile, Stil und Rechte der Figur, Umbruchbreiten, Wiederverwendung der Seitenliste, ob der Tab-Wechsel stört, Verzeichnisstruktur.

Die „Extended“- und „New“-Einträge schlägt der Plan in `DESIGN.md` §4 nach, **bevor** die Seiten sie benutzen (in der Grundlage, vor den Bausteinen).

## Constitution Check

*GATE: vor Phase 0, nach Phase 1 erneut geprüft.*

Die Spec-Kit-Verfassung `.specify/memory/constitution.md` ist noch die leere Vorlage und bindet nichts. Maßgeblich ist die spaex-Verfassung `.spaex/constitution.md`. Geprüft sind die Regeln, die diesen Plan berühren:

| Regel (Quelle) | Stand im Plan |
| -------------- | ------------- |
| Alle Änderungen in einem repo-lokalen Worktree, nicht im Hauptcheckout (general-coding) | Erfüllt: Arbeit im Worktree `001-quadratische-funktionen`. |
| Datei höchstens etwa 500 Zeilen; Tests in eigenen Dateien (general-coding) | Eingeplant: Prüfer, Inhalte, Lernstand in mehrere Dateien geteilt; Tests neben dem Code. Ein Skript (`scripts/check-file-size.ts`) in `pnpm check` meldet Überschreitung. |
| Prüfungen vor Übergabe: Formatter, Lint, Typen, Tests (general-coding, JS/TS) | `pnpm check` bündelt sie. Was nicht läuft (UI im Browser), steht in quickstart.md C. |
| `strict`, kein `any`, Daten an Vertrauensgrenzen prüfen (JS/TS) | Laufzeitprüfung der Inhalte beim Laden (content-format.md); Eingaben gehen durch den Parser. |
| Keine Agenten-Verweise in Commits und Artefakten (general-coding, code-checks) | Keine Mitautor-Zeile in Commits: der Check `agent-attribution` verbietet sie und hat Vorrang vor Voreinstellungen. |
| Conventional Commits; kein Squash; lokaler Merge, weil es keinen Remote gibt (git-workflow) | Eingeplant. |
| Keine Schlüssel im Repository; keine absoluten lokalen Pfade (repo-safety) | Der private Schlüssel liegt lokal und ist per `.gitignore` ausgeschlossen, den Passwortmanager befüllt der Nutzer (R7). Verträge nennen keine `/home/`-Pfade. |
| Eine Designquelle, geteilte Bausteine, `check:design` (ui-design) | `DESIGN.md` vorhanden; Plan ergänzt fehlende Zeilen **vor** den Seiten; Ausnahmen mit Pfad und Grund. |
| Vor dem Schreiben eines neuen benannten Bausteins den Graphen befragen (graphify-first-authoring) | Für Merlin gibt es noch keinen Graphen. Mit dem ersten Code wird `graphify` aufgebaut; Aufgaben nennen den Schritt. Der Reuse-Schritt hat `haextension` und `haexmas` schon durchsucht. |
| Spec-Kit-Ablauf nach `workflow.yml`, Hooks im Plan (harness-governance) | Beide Pflicht-Hooks (`reuse`, `design`) sind gelaufen, ihre Ergebnisse stehen oben unverändert. |
| Keine unnötige Abstraktion (ponytail, general-coding) | Prüfer und Lernstand sind eigene Module mit eigener Aufgabe; Gemeinsamkeiten mit `haexmas` (Anbindung) werden kopiert und als Nachfolgearbeit festgehalten, nicht vorab verallgemeinert. |

**Ergebnis**: keine Verletzung. Die Abweichungen, die der Nutzer trägt (Paket für Formelcode, Kopie der Vault-Anbindung), sind in „Reuse“ begründet.

## Project Structure

### Documentation (this feature)

```text
specs/001-quadratische-funktionen/
├── spec.md
├── plan.md              # diese Datei
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── checker.md       # Prüfer für Antworten und Lösungswege
│   └── content-format.md# Format der Inhalte und Freigabe-Tor
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
app/
├── components/merlin/       # Bausteine laut DESIGN.md §4
├── layouts/                 # default.vue, lesson.vue
├── pages/                   # index (Übersicht), unit/[id], check, settings
├── stores/                  # haexvault.ts, ui/index.ts, progress.ts, session.ts
├── database/
│   ├── schemas/index.ts     # attempts, star_awards, sessions, unit_runs, settings
│   └── migrations/
├── lib/
│   ├── checker/             # Parser, Zahlbereich, Normalform, Gleichungen, Wege, Fehlerarten
│   ├── tasks/               # Varianten erzeugen, Eigenschaften prüfen
│   ├── progress/            # Versuche, Validatoren, Abgleichschritt
│   ├── stars/               # Sternregeln
│   ├── schedule/            # Wiederholung, Tagesziel, Vorschlag der nächsten Einheit
│   └── sandbox/memoryStorage.ts
├── content/                 # Daten laut contracts/content-format.md, verified.json
├── i18n/locales/            # de, en
└── assets/
    ├── css/                 # merlin.css (Rolle star, Umbruchbreiten), motion.css
    └── merlin/              # Figur (Platzhalter, später Endfassung)
haextension/                 # manifest.json (ohne Berechtigungen), Logo
scripts/                     # content:verify, Manifest
tests/                       # Fixtures (Wege mit Fehlern, abweichende Wege), perf/
design-check.config.json
```

**Structure Decision**: Eine Nuxt-Anwendung wie `haexmas`. Reine Logik (`checker`, `tasks`, `progress`, `stars`, `schedule`) kennt weder Vue noch Vault noch Uhr noch Zufall und ist ohne Browser testbar. Der Vault kommt nur über `stores/haexvault.ts` und `database/` herein. Das Verzeichnis ist mit `DESIGN.md` (Offen, letzter Punkt) abgestimmt.

## Lieferschritte

Jeder Schritt ist ein eigener, prüfbarer Merge (Verfassung: kleine Änderungen, Review-Größe). Reihenfolge nach Abhängigkeit; Story 1 hat Vorrang (Spec).

| Schritt | Inhalt | Belegt |
| ------- | ------ | ------ |
| **S-1** (Repository `haextension`) | Formelcode aus `haex-notes` in ein gemeinsames Paket herauslösen, `haex-notes` und seine Tests umstellen, Paket veröffentlichen | Voraussetzung für S4 |
| **S0** Gerüst | Nuxt-Anwendung nach dem Muster von `haexmas`, Manifest ohne Berechtigungen (Schlüssel vom Nutzer), `memoryStorage`, `haexvault`-Store, `check`, `check:design`, Quelltext-Test für Bewegung, i18n-Prüfung | Grundlage |
| **S1** Prüfer | `app/lib/checker/` mit Zahlbereich, Parser, Normalform, Gleichungen, Wege, Fehlerarten, Kreuzprobe; Fixtures für SC-010 und SC-011; Zeitgrenze | FR-007 bis FR-009, FR-025 bis FR-030, SC-010, SC-011 |
| **S2** Inhalte | Schema, `content:verify`, `verified.json`; Aufgabentypen und Einheit „Normalparabel verschieben“ mit sechs Phasen | FR-001 bis FR-004, FR-031, SC-002, SC-012 |
| **S3** Lernstand | Datenbank, Versuche, Sternregeln ★1 bis ★3, Zeitplan, Abgleichschritt, Tests für SC-008, SC-013, SC-014 | FR-014, FR-015, FR-032 bis FR-034 |
| **S4** Bausteine und Oberfläche der Einheit | Bausteine (die Zeilen in `DESIGN.md` §4 und die Tokens und Layouts stehen aus der Grundlage), Ablauf der Einheit mit Lösungsweg, Tabs, Hilfeleiter, Platzhalterfigur; Szenarien 1, 2, 7 | Story 1 und 2, FR-035 bis FR-038 |
| **S5** Übersicht und Sitzung | Stoffgebiete mit Sternen, Tagesziel, „Für heute fertig“, fällige Wiederholung, Einstellungen | Story 3 und 5, FR-016, FR-017, SC-015 |
| **S6** Themen-Check | gemischte Runde, Auswertung je Gebiet, Verweis auf Einheiten | Story 4, FR-012, FR-013, SC-007 |
| **S7** Übrige Stoffgebiete | Einheiten für die weiteren sechs Gebiete (Inhalt, geprüft, freigegeben) | FR-005, SC-003 |
| **S8** Vertiefung ★4/★5 | Aufgabentypen für Transfer und tieferes Verständnis, Sternregeln | FR-033, FR-034 (darf ins zweite Release) |
| **S9** Figur | Endfassung mit Blender und optional Higgsfield, Prüfung und Freigabe durch den Nutzer | FR-035 |
| **S10** Szenen und Bildsystem | Fachneutraler Kern: Szenenvertrag, Uhr, Player, Bühne, Quellenmanifest, Szenengalerie (nur Entwicklung); erste Szene „Wurf wird Parabel“ mit Merlin als Akteur; Merlin als SVG-Puppe; Kontexte aus der Lebenswelt in den Einheiten (Ballsport); WASM-Probe im Vault. Entscheidung und Werkzeugwahl: `docs/research/03-visualisierung.md`, Lizenzen und offene Alternativen: `docs/research/04-werkzeuge-und-lizenzen.md`. Karten und Klang sind nicht Teil von 001 (`docs/research/05-karten-und-klang.md`). | FR-004, FR-035, FR-036, FR-039, FR-040 |
| **S11** Aufgabenkomfort | Verfahrenskasten ohne Abzug, „Graph zeichnen“ durch Antippen mit Koordinateneingabe als Alternative, Notizfläche je Aufgabe, Zahleneingabe mit Komma, Bruch und Tausendertrennung; Muster aus einer früheren Lern-App, Inhalte neu | FR-041 bis FR-044 |
| **S12** Bibliothek und Lehrplan | Region und Klassenstufe aus dem Thema in einen Lehrplan auslagern, Themenbibliothek nach Fach und Thema ordnen, Übersicht liest den Lehrplan; Kennungen und Lernstand unverändert. Voraussetzung für das zweite Thema, für Lehrpläne je Bundesland und eigene Lehrpläne | Annahme „Themenbibliothek und Lehrpläne“ |
| **S13** 3D-Merlin | Niedliche, verspielte Figur in 3D (three.js, prozedural, gleiche `Pose` wie die flache Figur), ein gemeinsamer Zeichner, flache Figur als Rückfall, Begleiter und Feier zuerst, Szenen danach; Entscheidung R6 (Nachtrag) | FR-045 |

S1, S2 und S3 sind reine Logik und laufen ohne Vault. Die Oberfläche (S4 bis S6) wird im Vault geprüft.

## Risiken

| Risiko | Folge | Gegenmaßnahme |
| ------ | ----- | ------------- |
| Szenen werden dekorativ oder lenken beim Rechnen ab | Lernwirkung sinkt (FR-004, FR-036) | Pflichtfeld `purpose` je Szene; Szenen laufen nur auf Wunsch des Schülers oder im Einstieg, nie während der Rückmeldung zu einem Rechenschritt; Endzustand bei abgeschalteter Bewegung. |
| Zahlen der Kontexte sind nicht realistisch oder nicht belegt | Schüler lernt Falsches über die Welt | Quelle je Größe im Inhalt, Prüfung durch einen Erwachsenen vor der Freigabe; Modellgrenzen werden genannt. |
| Der Stil driftet zwischen Szenen und Fächern | Wirkt zusammengewürfelt | Eine Bildsprache (DESIGN.md §10), Szenengalerie als Prüfstand, Tokens statt Farbliterale. |
| Eine Lizenz einer Grafik, Karte oder Klangdatei trägt nicht | Rechtsfrage in einem öffentlichen Repository | Manifest mit Quelle und Lizenz je Datei, Lint auf erlaubte Lizenzen, KI-Bilder nur als Vorlage. |
| Der exakte Zahlbereich reicht für einzelne Aufgaben nicht | Zeile bleibt `unverifiable` | Das Urteil „nicht prüfbar“ ist nie „falsch“ (checker.md §3); Aufgabentypen vermeiden solche Terme. |
| Prüfer erkennt gültige abweichende Wege nicht (SC-011) | Schüler sieht zu Unrecht einen Fehler | Fixtures mit abweichenden Wegen je Aufgabentyp vor jeder Freigabe; Zeilen, die nicht entscheidbar sind, werden nicht als Fehler gewertet. |
| Inhaltsaufwand für sieben Gebiete und für ★4/★5 | Verzögerung | Stufenweise Lieferung (S2, S7, S8); ein erstes Release darf nur ★1 bis ★3 liefern (Spec). |
| Zusammenführen im Vault verhält sich anders als angenommen | Lernstand uneinheitlich | Nur anhängende Daten und deterministische Schlüssel (R2); Test im Vault mit zwei Geräten (Szenario 8). |
| Manifest-Schlüssel wird nachträglich geändert | Tabellennamen ändern sich, Daten gehen verloren | Schlüsselpaar ist erzeugt (R7); der öffentliche Schlüssel bleibt, wie er ist. |
| Schreibfehler in den privaten Aufzeichnungen (Spec Assumptions) | falsche Inhalte | Stelle (1) ist entschieden (D < 0); der Autor klärt (2) und (3) vor der Freigabe der betroffenen Einheiten. |
| Aufgabe und Lösung als Tabs verleiten zum Hin- und Herspringen | Überlastung (Forschung §5) | `TaskHeader` auf jeder Lösungsseite; Entscheidung am ersten Entwurf (DESIGN.md Offen). |
| Rechte an KI-erzeugten Figurgrafiken unklar | Rechtsrisiko | Entscheidung des Nutzers vor der Freigabe (S9); Platzhalterfigur bis dahin. |
| Inhalte hängen an Region und Klassenstufe (Pfad `mathematik/sachsen/klasse-9`, `Topic.region`, `Topic.grade`) | Mit dem zweiten Thema und dem zweiten Bundesland wird die Umstellung teuer; Lehrpläne und eigene Lehrpläne sind verbaut | S12 vor dem zweiten Thema; Kennungen bleiben, nur Pfad und Zuordnung ändern sich; Tests für Laden und Lernstand zuerst. |
| Aufgabenkomfort aus der früheren Lern-App bringt Punkte, Ränge oder Streaks mit | Widerspruch zu FR-018 | Es werden nur Muster übernommen (FR-041 bis FR-044), keine Erfahrungspunkte, Ränge, Streaks oder Punktabzüge; Lehrbuchaufgaben und -bilder werden nicht übernommen. |
| Zeichnen per Antippen ist ohne Zeigegerät nicht bedienbar | Ausschluss von Schülern (FR-024) | Koordinaten als Zahlen eingeben als gleichwertige Alternative (FR-042). |

## Complexity Tracking

Keine Verletzung der Verfassung. Zwei bewusste Abweichungen von der kleinsten Lösung, beide vom Nutzer entschieden:

| Abweichung | Warum nötig | Einfachere Alternative und warum verworfen |
| ---------- | ----------- | ------------------------------------------ |
| Gemeinsames Paket für Formelcode (Eingriff in `haex-notes`) | keine zwei Stände derselben Darstellung und Eingabe | Kopieren: schneller, aber zwei auseinanderlaufende Stände. |
| Eigener Prüfer statt Bibliothek | belegbar exakte Urteile in einem engen Bereich | Bibliothek: bewegliche Versionen, Lizenzwechsel, keine zuverlässige Schrittprüfung (research.md R1). |

## Post-Design Constitution Check

Nach Phase 1 erneut geprüft: Verträge und Datenmodell führen keine neue Verletzung ein. Neu belegt: Der Prüfer und die Logik des Lernstands kommen ohne Uhr und Zufall aus (Parameter), Tests liegen getrennt, kein Agentenverweis in den Artefakten, keine absoluten Pfade (Suche ausgeführt, siehe Bericht). Offen und benannt: kein Graph für Merlin, keine UI-Tests im Browser, Vault-Verhalten des Abgleichs bis Szenario 8 nur angenommen.
