# Quickstart: Lehrpläne und Routen prüfen

So lässt sich nachweisen, dass Feature 002 funktioniert. Formate und Regeln stehen in [data-model.md](data-model.md) und [contracts/](contracts/); hier steht nur, wie man prüft.

## Voraussetzungen

- Nix-Umgebung des Repositorys (`direnv allow` oder `nix develop`), dann `pnpm install`.
- Für B und C: haex-vault auf dem Stand aus research.md, Merlin als Entwicklungs-Erweiterung geladen.
- Für C: zwei Vaults (zwei Geräte oder zwei Profile), die einander als Kontakte haben.

## A. Automatisch

```bash
pnpm check            # Lint, Typen, Design-Prüfung, Tests
pnpm content:verify   # Freigabe-Tor der Aufgabentypen, unverändert aus 001
pnpm build
```

Erwartet: alles grün. Diese Tests decken die Spec ab:

| Test | Prüft |
|---|---|
| `app/content/curriculum.test.ts` | Planformat, doppelte Module, Abstecher-Grenze, 4-KiB-Grenze mit 60 Modulen (plan-format.md §4) |
| `app/lib/plan/graph.test.ts` | Kreis wird erkannt; Warnung bei fehlender Voraussetzung genau dann, wenn sie nicht im Plan ist und weniger als zwei Sterne hat (SC-005) |
| `app/lib/plan/route.test.ts` | „Du bist hier“, gesperrt mit Grund, Abstecher zählen nicht, Wiederholung vor neuem Modul, Etappe „kommt noch“, `finished` |
| `app/lib/plan/schedule.test.ts` | Tagesverteilung nie über dem Tagesziel, Check vor dem Datum, `tight` bei zu wenig Tagen, Neuberechnung ab heute (SC-012) |
| `app/lib/stars/rules.test.ts` | Sprungtest gibt Stern 1 und 2, Stern 3 nach Wiederholung, nie Abzug |
| `app/lib/schedule/repetition.test.ts` | Fälligkeit nach den Abständen, Neubeginn nach Fehler, „Auffrischen“ |
| `app/lib/progress/vaultStorage.test.ts` | Lernstand aus 001 wird nach der Migration unverändert gelesen (SC-008) |
| `app/lib/plan/share.test.ts` | Nutzlast senden und empfangen über ein nachgebautes `peers`; falsche Nutzlast wird ignoriert; ältere Version fragt nach |
| `app/content/modules.test.ts` | jedes ausgelieferte Modul hat `kind`, genau einen Merksatz (`role: "rule"`) und 10 bis 15 Minuten (SC-011) |

## B. Im Vault, ein Gerät

1. **Planwahl (Story 1)**: Merlin in einer neuen Vault öffnen.
   - Erwartet: Die Planwahl erscheint, und „Sachsen · Gymnasium · Klasse 9 · Mathematik“ steht oben mit „Von Merlin“.
   - Wählen. Erwartet: Die Route zeigt die Etappe „Funktionen und Potenzen“, „Du bist hier“ beim ersten Modul, die anderen Etappen mit „kommt noch“.
   - Mit der Stoppuhr: Von der Planwahl bis zur ersten Station vergeht höchstens eine Minute (SC-001).
2. **Modul abschließen**: Das erste Modul durcharbeiten, die freie Übung ohne Hilfe lösen. Erwartet: zurück auf der Route ist die Station erledigt, „Du bist hier“ steht eins weiter, die Fertigkeit hat zwei Sterne.
3. **Eigener Plan (Story 2)**: „Plan bauen“ wählen, Name „Klassenarbeit“, Datum in 21 Tagen.
   - „p-q-Formel“ ohne „Quadratische Ergänzung“ hinzufügen. Erwartet: ein Hinweis mit „davor einfügen“ und „so lassen“.
   - „so lassen“ wählen und speichern. Erwartet: Die Tagesverteilung zeigt nie mehr als das Tagesziel je Tag, und der Check liegt vor dem Datum. Auf der Route ist die Station gesperrt, nennt den Grund und lässt sich mit „trotzdem ansehen“ öffnen.
4. **Knappe Zeit**: Das Datum auf übermorgen setzen. Erwartet: ein ruhiger Hinweis mit dem Vorschlag, mit dem Sprungtest zu beginnen; kein Countdown und keine Warnfarbe.
5. **Sprungtest (Story 3)**: In einer Etappe mit mindestens zwei offenen Stationen den Sprungtest starten und die erste Fertigkeit lösen, die zweite nicht. Erwartet: Die erste Station ist erledigt, „Du bist hier“ steht bei der zweiten, „Hier fangen wir an“, kein Stern weniger.
6. **Gemeinsamer Lernstand (Story 5)**: In den Sachsen-Plan wechseln. Erwartet: Was im eigenen Plan erledigt wurde, ist hier ebenfalls erledigt (SC-009).
7. **Offline**: Netz trennen und die Schritte 1 bis 6 wiederholen. Erwartet: alles gleich (SC-010).
8. **Update aus 001**: Eine Vault mit Lernstand aus 001 öffnen. Erwartet: Zahl der Versuche und Sterne je Fertigkeit wie vorher (SC-008).

## C. Im Vault, zwei Vaults (Story 4)

1. Vault L (Lehrkraft): Plan bauen, „Für meine Klasse“, Weitergeben an Kontakt S.
2. Vault S (Schüler): Die Einladung der Vault annehmen. Erwartet: `PlanPreview` mit „Von [Name von L]“, Lizenz, Version, Modulen; nach „Übernehmen“ steht der Plan in der Planwahl.
3. In L die Version erhöhen und erneut senden. Erwartet in S: Die neue Version ersetzt die alte; erledigte Stationen bleiben erledigt.
4. In L einen Plan als Datei exportieren und in S importieren. Erwartet: Herkunft „Absender unbekannt“.
5. Eine Plandatei von Hand verderben (zum Beispiel `format` ändern) und importieren. Erwartet: Ablehnung mit Grund; die Planliste ist unverändert.
