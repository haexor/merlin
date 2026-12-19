# Contract: Format eines Lehrplans

Ein Format für alle Pläne:

- Lehrpläne von Merlin (gebündelt unter `app/content/lehrplaene/`),
- eigene Pläne (Spalte `plans.entries_json` mit Kopf aus den übrigen Spalten),
- weitergegebene Pläne (Nutzlast einer Einladung, siehe [share.md](share.md)),
- Plandateien.

Ein Plan nennt Module nur über ihre Kennung und enthält nie Lerninhalt und nie Angaben über Schüler.

## 1. Form

```json
{
  "format": "merlin-plan/1",
  "id": "sn-gym-9-mathe",
  "version": 1,
  "title": "Sachsen · Gymnasium · Klasse 9 · Mathematik",
  "license": "CC-BY-SA-4.0",
  "context": {
    "subject": "mathematik",
    "region": "sachsen",
    "schoolType": "gymnasium",
    "grade": 9,
    "curriculumRef": "https://www.schulportal.sachsen.de/lplandb/ …"
  },
  "date": null,
  "stages": [
    {
      "title": "Funktionen und Potenzen",
      "hours": 48,
      "modules": ["normalparabel-verschieben", "quadratische-gleichungen"],
      "optional": []
    },
    { "title": "Kreise, Kreiszylinder, Kugeln", "hours": 8, "modules": [] },
    {
      "title": "Wahlbereich",
      "choices": [
        { "title": "Goldener Schnitt", "modules": [] },
        { "title": "Pythagoras", "modules": [] }
      ]
    }
  ]
}
```

`curriculumRef` ist im Beispiel abgekürzt. Die Lehrplandatei von Merlin trägt die volle Adresse des amtlichen Lehrplans.

## 2. Felder

| Feld | Pflicht | Regel |
|---|---|---|
| `format` | ja | genau `merlin-plan/1`; ein anderer Wert wird mit „Dieser Plan stammt aus einer neueren Merlin-Version“ abgelehnt |
| `id` | ja | Kleinbuchstaben, Ziffern, Bindestrich; 1 bis 64 Zeichen; stabil über Versionen |
| `version` | ja | ganze Zahl ≥ 1 |
| `title` | ja | 1 bis 120 Zeichen |
| `license` | ja | SPDX-Kennung |
| `context` | nein | nur bei Plänen mit amtlichem Bezug |
| `date` | nein | `YYYY-MM-DD` oder `null` |
| `stages` | ja | 1 bis 12 Etappen |
| `stages[].title` | ja | 1 bis 80 Zeichen |
| `stages[].hours` | nein | ganze Zahl ≥ 1 |
| `stages[].modules` | ja, außer bei Etappen nur mit `choices` | Modul-Kennungen in Reihenfolge; leer heißt „kommt noch“ |
| `stages[].optional` | nein | höchstens 2 Modul-Kennungen; Abstecher (FR-011) |
| `stages[].choices` | nein | Wahlteile; der Schüler wählt eine Gruppe; die übrigen bleiben unter der Etappe sichtbar und zählen nicht als Abstecher |

## 3. Prüfung

`app/content/curriculum.ts` exportiert `parsePlan(value: unknown): Plan`. Bei einem Fehler wirft die Funktion einen Fehler mit allen gefundenen Gründen, und nichts wird übernommen (FR-042). Geprüft wird:

1. die Form nach Abschnitt 2;
2. kein Modul doppelt im Plan, auch nicht über Etappen oder Wahlteile hinweg;
3. Kreisfreiheit des Graphen der Fertigkeiten, die die Module des Plans lehren, mit ihren Voraussetzungen.

Unbekannte Modul-Kennungen sind **kein** Fehler. Sie werden gezählt und vor der Übernahme genannt (FR-046).

## 4. Größe

Die serialisierte Form (kompaktes JSON, UTF-8) eines weitergegebenen Plans ist höchstens 4096 Byte groß (haex-vault 057, `contracts/bridge.md`, gepinnt in research.md).

Ein Vertragstest baut einen Plan mit sechs Etappen, 60 Modulen mit Kennungen von 32 Zeichen und Titeln von 40 Zeichen und prüft, dass er hineinpasst. `serializePlan` meldet ein Überschreiten mit „Der Plan ist zu groß zum Weitergeben (höchstens etwa 60 Module)“.

## 5. Kopf eigener und empfangener Pläne

In der Vault-Tabelle stehen `id`, `version`, `title`, `license`, `date` und `for_class` als eigene Spalten. `entries_json` enthält nur `context` und `stages`. `toPlan(row)` und `toRow(plan, origin)` wandeln verlustfrei um; ein Test prüft den Rundweg.
