# Research: Lehrpläne und Routen

**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md) | **Datum**: 2026-12-19

Grundlage der Inhaltsentscheidungen ist `docs/research/06-lernapps-stoffaufbau-und-lehrplanrouten.md` (Teil C der Recherche). Dieses Dokument hält nur die technischen Entscheidungen fest.

Externe Quellen, auf die sich der Plan stützt, sind auf feste Stände gepinnt:

- haex-vault, `https://github.com/haex-space/haex-vault`, Commit `6eda17bd3a13fc42a86fd1617a3c0699268c70ac`, Pfade `specs/057-extension-peer-channels/contracts/bridge.md`, `specs/057-extension-peer-channels/contracts/sdk.md`, `specs/028-data-shares/spec.md`, `CONTEXT.md`
- vault-sdk, `https://github.com/haex-space/vault-sdk`, Commit `5793f0b93f5511483d82e745eaab90cb3c1d1a33` (Version 6.6.0), Pfade `src/api/peers.ts`, `src/types/peers.ts`, `src/api/contacts.ts`, `src/api/filesystem.ts`

## R1: Fertigkeit ist das bisherige Stoffgebiet

- **Decision**: Eine Fertigkeit übernimmt die Kennung des bisherigen Stoffgebiets (`normalparabel-verschieben`, `quadratische-gleichungen`). Das Lernziel (`goalId`) geht in der Fertigkeit auf; jede Einheit nennt künftig `skillId`. Die Spalte `area_id` in `attempts` und `star_awards` und der Schlüssel `<area_id>:<star>` bleiben, wie sie sind, und bedeuten ab jetzt „Fertigkeit“.
- **Rationale**: In 001 hat jedes Stoffgebiet genau ein Lernziel, die Zuordnung ist also eins zu eins. So gibt es keine Datenmigration, und zwei Geräte mit verschiedenen Versionen schreiben beim Abgleich dieselben Zeilen (FR-028, SC-008). Eine umbenannte Spalte müsste die Vault-Synchronisation spaltenweise zusammenführen; das Risiko ist größer als der Gewinn eines schöneren Namens.
- **Alternatives considered**: Sterne neu auf die Kennungen der Lernziele schlüsseln (eine Migration der Sternvergaben; zwei Geräte auf verschiedenen Versionen würden die Sterne doppelt führen); Spalte umbenennen (Konflikt mit dem spaltenweisen Abgleich).
- **Folge**: Das Wort „Stoffgebiet“ verschwindet aus Code und Oberfläche. `Topic` bleibt als Gruppe der Bibliothek („Thema“) ohne `region` und `grade` und listet seine Fertigkeiten.

## R2: Bibliothek und Merlin-Lehrpläne bleiben gebündelte Inhalte

- **Decision**: Module, Fertigkeiten und die Lehrpläne von Merlin liegen wie bisher als geprüfte TypeScript-Daten im Repository und werden mit der Erweiterung ausgeliefert (FR-048). Die Bibliothek zieht nach `app/content/mathematik/quadratische-funktionen/`, die Lehrpläne von Merlin liegen unter `app/content/lehrplaene/`. Der Lader prüft beim Start die Verweise, die Kreisfreiheit des Graphen (FR-003) und die Form jedes Plans; ein Fehler stoppt den Build wie bisher.
- **Rationale**: Das Freigabe-Tor aus 001 (`content:verify`, `verified.json`) bleibt gültig. Eine Katalogdatei ist überflüssig: Was mit der Erweiterung kommt, ist der Katalog.
- **Alternatives considered**: JSON-Pakete mit Prüfsumme und Signatur (entfallen, weil haex-vault Echtheit und Herkunft prüft, siehe Clarifications der Spec); ein eigener Katalog-Dienst (widerspricht FR-048).

## R3: Feldnamen nach CASE und LRMI, ohne Export

- **Decision**: Felder heißen nach den verbreiteten Standards, wo es passt: `requires` (LRMI `competencyRequired`), `teaches` (LRMI `teaches`), `replaces` (CASE `replacedBy`, umgekehrt gelesen), `curriculumRef` (Verweis auf den amtlichen Lehrplan). Ein Export nach JSON-LD oder CASE wird nicht gebaut.
- **Rationale**: Der Austausch bleibt später möglich (Spec-Annahme „Bekannte Austauschformate“), ohne heute Arbeit zu machen, die niemand nutzt.
- **Alternatives considered**: CASE-Pakete erzeugen (kein Abnehmer); eigene Namen (erschwert den späteren Abgleich mit der FWU-Ontologie).

## R4: Eigene und empfangene Pläne in einer Vault-Tabelle

- **Decision**: Neue Tabelle `plans` im Vault. Eine Zeile je Plan. Die Etappen und Module stehen als JSON in einer Spalte `entries_json`. Titel, Datum, Version, Herkunft, Absender, Lizenz und `archived_at` haben eigene Spalten. Der aktuelle Plan steht in `settings.current_plan_id`. Merlin-Pläne stehen nicht in der Tabelle, sie werden über ihre Kennung gewählt.
- **Rationale**: Die Vault führt Änderungen spaltenweise zusammen. Eine Umordnung ersetzt `entries_json` als Ganzes, und bei gleichzeitiger Änderung auf zwei Geräten gewinnt die spätere. Genau das verlangt der Sonderfall „Abgleich zwischen Geräten“ der Spec. Versuche und Sterne liegen weiter getrennt und bleiben rein anhängend.
- **Alternatives considered**: eine Zeile je Station (Umordnen würde viele Zeilen ändern und beim Abgleich Lücken oder doppelte Positionen erzeugen); Pläne als Dateien (brauchen Dateiberechtigung und gleichen sich nicht über die Vault ab).

## R5: Die Route ist eine reine Funktion

- **Decision**: `route(plan, content, record, today)` liefert Etappen, Stationen mit Art und Zustand, „Du bist hier“ und den nächsten Schritt. Nichts davon wird gespeichert.
- **Rationale**: Spec, Key Entity „Route“. Eine reine Funktion ist ohne Vault testbar, und der Lernstand aus allen Plänen fließt von selbst ein (FR-024, SC-009).
- **Regeln** (Startwerte aus der Spec):
  - Station erledigt: Fertigkeit hat mindestens zwei Sterne (FR-027).
  - Gesperrt: eine vorausgesetzte Fertigkeit hat keinen Stern und kein begonnenes Modul (`unit_runs` oder ein Versuch) (FR-015).
  - „Du bist hier“: die erste nicht erledigte Station der Hauptlinie in Planreihenfolge, eine gesperrte eingeschlossen.
  - Fällige Wiederholungen stehen als Wiederholungsstation vor der nächsten neuen Station (FR-012).
  - Abstecher: höchstens zwei je Etappe, nur aus Modulen, die der Plan als `optional` markiert (FR-011).
  - Wahlteile: Vor der Wahl steht die Wahl als erste Station der Etappe; danach steht der gewählte Wahlteil in der Hauptlinie, die anderen bleiben unter der Etappe sichtbar und zählen nicht als Abstecher. Die Wahl steht für alle Pläne gleich in `settings.plan_choices_json` (Plan-Kennung → Etappe → gewählter Wahlteil).
  - Etappen-Check am Ende jeder Etappe mit mindestens einer Station (FR-013).
  - Sprungtest: angeboten, wenn eine Etappe mindestens zwei offene Stationen hat (FR-014).

## R6: Wiederholung und Stern 3

- **Decision**: Neu in `app/lib/schedule/repetition.ts`. Fällig ist eine Fertigkeit, wenn sie mindestens zwei Sterne hat und seit ihrem letzten Erfolg ohne Hilfe der nächste Abstand vergangen ist. Die Startabstände sind Folgetag, 3 Tage, 10 Tage, 28 Tage (`docs/research/02-lernwissenschaft.md`, in `settings.repetition_intervals_json` änderbar, FR-015 aus 001). Gibt es einen Fehler, beginnt die Folge von vorn. Eine Wiederholung stellt eine neue Variante eines Aufgabentyps aus dem Abschlussabruf des Moduls (Phase `repetition`). Stern 3 kommt, wenn eine Wiederholung mindestens `repetitionAfterDays` Tage nach dem Beleg für Stern 2 ohne Hilfe gelöst ist. „Auffrischen“ heißt: Die letzte Wiederholung misslang. Das wird berechnet, nicht gespeichert.
- **Rationale**: In 001 geplant (Phase 7), nicht gebaut; 002 braucht es für die Wiederholungsstationen und für Stern 3.
- **Alternatives considered**: ein fertiger Algorithmus wie FSRS (für drei bis fünf Aufgaben am Tag und einen Lernenden überdimensioniert; die Abstände sollen ausdrücklich von Hand anpassbar bleiben).

## R7: Sprungtest und Etappen-Check aus einem Baustein

- **Decision**: `app/lib/check/compose.ts` stellt beide Runden zusammen. Je Fertigkeit nimmt der Baustein die Aufgabentypen aus dem Abschlussabruf ihres Moduls, mit neuen Varianten.
  - **Sprungtest**: Phase `placement`. Für die Fertigkeiten der offenen Stationen einer Etappe, in Planreihenfolge. Er bricht ab, sobald eine Fertigkeit misslingt; die übrigen bleiben offen, und „Du bist hier“ springt dorthin (Story 3).
  - **Etappen-Check**: Phase `check`, gemischt über alle Fertigkeiten der Etappe.
- Sternregel (Erweiterung von `rules.ts`): Löst der Schüler im Sprungtest `requiredCorrect` Aufgabentypen einer Fertigkeit ohne Hilfe, belegt das Stern 1 und Stern 2 zugleich. Beleg ist der Versuch, der die Fertigkeit vollständig machte. Im Etappen-Check zählen Aufgaben wie bisher für Stern 2.
- **Rationale**: Ein Baustein für zwei Runden, die sich nur in Auswahl und Abbruch unterscheiden. Der Ernst des Sprungtests entspricht dem Abschlussabruf: gleiche Aufgabentypen, ohne Hilfe.
- **Alternatives considered**: eigene Aufgabenpools für den Sprungtest (doppelte Inhaltsarbeit); Sprungtest gibt nur Stern 1 (dann wäre die Station nach FR-027 nicht erledigt und der Sprung ohne Wirkung).

## R8: Tagesverteilung bis zum Datum

- **Decision**: `app/lib/plan/schedule.ts` verteilt die offenen Stationen in Planreihenfolge auf die Tage von heute bis zum Tag vor dem Datum. Die Menge je Tag folgt dem Tagesziel aus 001: „eine Einheit“ heißt ein neues Modul je Tag, „zwei Einheiten“ zwei, dazu die fälligen Wiederholungen. Der Etappen-Check liegt am letzten Tag vor dem Datum. Reichen die Tage nicht, liefert die Funktion `tight: true` und eine Reihenfolge, die mit dem Sprungtest beginnt und Fertigkeiten mit weniger Sternen vorzieht (FR-021). Verpasste Tage werden nicht nachgetragen; jede Berechnung beginnt bei heute (FR-022).
- **Rationale**: Deterministisch, ohne Uhr in der Logik (das Datum ist ein Parameter), passend zum Tagesziel in Einheiten. Minuten misst Merlin nicht (Annahme „Voreinstellung des Tagesziels“ aus 001).
- **Korrektur gegenüber der Reuse-Liste**: Die dort genannte Spalte `settings.daily_minutes` entfällt; das Tagesziel bleibt in Einheiten.
- **Alternatives considered**: Verteilung nach Minuten (Merlin misst keine Zeit); Optimierung über alle Tage (für eine Handvoll Stationen nicht nötig).

## R9: Weitergabe eines Klassenplans über die Kanäle von haex-vault

- **Decision**: Die Lehrkraft wählt in Merlin Empfänger aus ihren Kontakten (`client.contacts.searchAsync`). Merlin schickt jedem eine Einladung (`client.peers.inviteAsync(contactId, payload)`) mit dem ganzen Plan als Nutzlast. Der Schüler nimmt im eigenen Dialog der Vault an. Seine Merlin-Instanz bekommt `peers:channel-opened` mit `from.name` und der Nutzlast, zeigt `PlanPreview` und speichert den Plan bei Zustimmung mit der Herkunft `contact` und dem Namen des Absenders. Den Kanal schließt Merlin gleich wieder.
- **Grenze**: Eine Einladung trägt höchstens 4 KiB JSON (haex-vault 057, `contracts/bridge.md`). Das Planformat ist deshalb knapp: Kennungen der Module statt Inhalt, kurze Feldnamen. Ein Test im Vertrag sichert zu, dass ein Plan mit 60 Modulen in sechs Etappen hineinpasst. Ein größerer Plan wird beim Weitergeben mit einem verständlichen Grund abgelehnt.
- **Berechtigungen** im Manifest: `peers` (`connect`, `*`) und `contacts` (`read`, `*`). Ohne die Kontaktberechtigung kann ein Schüler empfangen, aber nicht senden; den Namen des Absenders liefert die Vault trotzdem (`from.name`).
- **Lose Datei**: Für Lehrkräfte ohne Schüler als Kontakte gibt es Export und Import als Datei (`client.filesystem.saveFileAsync`/`openFileAsync`). Ein so übernommener Plan trägt „Absender unbekannt“ (FR-040).
- **Rationale**: Die Kanäle (Spec 057) sind gebaut (85 von 87 Aufgaben) und im SDK 6.6 vorhanden. Die Vault bestätigt den Absender, und Merlin führt keine eigenen Schlüssel (FR-043). Die Weitergabe löst immer der Nutzer aus (FR-051).
- **Alternatives considered**:
  - **Datenfreigaben (haex-vault Spec 028)**: Die Vault gleicht geteilte Einträge ohne gleichzeitiges Online-Sein ab. Das ist der bessere Weg für spätere Versionen eines Plans, aber noch ein Entwurf. Als Nachfolgearbeit vermerkt.
  - **Lobby mit Beitrittscode**: Die beitretende Seite erfährt den Absender nicht bestätigt, und die Lehrkraft müsste den Plan über den Kanal nachschicken.
  - **Eigene Signaturen**: vom Nutzer verworfen.
- **Folge für 001 FR-020**: Merlin sendet weiterhin nichts von sich aus. Die einzige Verbindung nach außen ist die Einladung, die die Lehrkraft auslöst; sie enthält keine Angaben über Schüler.

## R10: Modul-Ablauf als Sicht auf die bestehenden Phasen

- **Decision**: Die gespeicherten sechs Phasen aus 001 bleiben. Die Oberfläche zeigt sie unter den sechs Namen des neuen Ablaufs:

  | Neuer Name | Bestehende Phase |
  |---|---|
  | Frage und Ziel | `intro` |
  | Anknüpfen | `activation` |
  | Erkunden | `theory` |
  | Ordnen | der Theorie-Schritt mit `role: "rule"` als Merksatz |
  | Üben | `workedExample` (bei Begriff-Modulen), geführte Übung, freie Übung, Abschlussabruf |
  | Weiterdenken | `application` |

  Bei Verfahren-Modulen gehört das gelöste Beispiel zu „Erkunden“ (vormachen); die geführte Übung blendet die Hilfe aus. Neu im Schema sind `kind: "concept" | "procedure"` und die Pflicht, dass genau ein Theorie-Schritt `role: "rule"` trägt (FR-030, FR-031, SC-011).
- **Rationale**: Die Phasen in Versuchen (`phase`) und in `unit_runs` bleiben gültig, und die gebauten Bausteine `UnitRunner`, `TaskPractice` und `flow.ts` bleiben unverändert.
- **Alternatives considered**: Das Phasenschema neu schneiden (bricht gespeicherte `unit_runs` und alle Inhalte ohne Gewinn für den Schüler).

## R11: Übernahme der offenen Teile von 001

- **Decision**: 002 baut die in 001 offenen Phasen 5 (Übersicht), 6 (Themen-Check), 7 (Wiederholung, Tagesziel) und 11 (Bibliothek und Lehrplan) in seiner Form:

  | Phase in 001 | Wird in 002 zu |
  |---|---|
  | 5, Übersicht | Route |
  | 6, Themen-Check | Etappen-Check |
  | 7, Wiederholung und Tagesziel | Wiederholungsstation und Tagesziel, mit der in 001 geplanten `DailyGoalPicker` und `SessionEnd` |
  | 11, Bibliothek und Lehrplan | Bibliothek und Lehrpläne |

  In `specs/001-quadratische-funktionen/tasks.md` werden diese Aufgaben als „ersetzt durch 002“ markiert. Die Aufgaben für Inhalte (weitere Einheiten aus Phase 5) bleiben in 001.
- **Rationale**: Eine Übersicht aus 001 zu bauen, die 002 sofort ersetzt, wäre doppelte Arbeit (ponytail).
