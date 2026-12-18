# Data Model: Quadratische Funktionen (Feature 001)

Zwei Teile: **Inhalte** (gebündelt, nur lesen) und **Lernstand** (Vault-Datenbank, schreiben). Der Lernstand folgt der Regel aus [research.md](research.md) R2: Was zwei Geräte unabhängig schreiben können, ist nur anhängend oder hat einen deterministischen Schlüssel; nichts wird als veränderlicher Zähler geführt.

## 1. Inhalte (gebündelt, `app/content/`)

Geprüft beim Laden und im Test. Format und Regeln: [contracts/content-format.md](contracts/content-format.md).

| Entität | Felder (Auswahl) | Beziehungen |
| ------- | ---------------- | ----------- |
| `Topic` (Thema) | `id`, `title`, `subject`, `region`, `grade`, `curriculumRef?` | hat mehrere `Area` |
| `Area` (Stoffgebiet) | `id`, `title`, `order` (nur Anzeige, keine Pflicht), `starCriteria` | gehört zu `Topic`, hat mehrere `LearningGoal` |
| `LearningGoal` (Lernziel) | `id`, `title`, `curriculumRef?` | gehört zu `Area`, hat genau eine `Unit` |
| `Unit` (Einheit) | `id`, `goalId`, `estimatedMinutes`, `intro`, `application`, `released`, `phases[]` | sechs Phasen in fester Reihenfolge (FR-002); `application` = offene Anwendungsfrage mit Beispielantwort am Ende, nicht bewertet (FR-039) |
| `TheoryStep` | `id`, `text`, `exploration?` | `exploration` = veränderbare Darstellung mit zwei Reglern und einer Aufgabe zum Ausprobieren (FR-003) |
| `Context` (Kontext) | `id`, `scenario`, `values` | trägt ein Konzept; ein zweiter Kontext und die abstrakte Fassung folgen (FR-004) |
| `TaskType` (Aufgabentyp) | `id`, `goalId`, `answerForm`, `parameters`, `generate(seed)`, `solve(task)`, `hints[3]`, `typicalErrors[]`, `kind`, `aids` | `kind` ∈ Abruf, Verfahren, Vertiefung (Sterne 4 und 5); `aids` ∈ `none`, `calculator` (ob die Aufgabe ohne Rechenhilfsmittel lösbar ist, für den Themen-Check, FR-013) |
| `TypicalError` (Typischer Fehler) | `id`, `label`, `hint`, `produce(prevLine) → Line[]` | an ein Ergebnis oder an einen Schritt gebunden |
| `Task` (Aufgabe) | `typeId`, `seed`, konkrete Werte, bei `numbers` die benannten Felder | wird aus Typ und Startwert erzeugt, nie gespeichert, nur als `(typeId, seed)` |

Eine `Area` hat die Felder für die Sternkriterien als Daten, nicht im Code (FR-033: Startwerte, anpassbar).

`verified.json` ordnet jedem `TaskType.id` den Inhalts-Hash zu, der die Prüfung bestanden hat (research.md R3).

## 2. Lernstand (Vault-Datenbank, `app/database/schemas/index.ts`)

Tabellennamen entstehen über `getTableName(publicKey, packageName, name)` wie in `haexmas`. **Keine SQL-Einschränkungen** (Fremdschlüssel, `CHECK`) außer dem Primärschlüssel: Eine Zeile vom anderen Gerät darf nicht abgelehnt werden. Die Regeln prüfen die Validatoren in `app/lib/progress/`. Jedes einzeln änderbare Feld hat eine eigene Spalte.

### `attempts` (nur anhängend, unveränderlich)

Ein Versuch ist eine Abgabe des Lernenden zu einer Aufgabe (Ergebnis oder Lösungsweg). In der geführten Übung wird er erst beim Abschluss der Aufgabe geschrieben, nicht je Zeile; die Rückmeldung je Zeile ist keine Speicherung.

| Spalte | Typ | Bedeutung |
| ------ | --- | --------- |
| `id` | text, Primärschlüssel | zufällige ID, auf dem Gerät erzeugt |
| `task_type_id` | text | Aufgabentyp |
| `task_seed` | integer | Startwert der Variante, damit sie wieder erzeugt werden kann |
| `unit_id`, `area_id` | text | Einordnung zum Zeitpunkt des Versuchs |
| `phase` | text | `guided`, `free`, `final`, `check`, `repetition`, `deepening` |
| `help_level` | integer 0 bis 3 | höchste genutzte Stufe der Hilfeleiter (0 = ohne Hilfe) |
| `outcome` | text | `solved`, `wrong`, `skipped`, `gave_up` |
| `answer_json` | text | Antwort oder Lösungsweg (Zeilen, Umformungsangaben) als JSON, einmal geschrieben; bei benannten Zahlenfeldern (`numbers`) ein Objekt Feld-ID → eingegebener Text |
| `first_error_line` | integer, null | erste fehlerhafte Zeile, soweit es einen Weg gab |
| `error_kind` | text, null | benannte Fehlerart (`TypicalError.id`) |
| `submission_no` | integer ab 1 | 1 = erste Abgabe der Aufgabe, höher = verbesserte Wiederabgabe nach der Auswertung; nur Abgabe 1 belegt Sterne (FR-037) |
| `attempted_at` | integer (ms) | Zeitpunkt; das Kalenderdatum in Ortszeit (R9) wird beim Lesen gebildet |

Nach dem Schreiben ändert sich keine Spalte. Der Abgleich vereinigt Zeilen mit verschiedener `id`, kein Versuch geht verloren (SC-013).

### `star_awards` (Schlüssel deterministisch, nie gelöscht)

| Spalte | Typ | Bedeutung |
| ------ | --- | --------- |
| `id` | text, Primärschlüssel | `<area_id>:<stern>`, zum Beispiel `quadratische-ergaenzung:3` |
| `area_id`, `star` | text, integer 1 bis 5 | Gebiet und Stern |
| `earned_at` | integer (ms) | wann erreicht |
| `evidence_attempt_id` | text | der Versuch, der den Stern begründet |

- Der Code hat keinen Pfad, der eine Zeile löscht oder `earned_at` leert (FR-033, SC-014).
- Zwei Geräte, die denselben Stern verdienen, schreiben dieselbe `id`; die Zeilen fallen zusammen. `evidence_attempt_id` darf sich dabei unterscheiden, beide Versuche sind gültig.
- Der Abgleichschritt (`reconcileStars`) vergibt aus den vereinigten Versuchen fehlende Sterne. Er ist idempotent und entzieht nichts.

### `sessions` (Sitzungen)

| Spalte | Typ | Bedeutung |
| ------ | --- | --------- |
| `id` | text, Primärschlüssel | zufällige ID |
| `day` | text `YYYY-MM-DD` | Kalendertag in Ortszeit |
| `goal` | text | `repetition_only`, `one_unit`, `two_units` |
| `started_at` | integer (ms) | |
| `goal_reached_at` | integer (ms), null | einmal geschrieben, wenn das Ziel erreicht ist („Für heute fertig“) |

Ob das Ziel erreicht ist, ergibt sich aus den Versuchen seit `started_at`; die Spalte hält nur den Zeitpunkt der Anzeige fest.

### `unit_runs` (fortsetzbare Einheit, FR-014)

| Spalte | Typ | Bedeutung |
| ------ | --- | --------- |
| `unit_id` | text, Primärschlüssel | höchstens ein laufender Durchgang je Einheit |
| `phase_index`, `step_index` | integer | Stand im Ablauf |
| `draft_json` | text | begonnene Zeilen eines Lösungswegs |
| `updated_at` | integer (ms) | |

Dies ist Bearbeitungsstand, kein Lernstand. Wird derselbe Durchgang auf zwei Geräten bearbeitet, gewinnt je Spalte die spätere Änderung; das ist hier zulässig, weil dadurch kein Versuch verloren geht.

### `settings` (eine Zeile)

| Spalte | Typ | Bedeutung |
| ------ | --- | --------- |
| `id` | text, Primärschlüssel | fest `me` |
| `animations_enabled` | boolean | Schalter für FR-036; Standard: an; zusätzlich zur Systemeinstellung „Bewegung reduzieren“, die immer gilt |
| `default_daily_goal` | text | Voreinstellung des Tagesziels; Standard `one_unit`; die Sitzung schlägt Wiederholung (falls fällig) plus eine Einheit vor (FR-017) |
| `repetition_intervals_json` | text, null | angepasste Wiederholungsabstände (FR-015), sonst die Startwerte |

Es gibt keinen Namen, keine E-Mail, kein Alter: Merlin fragt keine personenbezogenen Daten ab (FR-020).

## 3. Abgeleitete Werte (reine Funktionen, nichts gespeichert)

| Wert | Aus | Regel |
| ---- | --- | ----- |
| Sterne je Gebiet | `star_awards` | Anzahl der Zeilen; 4 und 5 nur sichtbar, wenn 3 vorhanden (FR-034) |
| Neu verdiente Sterne | `attempts` seit dem Abgleich | Kriterien aus `Area.starCriteria` (FR-033) |
| Fällige Aufgabentypen | `attempts` je Typ, heute | Abstände aus `settings` oder Startwerten (R9); sind weniger als drei fällig, besteht die Wiederholung aus den fälligen (auch null), es wird nicht mit alten Aufgaben aufgefüllt |
| Auffrischen-Hinweis je Gebiet | fällige Aufgabentypen des Gebiets | rein anzeigend, keine Pflicht |
| Vorschlag der nächsten Einheit | Sterne, fällige Typen | FR-016; der Schüler wählt frei |
| Tagesziel erreicht | `sessions.goal`, Versuche seit Sitzungsbeginn | FR-017 |

## 4. Zustandsübergänge

```text
Einheit:  nicht begonnen → in Arbeit (unit_runs) → Abschlussabruf bestanden → ★1 vergeben
Stern:    nicht vergeben → vergeben      (kein Rückweg)
Aufgabe (freie Übung):  geschrieben → abgegeben → ausgewertet → verbessert → erneut abgegeben → Musterlösung angeboten
Aufgabe (geführte Übung):  Zeile geschrieben → sofort bewertet (FR-037)
```

## 5. Gültigkeitsregeln

- `attempts.help_level` zählt die höchste genutzte Stufe; „ohne Hilfe“ heißt 0 (FR-033).
- Ein Versuch in `phase = repetition` braucht einen `task_seed`, der für diesen Typ noch nicht vorkam (FR-015).
- `star_awards.star` 4 oder 5 setzt voraus, dass `<area>:3` existiert; sonst vergibt der Abgleich nichts (FR-034).
- Ein Typ mit `kind = deepening` zählt nur für die Sterne 4 und 5.
