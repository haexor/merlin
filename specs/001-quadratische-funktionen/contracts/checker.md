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
equivalentEquations(a, b, context) -> boolean           // Lösungsmengen gleich (eine Unbekannte)
solve(equation)              -> SolutionSet             // exakt, siehe 3
checkAnswer(task, answer)    -> AnswerVerdict           // Zahl, Auswahl, Term, Lösungsmenge
checkNumbers(task, boxes)    -> NumbersVerdict          // benannte Zahlenfelder (Antwortform numbers)
checkPath(task, lines)       -> PathVerdict             // Lösungsweg, Zeile für Zeile
```

`context` nennt die zulässigen Variablen, Beziehungen, die die Aufgabe vorgibt (zum Beispiel Nebenbedingung), und die Rundungsregel.

## 3. Zahlbereich und Gleichheit

- Zahlen sind `p + q·√r` mit rationalen `p`, `q` und quadratfreiem ganzem `r`, Summen mehrerer solcher Wurzeln eingeschlossen. Brüche sind exakte Verhältnisse zweier `bigint`.
- Terme sind Polynome über diesem Bereich in den Variablen der Aufgabe. Gleichheit ist Gleichheit der Normalform, nicht numerisch.
- Lösungen linearer, quadratischer und biquadratischer Gleichungen (mit Substitution) werden exakt bestimmt; `D < 0` ergibt die leere Menge, `D = 0` eine Lösung.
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

Eingabe: die Zeilen `L1 … Ln`, je Zeile Term oder Gleichung, optional Umformungsangabe, optional Verzweigung (`x₁`, `x₂`).

```text
LineVerdict = "valid" | "invalid" | "followUp" | "unreadable" | "unverifiable"
PathVerdict = { lines: LineVerdict[], firstInvalid?: number,
                errorKind?: TypicalErrorId, parts: Parts, complete: boolean }
```

Regeln:

1. **Anfang**: `L1` wird gegen die Aufgabenstellung geprüft. Ist `L1` nicht gleichwertig zur gestellten Gleichung oder Funktion, ist `L1` `invalid`.
2. **Schritt**: Für `k > 1` ist `Lk` `valid`, wenn `Lk` aus `Lk−1` folgt: gleiche Lösungsmenge (Äquivalenzumformung) oder eine zugelassene Folgerung mit Verzweigung (`x² = 4` → `x = 2` und `x = −2`; Wurzelziehen ergibt beide Äste). Eine zusammengefasste oder übersprungene Folge von Schritten ist ebenfalls `valid`, solange sie aus der Vorzeile folgt (FR-029).
3. **Fehler**: Folgt `Lk` nicht aus `Lk−1`, ist `Lk` `invalid`. `firstInvalid` ist der kleinste solche Index (FR-028).
4. **Folgefehler**: Eine Zeile nach der ersten ungültigen, die **aus der fehlerhaften Zeile** folgerichtig ist, ist `followUp`, nicht `invalid`.
5. **Fehlerart**: Zu `Lk−1` erzeugt jeder `TypicalError` der Aufgabe seine Fehlzeilen. Gleicht `Lk` einer davon, steht der `errorKind` im Urteil. Fehlt die Übereinstimmung, bleibt `errorKind` leer; der Prüfer rät nicht.
6. **Umformungsangabe**: Ist `| − 3` angegeben, wird zusätzlich geprüft, ob `Lk` das Ergebnis dieser Umformung auf `Lk−1` ist. Eine falsche Angabe bei sonst gültiger Zeile ergibt einen Hinweis auf die Angabe, keine ungültige Zeile.
7. **Bestandteile** (`parts`): Ansatz, Umformungen, Ergebnis, Lösungsmenge, Probe, Antwortsatz, soweit die Aufgabe sie verlangt (FR-030). Freitext (Antwortsatz, Begründung) wird nicht bewertet (Annahme der Spec).
8. **`complete`**: wahr, wenn eine Zeile die Lösung der Aufgabe angibt und keine Zeile ungültig ist.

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
