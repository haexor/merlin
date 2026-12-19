# Data Model: Lehrpläne und Routen

**Feature**: [spec.md](spec.md) | **Research**: [research.md](research.md)

Drei Schichten:

1. **Inhalt**: gebündelt, im Repository, beim Laden geprüft.
2. **Vault-Tabellen**: gespeichert und abgeglichen.
3. **Abgeleitet**: berechnet, nie gespeichert.

Das Datenmodell aus 001 (`specs/001-quadratische-funktionen/data-model.md`) gilt weiter, soweit hier nichts anderes steht.

## 1. Inhalt (gebündelt)

### Topic (Thema der Bibliothek), geändert

| Feld | Typ | Regel |
|---|---|---|
| `id` | Kennung | eindeutig |
| `title` | Text | |
| `subject` | Kennung | zum Beispiel `mathematik` |
| `skills` | Liste von Skill | mindestens eine; ersetzt `areas` |

Entfernt: `region` und `grade`; sie stehen jetzt im Lehrplan (übernimmt T146 aus 001).

### Skill (Fertigkeit), ersetzt Area und Lernziel

| Feld | Typ | Regel |
|---|---|---|
| `id` | Kennung | eindeutig über alle Themen; für Bestehendes die alte Kennung des Stoffgebiets (R1) |
| `title` | Text | „Du kannst …“-Form |
| `requires` | Liste von Skill-Kennungen | „kommt vorher“; jede Kennung muss existieren; der Graph ist kreisfrei (FR-003) |
| `starCriteria` | wie in 001 | unverändert übernommen |

### Unit (Modul), erweitert

| Feld | Typ | Regel |
|---|---|---|
| `skillId` | Skill-Kennung | ersetzt `goalId`; genau eine Fertigkeit je Modul (FR-001) |
| `kind` | `concept` \| `procedure` | Pflicht (FR-031) |
| `version` | ganze Zahl ≥ 1 | steigt bei inhaltlicher Überarbeitung |
| `replaces` | Modul-Kennung, optional | Vorgänger (FR-005) |
| `publisher` | `merlin` | in 002 nur Merlin (FR-045) |
| `license` | SPDX-Kennung | zum Beispiel `CC-BY-SA-4.0` (FR-049) |
| `estimatedMinutes` | ganze Zahl | Richtwert 10 bis 15, keine Grenze (FR-001); die Spanne des Schemas aus 001 bleibt |
| Theorie-Schritt `role` | `origin` \| `limit` \| `rule` | genau ein Schritt mit `rule` je Modul (Ordnen, FR-030) |

Welche Fertigkeiten ein Modul voraussetzt, folgt aus `requires` seiner Fertigkeit. Ein eigenes Feld am Modul gibt es nicht: Das wäre eine zweite Quelle für dieselbe Aussage.

### Curriculum (Lehrplan von Merlin, und das Format jedes Plans)

Das Format ist in [contracts/plan-format.md](contracts/plan-format.md) festgelegt. Kurz:

| Feld | Typ | Regel |
|---|---|---|
| `id` | Kennung | stabil über Versionen |
| `version` | ganze Zahl ≥ 1 | |
| `title` | Text | |
| `license` | SPDX-Kennung | |
| `context` | optional: `region`, `schoolType`, `grade`, `subject`, `curriculumRef` | nur bei Lehrplänen mit amtlichem Bezug |
| `date` | `YYYY-MM-DD`, optional | nur eigene Pläne (FR-017) |
| `stages` | Liste von Stage | mindestens eine |

**Stage (Etappe)**: `title`, `hours?` (Zeitrichtwert in Unterrichtsstunden), `modules` (Liste von Modul-Kennungen in Reihenfolge), `optional?` (Modul-Kennungen, die Abstecher sind), `choices?` (Wahlteile: Liste von Gruppen, je Gruppe Titel und Modul-Kennungen; nicht gewählte zählen nicht als Abstecher).

Prüfregeln beim Laden oder Übernehmen (FR-042):

- Jede Kennung ist eine gültige Kennung.
- Eine unbekannte Modul-Kennung ist erlaubt und wird als „fehlt“ gezeigt.
- Kein Modul steht zweimal in einem Plan.
- Höchstens zwei Abstecher je Etappe (FR-011).
- Der Graph der enthaltenen Fertigkeiten ist kreisfrei.
- Die serialisierte Form ist höchstens 4 KiB groß, wenn der Plan weitergegeben wird (R9).

## 2. Vault-Tabellen

### plans (neu)

| Spalte | Typ | Bedeutung |
|---|---|---|
| `id` | Text, Schlüssel | Plan-Kennung; bei eigenen Plänen zufällig auf dem Gerät erzeugt |
| `version` | Zahl | |
| `title` | Text | |
| `origin` | `self` \| `contact` \| `file` | Herkunft (FR-040); `merlin` steht nie in der Tabelle |
| `sender_name` | Text, optional | Name von der Karte des Absenders, wie die Vault ihn liefert (`from.name`); nur bei `contact` |
| `sender_contact_id` | Text, optional | nur, wenn die Kontaktberechtigung den Kontakt umfasst |
| `license` | Text | |
| `date` | Text `YYYY-MM-DD`, optional | |
| `entries_json` | Text | `context` und `stages` nach dem Planformat |
| `created_at`, `updated_at` | Zahl (ms) | `updated_at` bei jeder Änderung |
| `for_class` | Wahrheitswert | „Für meine Klasse“; nur solche Pläne lassen sich weitergeben (FR-019, FR-044); nur bei `self` |
| `archived_at` | Zahl, optional | gesetzt beim Archivieren (FR-023); nie gelöscht |

Keine Spalte nennt einen Schüler. Eine neuere Version eines empfangenen Plans überschreibt die Zeile mit derselben `id` (FR-047). Eine ältere Version überschreibt nur nach Rückfrage.

### settings (erweitert)

| Spalte | Typ | Bedeutung |
|---|---|---|
| `current_plan_id` | Text, optional | der aktuelle Plan (FR-008); Merlin-Pläne mit ihrer Kennung |
| `plan_choices_json` | Text, optional | gewählte Wahlteile: Plan-Kennung → Index der Etappe → Index des Wahlteils |

`repetition_intervals_json` aus 001 wird jetzt benutzt (R6).

### attempts (Wortschatz erweitert)

`phase` kennt zusätzlich `placement` (Sprungtest). `area_id` bedeutet ab jetzt die Kennung der Fertigkeit (R1). Die Spalte bleibt, wie sie ist.

### star_awards (unverändert)

Schlüssel `<skill_id>:<star>`, gleich dem bisherigen `<area_id>:<star>` (R1).

### Migration

`0001_plans.sql` legt `plans` an und fügt `settings.current_plan_id` und `settings.plan_choices_json` hinzu. Bestehende Zeilen bleiben unberührt (FR-028).

## 3. Abgeleitet (nie gespeichert)

### SkillProgress

Je Fertigkeit, aus Versuchen und Sternen:

- `stars`: Sterne 0 bis 5;
- `started`: ein Versuch oder ein `unit_run` zu einem ihrer Module;
- `refresh`: die letzte Wiederholung misslang;
- `due`: Datum der nächsten Wiederholung, nach R6.

### Station

| Feld | Werte |
|---|---|
| `kind` | `module`, `detour` (Abstecher), `repetition`, `check` (Etappen-Check), `placement` (Sprungtest) |
| `state` | `open`, `current`, `done`, `locked`, `missing` (fehlt), `retired` (nicht mehr verfügbar) |
| `reason` | bei `locked`: die fehlende Fertigkeit und die Station, an der sie gelernt wird |
| `moduleId`, `skillId` | wo es sie gibt |

Wie ein Zustand entsteht:

- **`open` → `current`**: Die Station ist die erste nicht erledigte der Hauptlinie.
- **`open`/`current`/`locked` → `done`**: Die Fertigkeit hat zwei Sterne, gleich wodurch (FR-027).
- **`locked`**: Eine vorausgesetzte Fertigkeit ist nicht begonnen und hat keinen Stern (FR-015). Die Station lässt sich trotzdem öffnen.
- **`missing`**: Das Modul ist nicht in der Bibliothek.
- **`retired`**: Das Modul hat einen Nachfolger, oder es ist ersatzlos entfernt. Mit Nachfolger zeigt die Route den Nachfolger an derselben Stelle.

Ein `done` geht nie zurück, weil Sterne nie zurückgehen (FR-026).

### Route

Liste von Etappen, je Etappe ihre Stationen, dazu `here` (die Station mit `current`) und `next` (die Station, die die Hauptaktion startet). Eine fällige Wiederholung geht vor (FR-012). Gibt es keine offene Station mehr: `finished: true` (Sonderfall „Plan ohne offenen Schritt“).

### DayPlan

Je Tag von heute bis zum Tag vor `date`: die vorgesehenen Stationen. Dazu `tight` und, wenn `tight`, die vorgeschlagene Reihenfolge (R8).

### Lebenslauf eines Plans

entworfen (`self`) oder empfangen (`contact`, `file`) → aktiv → optional aktuell → nach dem Datum oder auf Wunsch archiviert. Gelöscht wird ein Plan nie (DESIGN.md, Abschnitt 6).
