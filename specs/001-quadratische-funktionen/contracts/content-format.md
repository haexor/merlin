# Contract: Format der Inhalte

Vertrag für `app/content/` (geplant). Die Bedienoberfläche liest Inhalte nur über dieses Format; ein weiteres Thema, Fach oder Bundesland kommt als Daten hinzu, nicht als Änderung der Oberfläche (FR-022). Entitäten: [data-model.md](../data-model.md) Abschnitt 1.

## 1. Verzeichnis

```text
app/content/
├── schema.ts                       # Typen und Laufzeitprüfung (Zod oder gleichwertig, Entscheidung im Aufgaben-Schritt)
├── index.ts                        # lädt und prüft alle Themen
├── verified.json                   # Inhalts-Hash je Aufgabentyp, geschrieben von pnpm content:verify
└── mathematik/sachsen/klasse-9/quadratische-funktionen/
    ├── topic.ts                    # Thema und Stoffgebiete (Sternkriterien als Daten)
    ├── 01-normalparabel-verschieben/
    │   ├── unit.ts                 # Einheit: Phasen, Theorieschritte, Kontexte
    │   └── tasks.ts                # Aufgabentypen: Parameter, generate, solve, Hilfen, typische Fehler
    └── …                           # eine Einheit je Lernziel
```

Der Pfad `mathematik/sachsen/klasse-9/` ist nur Ordnung; die Zuordnung steht in `Topic` (`subject`, `region`, `grade`). Eine Datei überschreitet 500 Zeilen nicht (Verfassung: general-coding); große Einheiten werden in mehrere Dateien geteilt.

## 2. Einheit

Pflicht: `id`, `goalId`, `title`, `estimatedMinutes`, `intro`, `application`, `released`, genau sechs Phasen in dieser Reihenfolge (FR-002):

`activation` → `theory` → `workedExample` → `guidedPractice` → `freePractice` → `finalRecall`

- `intro` (vor der ersten Frage, der erste Schritt der Aktivierung): `hook` (ein oder zwei Sätze, warum das Thema sich lohnt, ohne Formeln), `goals` (mindestens ein „Du kannst …“-Satz) und optional `prior` (was man schon kennen sollte). **Der Einstieg benutzt Worte und Zahlenbeispiele. Ein Zeichen oder Name, den die Einheit erst später erklärt (zum Beispiel `D`, `p`, `q`, `d`, `e`), kommt darin nicht vor**: Wer das Thema noch nicht kennt, kann es nicht lesen.
- Der Einstieg **endet mit einer Frage**, die der Stoff der Einheit beantwortet (FR-039); ein Test je Einheit prüft, dass `hook` mit „?“ endet und dass in Einstieg, Zielen und Vorwissen kein einzelnes `p`, `q`, `d`, `e` oder `D` als Zeichen steht.
- `application` (am Ende der Einheit, FR-039): `{ question, answer, scene? }`. `question` zeigt, was man mit dem Gelernten in der Umgebung anfangen kann (zum Beispiel „Beim Basketball muss der Ball von oben durch den Ring …“), `answer` ist eine kurze Beispielantwort, die der Schüler erst auf Wunsch aufklappt. Die Frage ist offen: Sie wird **nicht ausgewertet, gibt keinen Stern und hat keinen Zeitdruck**. `scene` zeigt, wo es die Aussage trägt, eine Szene mit anderen Werten als in der Einheit; sie wird wie jede Szene geprüft (nächster Punkt). `ApplicationQuestion` zeigt die Frage unter dem Ergebnis auf dem Abschlussbild.
- `scene` (optional an `intro`, an `application`, an jedem Kontext in `contexts` und an jedem Schritt der `theory`): `{ id, params, view? }`, ein Verweis auf eine Szene des Szenenvertrags (`app/lib/scene/contract.ts`). `id` ist die Kennung der Szene (zum Beispiel `throw`), `params` sind die Werte in der Sprache der Mathematik (die Namen und Bereiche stehen im Vertrag der Szene, zum Beispiel `peak`, `distance`), `view` wählt eine Ansicht der Szene (zum Beispiel `freethrow` oder `freekick`), ohne sie die erste. Ein Schritt zeigt seine eigene Szene, sonst die Szene seines Kontexts (`contextId`). `UnitIntro` zeigt die Szene des Einstiegs nach dem Einstiegssatz, `TheoryStep` über dem Gedanken. Eine Szene hat einen Zweck in einem Satz (FR-004); Einstieg und Schritte setzen sie nur, wenn sie die Aussage trägt.
- Ein Kontext mit `scene` und echten Größen in `values` nennt ihre Quelle: `source: { title, url?, retrieved }` (Regelwerk oder Tabelle, aus der die Größe gelesen wurde, und das Abrufdatum). Ohne `scene` ist `source` freiwillig. Maße, die nicht an der Quelle geprüft sind, stehen nicht in `values`, sondern werden in der Szene als „ungeprüft“ gekennzeichnet und im Text des Kontexts als „angenommen“ oder „etwa“.
- **Zahlen der Einheit und der Szene stimmen überein** (FR-004, FR-040): Wo ein Kontext eine Szene zeigt und die Einheit mit derselben Parabel rechnet, steht ein Test neben der Einheit (zum Beispiel `05-quadratische-gleichungen/unit.scene.test.ts`), der aus dem Text der Einheit (die Gleichung, ihre Lösungen) und unabhängig davon aus dem Modell der Szene (`modelOf`: Nullstellen, Scheitelpunkt, Höhe am Ziel) dieselben Zahlen berechnet und vergleicht. Die Einheit nennt in einem Satz die Grenzen des Modells (kein Luftwiderstand, der Ball zählt als Punkt).
- Eine Einheit setzt die Szene „throw“ nur ein, wenn ihre Parabel stimmt: Die Wurfbahn öffnet sich nach unten, die Normalparabel `y = (x + d)² + e` nach oben. Einheiten vor dem Faktor `a` zeigen sie nicht; Maße der Lebenswelt (zum Beispiel ein Maßstab des Plans) stehen im Text, damit der Schüler nichts Unwirkliches liest.
- `activation`: ein Vorwissensimpuls oder eine Frage zum tragenden Kontext; optional `reveal`, womit der Schüler seinen Gedanken nach dem Überlegen vergleicht.
- `theory`: Folge von `TheoryStep` mit je einem Gedanken (FR-003). Genau ein Schritt trägt die veränderbare Darstellung mit zwei Reglern und einer Aufgabe zum Ausprobieren (`challenge`). Mindestens zwei Kontexte und eine abstrakte Fassung (FR-004).
- `workedExample`: Zeilen eines gelösten Beispiels mit Begründung je Zeile, die Oberfläche deckt sie einzeln auf.
- `guidedPractice`: Aufgaben mit Lücken und Hilfeleiter, sofortige Rückmeldung je Zeile (FR-037).
- `freePractice`: gemischte Aufgaben ohne Lücken, Rückmeldung nach „Abgeben“.
- `finalRecall`: Aufgaben ohne Hilfen, Grundlage für ★1.

`released: false` (Standard) hält die Einheit aus der Oberfläche heraus, außer im Entwicklungsmodus (dort nur, wenn ihre Aufgabentypen einen gültigen Hash haben). Ein Mensch setzt `released: true` nach Durchsicht der Erklärungen.

## 3. Aufgabentyp

```text
TaskType {
  id, goalId, kind: "recall" | "procedure" | "deepening",
  aids: "none" | "calculator",       // "none": ohne Rechenhilfsmittel lösbar (Themen-Check, FR-013)
  answerForm: "number" | "numbers" | "choice" | "term" | "solutionSet" | "path",
  parameters: { name: { range, step?, constraints }[] },
  generate(seed): Task                // reiner Ablauf: gleicher Startwert, gleiche Aufgabe
  solve(task): Solution               // deterministisch, über den Prüfer; Zeilen des Musterwegs in `modelSteps`
  hints: [hint, partialStep, modelSolution]   // genau drei Stufen (FR-010)
  typicalErrors: TypicalError[]
  properties: Property[]              // vorgesehene Eigenschaften der Varianten (FR-031)
}
```

Antwortformen: `number` (eine Zahl), `numbers` (benannte Zahlenfelder, zum Beispiel die beiden Koordinaten eines Scheitelpunkts oder `x₁` und `x₂`), `choice` (Auswahl), `term`, `solutionSet`, `path` (Lösungsweg). Bei `numbers` nennt die Aufgabe ihre Felder in `Task.fields` (`id`, `label`, in der Reihenfolge der Anzeige) und die Lösung liefert in `Solution.fields` die richtige Zahl je Feld; `Solution.correct` ist dann die Antwort als Satz für die Musterlösung. Das Freigabe-Tor verlangt, dass die Felder der Lösung genau die Felder der Aufgabe sind.

Bei `path` liefert die Lösung `Solution.path` mit `start` (die Gleichung der Aufgabe in der Schreibweise der Schüler), `goal` (die Lösungsmenge, zum Beispiel `L = {2; -2}` oder `L = {}`), `parts` (die Bestandteile, die die Aufgabe verlangt, FR-030: `approach`, `transformations`, `result`, `solutionSet`, `check`, `answerSentence`), `model` (der Musterweg als Zeilen mit Umformungsangabe und Verzweigung, `PathLineInput`) und optional `gaps` (Indizes der Zeilen des Musterwegs, die in der geführten Übung leer bleiben). `Solution.correct` ist dann der Antwortsatz des Musterwegs. Beziehungen der Aufgabe wie `p = -6` oder `D = (p/2)^2 - q` stehen in `Solution.context.relations` (checker.md Abschnitt 3). Die typischen Fehler eines Wegtyps erzeugen ihre Fehlzeile aus der Zeile, aus der die Folgezeile entsteht (checker.md Abschnitt 5, Regel 5). Ihre Zeile steht wie bei einer Eingabe in der Schreibweise des Prüfers, nach dem Einsetzen der Beziehungen.

Regeln:
1. `generate` benutzt nur den Startwert, nie `Math.random()` oder die Uhr.
2. `properties` benennen, was jede Variante einhalten muss (ganzzahlige Lösungen bei Einstiegsaufgaben, `D < 0` bei diesem Typ, kein `a = 0`, kein unbeabsichtigtes `D = 0`). Eine Variante, die sie verletzt, wird von `generate` nie geliefert.
3. `solve` und die Prüfung der Antwort laufen über [checker.md](checker.md). Eine Aufgabe ohne `solve` wird nicht geladen.
4. Texte sind eigene Formulierungen; Hilfen und Fehlerhinweise sind neutral (FR-011).
5. Typen mit `kind: "deepening"` sind deterministisch nachrechenbar, ohne Freitext (FR-034).

## 4. Freigabe-Tor

`pnpm content:verify`:

1. lädt jeden Aufgabentyp und erzeugt mindestens 25 Varianten (SC-012 verlangt mindestens 10 verschiedene);
2. prüft jede Variante gegen die `properties`, löst sie mit `solve` und prüft das Ergebnis mit der Kreuzprobe des Prüfers (checker.md Abschnitt 7);
3. prüft für jeden `typicalError`, dass seine erzeugte Fehlzeile **nicht** gleichwertig zur richtigen Zeile ist und dass der Prüfer sie mit der richtigen `errorKind` erkennt; bei `path` zusätzlich, dass jede Zeile des Musterwegs gültig und der Weg vollständig ist, dass die Lücken Zeilen des Musterwegs sind und dass jede Fehlzeile, an die Stelle der Folgezeile gesetzt, als erste fehlerhafte Zeile erkannt und mit der richtigen `errorKind` benannt wird;
4. schreibt bei Erfolg den Hash der Typdefinition nach `verified.json`.

Dazu prüft das Laden des Inhalts (und damit `content:verify` und jeder Test, der ihn lädt) die Szenen (`app/content/sceneRefs.ts`): Die Szene existiert, die Ansicht existiert, jeder Wert gehört zur Szene und liegt in seinem Bereich (in dem der Ansicht, wenn sie ihn einengt), die Szene lässt die Werte zusammen zu (`validate`), und ein Kontext mit Szene und Größen nennt eine `source`. Ein Inhalt, der das nicht erfüllt, wird nicht geladen; `verified.json` ändert das nicht.

Die Anwendung bietet einen Aufgabentyp nur an, wenn sein aktueller Hash in `verified.json` steht. Das gilt auch im Entwicklungsmodus; dort werden zusätzlich nur die nicht freigegebenen **Einheiten** angeboten. Ein Test schlägt fehl, wenn eine freigegebene Einheit einen Aufgabentyp ohne gültigen Eintrag verwendet (SC-002).

## 5. Was Inhalte nie enthalten

- Fotos, Scans oder Texte der privaten Aufzeichnungen (FR-021); `.gitignore` hält `material/`, `signal-*.jpg` und `*_entpackt/` heraus.
- Termine, Klassenarbeiten oder eine Reihenfolgepflicht (Annahmen der Spec).
- Personenbezogene Angaben.
