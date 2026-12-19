# Contract: Prüfer für Antworten und Lösungswege

Vertrag der reinen Logik unter `app/lib/checker/` (geplant). Sie hat keine Abhängigkeit von Vue, Vault, Uhr oder Zufall und ist ohne Browser testbar. Sie bedient FR-007 bis FR-009, FR-025 bis FR-030, SC-010 und SC-011. Begründung der Bauweise: [research.md](../research.md) R1.

## 1. Eingabeschreibweise (Grammatik)

Dieselbe Schreibweise gilt in `TermAnswer`, `SolutionLine` und im Prüfer.

| Element | Schreibweisen | Hinweis |
| ------- | ------------- | ------- |
| Zahl | `3`, `-2`, `1,5`, `1.5`, `3/4` | Dezimalkomma und Dezimalpunkt gleichwertig |
| Variable | `x`, `a`, `b`, `d`, `e`, … | einzelne Buchstaben; welche Variablen zulässig sind, legt die Aufgabe fest |
| Rechenzeichen | `+ - * · : /` und Leerzeichen | `·`, `*` und Nebeneinanderstellen (`2x`) bedeuten Multiplikation |
| Potenz | `x^2`, `x²`, `(x-3)^2` | ganzzahlige nichtnegative Exponenten |
| Wurzel | `√5`, `sqrt(5)`, `√(x+1)` | nur in Zahlen und Termen, keine Wurzel aus Termen mit Variablen im Nenner |
| Klammer | `( )` | |
| Gleichung | `Term = Term` | genau ein Gleichheitszeichen |
| Umformungsangabe | `\| − 3`, `\| : 2`, `\| √`, `\| ·(−1)` | steht rechts neben der Zeile; optional |
| Scheitelpunkt | `S(−d \| e)` | wird als Wertepaar gelesen |
| Lösungsmenge | `L = {2; −2}`, `L = {}` | Reihenfolge gleichgültig |
| Indizes | `x₁`, `x_1`, `x1` | gleichbedeutend |

Eine Eingabe, die sich nicht lesen lässt, ergibt `unreadable` mit der Stelle und einem Grund. Sie ist **nie** „falsch“ (FR-008).

## 2. Funktionen

```text
parse(text, context)         -> Parsed | Unreadable
equalTerms(a, b)             -> boolean                 // exakte Normalform
equivalentEquations(a, b)    -> boolean                 // Lösungsmengen gleich (eine Unbekannte); wirft Unverifiable, wo nicht entscheidbar
compareEquations(a, b)       -> "equal" | "subset" | "superset" | "different" | "unverifiable"
solve(equation)              -> SolutionSet             // exakt, siehe 3; wirft Unverifiable
checkAnswer(task, answer)    -> AnswerVerdict           // Zahl, Auswahl, Term, Lösungsmenge
checkNumbers(task, boxes)    -> NumbersVerdict          // benannte Zahlenfelder (Antwortform numbers)
checkPath(task, lines, answerSentence?) -> PathVerdict  // Lösungsweg, Zeile für Zeile
```

`context` nennt die zulässigen Variablen, Beziehungen, die die Aufgabe vorgibt, und die Rundungsregel. Eine Beziehung ist eine Gleichung `Variable = Term` (`p = -6`, `D = (p/2)^2 - q`, `b = 10 - a`); der Prüfer setzt sie in jede Zeile eines Lösungswegs ein, sodass eine Zeile den Namen oder die Zahl schreiben darf. Beziehungen dürfen einander benutzen, aber keinen Kreis bilden.

## 3. Zahlbereich und Gleichheit

- Zahlen sind `p + q·√r` mit rationalen `p`, `q` und quadratfreiem ganzem `r`, Summen mehrerer solcher Wurzeln eingeschlossen. Brüche sind exakte Verhältnisse zweier `bigint`.
- Terme sind Polynome über diesem Bereich in den Variablen der Aufgabe. Gleichheit ist Gleichheit der Normalform, nicht numerisch.
- Lösungen linearer, quadratischer und biquadratischer Gleichungen (mit Substitution) und von Gleichungen, bei denen sich `x` ausklammern lässt (`x³ − 4x = 0`), werden exakt bestimmt; `D < 0` ergibt die leere Menge, `D = 0` eine Lösung. Das Vorzeichen von `D` und der inneren Lösungen entscheidet `signOf` exakt (Einschließung der Wurzeln, keine Rundung). Eine Gleichung, die an allen Stellen gilt (`x + 1 = 1 + x`), hat die Lösungsmenge „alle“.
- Gleichungen mit mehr als einer Unbekannten gelten nur als gleich, wenn sie bis auf einen Faktor ungleich null übereinstimmen; sonst sind sie verschieden. Sie werden nicht gelöst.
- Eine Dezimalzahl wird als Bruch gelesen (`1,5 = 3/2`). Wo die Aufgabe eine Rundung nennt, wird der **exakte** Wert auf die genannte Stellenzahl gerundet und mit der Eingabe verglichen, nicht umgekehrt.
- Reicht der Zahlbereich nicht (zum Beispiel Nenner mit mehreren verschiedenen Wurzeln), ergibt die Prüfung `unverifiable` und nie „falsch“. Die Zeile wird markiert und ist kein Fehler.

## 4. Urteil über eine Antwort

```text
AnswerVerdict = { status: "correct" | "wrong" | "unreadable",
                  errorKind?: TypicalErrorId, hint?: string, where?: Span }
```

- `correct`: mathematisch gleichwertig zur Lösung der Aufgabe (Bruch gegen Dezimalzahl gegen Wurzelform, vertauschte Reihenfolge der Lösungen, gleichwertige Termform).
- `wrong`: sonst. Gibt es eine hinterlegte typische Fehlvorstellung, deren erzeugte Fehlantwort der Eingabe entspricht, steht ihr `errorKind` und `hint` im Urteil (FR-009). Es gibt keinen Text ohne belegte Ursache.
- `unreadable`: nicht lesbar, mit der Stelle.

**Benannte Zahlenfelder** (`numbers`, FR-025, zum Beispiel Scheitelpunkt `S(x | y)` oder `x₁` und `x₂`): Jedes Feld wird wie eine einzelne Zahl gelesen (Bruch, Dezimalzahl und Wurzelform gelten gleich). Die Felder sind benannt, eine richtige Zahl im falschen Feld ist falsch.

```text
NumbersVerdict = { status: "correct" }
               | { status: "wrong", fields: name -> "correct" | "wrong" | "unverifiable", errorKind?, hint? }
               | { status: "unreadable", fields: name -> { reason, where } }   // nur die nicht lesbaren Felder
               | { status: "unverifiable", reason }
```

Regeln: Ein Feld, das sich nicht lesen lässt (auch ein leeres oder fehlendes), macht die Antwort `unreadable`, nie falsch; die übrigen Felder werden weiter gelesen. Sonst entscheidet ein sicher falsches Feld (`wrong`, mit dem Urteil je Feld, damit die Oberfläche zeigen kann, welches Feld stimmt). Gibt es kein sicher falsches, aber ein nicht entscheidbares Feld, ist die Antwort `unverifiable`. Eine typische Fehlvorstellung wird nur genannt, wenn die **ganze** Antwort einer Fehlantwort entspricht, die der Fehler erzeugt (`produce` bekommt die richtigen Felder als Zeile der Art `numbers`, mit Termen je Feldname).

## 5. Urteil über einen Lösungsweg

Eingabe: die Zeilen `L1 … Ln`, je Zeile Term oder Gleichung (oder Lösungsmenge), optional eine Umformungsangabe, optional eine Verzweigung, und optional der Antwortsatz als Freitext.

```text
PathLineInput = { text, note?, branch? }          // branch: "x₁", "x₂" (eine Schreibweise, x1 = x₁ = x_1)
PathTask      = { start, goal: { kind: "solutionSet", set }, parts: PartId[], context, typicalErrors }
LineVerdict   = "valid" | "invalid" | "followUp" | "unreadable" | "unverifiable"
NoteVerdict   = "none" | "matches" | "mismatch" | "unreadable" | "unchecked"
PartStatus    = "ok" | "faulty" | "missing" | "unchecked"
PathVerdict   = { lines: LineVerdict[], notes: NoteVerdict[], problems: ({reason, where} | undefined)[],
                  firstInvalid?: number,           // Index in lines, ab 0; die Datenbank (first_error_line) zählt ab 1
                  errorKind?: TypicalErrorId, hint?: string,
                  parts: Partial<Record<PartId, PartStatus>>, complete: boolean }
```

`start` ist die gestellte Gleichung in der Schreibweise der Schüler, `goal.set` die Lösung als Menge (`L = {2; -2}`, `L = {}`). Ein Inhalt, dessen `start` oder `goal` sich nicht lesen lässt, ist ein Fehler des Inhalts: `checkPath` wirft dann `Error` (nie ein Urteil über den Schüler).

Zeilenarten (nach dem Einsetzen der Beziehungen aus `context`):

- **Zeile über die Unbekannte** (`chain`): folgt aus der Zeile davor, siehe Regeln.
- **Zeile mit Zahlen allein** (`auxiliary`, zum Beispiel `D = 4` oder `p = -6`) und **Probe** (`probe`, keine Variable geschrieben, zum Beispiel `4^2 - 16 = 0`): wahr oder falsch. Eine wahre Zeile ist `valid`, eine falsche `invalid` (nach einer ersten ungültigen Zeile `followUp`). Die nächste Zeile folgt **nicht** aus ihr, sondern aus der letzten Zeile über die Unbekannte.
- `x₁ = Wert` (Index an der Unbekannten, rechts nur Zahlen) gilt als Zeile `x = Wert` im Ast `x1`, auch ohne ausdrückliche Verzweigung.
- Mehrere Zeilen `x = Zahl` mit verschiedenen Zahlen, ohne Verzweigung unmittelbar nacheinander (nicht lesbare Zeilen unterbrechen die Folge nicht), gelten als Äste `x1`, `x2`, …: `x² = 16`, dann `x = 4` und `x = -4` ist dasselbe wie `x₁ = 4` und `x₂ = -4`. Eine einzelne solche Zeile bleibt ohne Ast und folgt nicht (siehe Schritt 2).

Regeln:

1. **Anfang**: `L1` wird gegen `start` geprüft. Ist `L1` nicht gleichwertig zur gestellten Gleichung (oder ein Ast davon, siehe 2), ist `L1` `invalid`.
2. **Schritt**: Eine Zeile folgt aus der Zeile davor **im selben Ast** (ohne Ast: aus der letzten Zeile ohne Ast), wenn sie dieselbe Lösungsmenge hat (Äquivalenzumformung; zusammengefasste oder übersprungene Schritte sind gültig, FR-029) oder, als **Ast**, eine echte Teilmenge davon (`x² = 4` → `x₁ = 2` und `x₂ = −2`). Dieselbe Folgerung ohne Ast (`x² = 4` → `x = 2`) folgt nicht. Gleiche Lösungsmengen heißt: dieselben Lösungen; mehr oder andere Lösungen folgen nicht (auch nicht mit Ast). Nicht lesbare Zeilen werden übersprungen: die nächste Zeile folgt aus der letzten lesbaren. Es gibt eine Verzweigungsebene.
3. **Fehler**: Folgt eine Zeile aus keiner der Zeilen, aus denen sie folgen könnte (der Zeile davor, sofern sie nicht ungültig ist, und der letzten gültigen Zeile), ist sie `invalid`. `firstInvalid` ist der kleinste solche Index (FR-028).
4. **Folgefehler**: Eine Zeile nach der ersten ungültigen, die aus der **fehlerhaften Zeile** folgt, ist `followUp`, nicht `invalid`. Eine Zeile, die zur richtigen Zeile zurückkehrt, ist `valid`. Fehler in einer Zeile mit Zahlen allein (`D`) werden in den Zeilen danach nicht als Folgefehler erkannt; die erste ungültige Zeile bleibt davon unberührt.
5. **Fehlerart**: Zu der Zeile vor der ersten ungültigen Zeile erzeugt jeder `TypicalError` der Aufgabe seine Fehlzeilen. Gleicht die erste ungültige Zeile einer davon (gleiche Lösungen, in jeder Schreibweise), steht der `errorKind` und der `hint` im Urteil. Fehlt die Übereinstimmung, bleiben beide leer; der Prüfer rät nicht. Ein Fehler wird nur für die erste ungültige Zeile genannt.
6. **Umformungsangabe**: Die Angabe steht an der Zeile, **auf die die Umformung angewandt wird**, wie in den Aufzeichnungen (`x + 3 = 5 | − 3`, darunter `x = 2`). Sie wird mit der Zeile verglichen, die aus dieser Zeile folgt (bei einer Verzweigung mit jedem Ast): jede Seite der nächsten Zeile muss das Ergebnis der Umformung auf der entsprechenden Seite sein (Normalform); `| √` verlangt Seiten, deren Quadrat die Seiten davor sind. Eine falsche Angabe bei sonst gültiger Zeile ergibt `mismatch`, einen Hinweis auf die Angabe, keine ungültige Zeile. Eine nicht lesbare Angabe ist `unreadable`; eine, die sich nicht anwenden lässt (letzte Zeile, andere Zeilenart, außerhalb des Zahlbereichs), ist `unchecked`.
7. **Bestandteile** (`parts`, nur die, die die Aufgabe verlangt): `approach` (erste Zeile über die Unbekannte), `transformations` (weitere Zeilen und Zeilen mit Zahlen allein), `result` (`x = Zahl`, auch als Ast), `solutionSet` (Zeile `L = {…}`), `check` (Probe), `answerSentence` (Freitext, nie bewertet: `unchecked`, wenn etwas dasteht, sonst `missing`). `ok`: da, keine ungültige Zeile; `faulty`: enthält eine ungültige Zeile oder einen Folgefehler; `missing`: keine Zeile dieser Art; `unchecked`: nur Zeilen, die der Prüfer nicht entscheiden konnte. Der Prüfer vergibt weder Noten noch Punkte (FR-030).
8. **`complete`**: wahr, wenn keine Zeile ungültig ist, mindestens eine gültige Zeile Lösungen angibt (Zeile `x = Zahl` oder Lösungsmenge) und alle so angegebenen Lösungen zusammen genau die Lösungsmenge `goal` sind. Fehlt ein Ast, ist der Weg nicht vollständig, obwohl keine Zeile falsch ist. Bei leerer Lösungsmenge verlangt `complete` eine Zeile `L = {}`.

Was der Prüfer nicht entscheiden kann, ist nie falsch: Eine Zeile, die außerhalb des Zahlbereichs liegt, oder deren Schritt gegen keine der möglichen Vorzeilen entschieden werden kann, ist `unverifiable`. Eine nicht lesbare Zeile ist `unreadable` mit Grund und Stelle (`problems`).

## 6. Zeitpunkt der Rückmeldung (FR-037)

Der Prüfer urteilt immer vollständig. **Wann** die Oberfläche das Urteil zeigt, entscheidet die Phase:

| Phase | Zeitpunkt |
| ----- | --------- |
| `guided` (geführte Übung) | sofort je Zeile |
| `free`, `final`, `check`, `repetition`, `deepening` | erst nach „Abgeben“; vorher nur `unreadable` am Feld |

Nach der Auswertung kann der Schüler Zeilen ändern und erneut abgeben; die Musterlösung wird danach angeboten (FR-010). Jede Abgabe ist ein eigener Versuch mit `help_level` und Phase.

## 7. Gütekriterien und Prüfung

| Eigenschaft | Prüfung |
| ----------- | ------- |
| Gleichheit der Terme exakt | Tabellentests plus Kreuzprobe: Auswertung an mindestens 50 zufälligen rationalen Stellen mit festem Startwert muss denselben Wahrheitswert ergeben |
| Lösungsmengen | Tests je Sonderfall: `D < 0`, `D = 0`, `p = 0`, `q = 0`, Faktor `a ≠ 1`, biquadratisch mit negativer innerer Lösung |
| SC-010 | Satz fehlerhafter Wege: richtiger Weg wird je Aufgabentyp durch einen Fehler aus der Fehlerliste verändert (fester Startwert), Treffer der ersten ungültigen Zeile ≥ 90 % |
| SC-011 | Satz gültiger, aber abweichender Wege (anderes Verfahren, zusammengefasste Schritte), mindestens 95 % nicht als falsch gewertet |
| Nie falsch bei Unsicherheit | Jeder Fall mit `unverifiable` wird nicht als `invalid` ausgegeben (Eigenschaftstest) |
| Keine Wartezeit | Jede Prüfung einer Zeile läuft in einer Zeitgrenze, die der Test misst (`tests/perf/`) |
