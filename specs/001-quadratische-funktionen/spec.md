# Feature Specification: Merlin, Fundament und erstes Thema quadratische Funktionen

**Feature Branch**: `001-quadratische-funktionen`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Merlin, eine Lernapp als haextension für haex-vault, Fundament (Feature 001, erster Anwendungsfall). Merlin ist zuerst für einen Schüler der 9. Klasse eines Gymnasiums in Sachsen gedacht, später für alle Schüler und alle Bundesländer. Der erste Anwendungsfall ist die Vorbereitung auf eine Mathematik-Klassenarbeit über quadratische Funktionen am 17.12.2026; die Aufzeichnungen des Schülers (private Handschrift-Fotos, nicht Teil des Repositories) sind die inhaltliche Grundlage. Der Stoff kommt in kleinen bis mittleren Lerneinheiten, jede mit Theorieteil (Konzept und Ablauf anschaulich und interaktiv erklärt, Beispiele mit Realitätsbezug zur Altersgruppe statt abstrakt, aber ohne ablenkende Zierdetails) und Übungsteil. Der Aufbau einer Einheit folgt dem Forschungsstand aus docs/research (Abschnitt „Abgeleitete Designprinzipien für Merlin“): erklären, gelöstes Beispiel, geführte Übung mit erklärendem Feedback, gemischte Übung, Abschlussabruf, zeitversetzte Wiederholung. Inhaltlich deckt der erste Stoffumfang ab, was in den Aufzeichnungen steht: Normalparabel verschieben (Scheitelpunkt), Strecken, Stauchen und Spiegeln mit dem Faktor a, Scheitelpunktform und allgemeine Form, quadratische Ergänzung, quadratische Gleichungen (Sonderfälle, p-q-Formel, Diskriminante, Mitternachtsformel, biquadratische Gleichungen mit Substitution), Linearfaktorform und Satz von Vieta, Extremwertaufgaben (Strategie in sechs Schritten). Nicht Teil dieser Spec: Exponentialfunktionen, lineare Funktionen, andere Fächer und andere Bundesländer, KI-Tutor oder Chat, automatische Erzeugung von Einheiten aus Material (Autorenwerkzeug), Eltern- oder Lehrersicht, Konten und Cloud-Synchronisation. Randbedingungen: läuft als haextension in haex-vault, muss offline funktionieren, speichert den Lernstand nur lokal und fragt keine personenbezogenen Daten ab. Mathematische Richtigkeit ist zentral: Aufgaben, Musterlösungen und Rückmeldungen müssen nachprüfbar korrekt sein und dürfen nicht von der Einschätzung eines Sprachmodells abhängen. Motivation ohne Druckmechanismen: keine Serien (Streaks) als Zwang, keine Leben oder Herzen, keine Ranglisten."

## Clarifications

### Session 2026-12-16

- Q: Welche Gebiete sind Stoff der Klassenarbeit am 17.12.2026, und wie wird danach priorisiert? → A: Merlin wird nicht auf einzelne Klassenarbeiten zugeschnitten, sondern nach Themen aufgebaut. Das erste Thema ist „Quadratische Funktionen“ mit allen sieben Stoffgebieten aus den Aufzeichnungen. Es gibt keine Termine, keinen Lernplan auf eine Arbeit hin und keine Priorisierung nach Prüfungsstoff. Welche Einheiten und Aufgaben der Schüler bearbeitet, entscheidet er selbst. Der Hinweis auf die Klassenarbeit in der Eingabe oben ist damit überholt. Ein gezieltes Üben für einen Anlass, bei dem Nutzer selbst festlegen, wofür sie üben wollen (zum Beispiel für eine Klassenarbeit), ist als späteres Feature vorgesehen und nicht Teil dieser Spec.
- Q: Wie gibt der Schüler seine Antworten bei Aufgaben ein? → A: Mischform je Aufgabentyp: Zahlenfelder für Werte, Auswahl für Entscheidungen, freie Termeingabe, wo ein Term das Ergebnis ist. Zusätzlich, auf Wunsch des Nutzers, schreibt der Schüler bei Verfahrensaufgaben seinen Lösungsweg Zeile für Zeile auf. Merlin prüft jede Zeile und benennt, wo der Weg falsch abbiegt, weil in Klassenarbeiten der Weg bewertet wird und „Ergebnis falsch“ allein nicht weiterhilft. Reines Multiple Choice genügt dafür nicht.
- Q: Soll die zeitversetzte Wiederholung dieselbe Aufgabe noch einmal stellen oder eine neue Aufgabe vom gleichen Typ? → A: Eine neue Variante des gleichen Aufgabentyps mit anderen Zahlen. Damit wird das Verfahren geübt statt eine gemerkte Lösung, und Aufgaben müssen aus Parametern erzeugbar sein.
- Q: Darf der Lernstand über die Synchronisation von haex-vault zwischen den Geräten des Nutzers abgeglichen werden, oder bleibt er strikt auf einem Gerät? → A: Merlin sendet selbst nichts. Der Lernstand liegt im Vault des Nutzers und wird nur abgeglichen, wenn der Nutzer die Synchronisation von haex-vault aktiviert hat. Der Lernstand muss deshalb so gespeichert werden, dass sich Änderungen von zwei Geräten ohne Verlust zusammenführen lassen.
- Q: Wie zeigt Merlin den Fortschritt je Stoffgebiet an, und wofür gibt es Sterne? → A: Als Sterne je Stoffgebiet, nach dem Vorbild von Lern-Apps, aber nur für nachgewiesenes Verstehen und nie für die Menge des Übens. Auf Wunsch des Nutzers sind es bis zu fünf Sterne: die Sterne 1 bis 3 für Verstehen, Sicherheit und Festigung, die Sterne 4 und 5 für besonders schwierige Aufgaben und besonders tiefes Verständnis. Sterne werden nie abgezogen. Ein Gebiet gilt mit drei Sternen als erarbeitet; die Sterne 4 und 5 sind freiwillige Vertiefung.
- Q: Wann zeigt Merlin „Für heute fertig“, und wer legt das Tagesziel fest? → A: Der Schüler wählt zu Beginn einer Sitzung sein Tagesziel selbst (nur Wiederholung, eine Einheit oder zwei Einheiten), mit einem Vorschlag als Voreinstellung. Ist das Ziel erreicht, erscheint „Für heute fertig“; Weitermachen bleibt erlaubt.

### Session 2026-12-16 (Gestaltung, `/speckit-design-init`)

- Q: Wo darf Merlin animieren? → A: Witzige Animationen bei Erfolgsmomenten, Übergängen und beim Begleiter Merlin; nicht beim Lesen, Rechnen oder bei der Rückmeldung zu einem Rechenschritt; alles abschaltbar, auch über die Systemeinstellung „Bewegung reduzieren“.
- Q: Wie stark ist Merlin als Figur in Feature 001 dabei? → A: Als dezenter Begleiter: Texte in Merlins Stimme, eine Figur, die bei Erfolg und Fehlern kurz reagiert, aber nie im Weg steht; Zauberer-Symbole sparsam.
- Q: Wann kommt die Avatar-Gestaltung mit Items für Lernerfolge? → A: Als eigenes Feature 003, nicht in dieser Spec. Items sind rein kosmetisch, nicht kaufbar und entstehen nur durch nachgewiesenes Verstehen, nicht durch die Menge des Übens.
- Q: Wann bekommt der Schüler Rückmeldung zu den Zeilen seines Lösungswegs? → A: Nicht sofort. Der Schüler soll seinen Weg zunächst selbst gehen, dabei Fehler selbst bemerken und korrigieren können. Was falsch war, zeigt Merlin nach „Abgeben“ in der Auswertung. Ausnahme ist die geführte Übung, dort sofort je Zeile, weil sie mit Lücken und Hinweisen arbeitet und sich Fehler nicht einüben sollen. Nach der Auswertung kann der Schüler verbessern und erneut abgeben.
- Q: Wie sind Aufgabe und Lösung auf dem Bildschirm angeordnet? → A: Als getrennte Tabs „Aufgabe“ und „Lösung“, der Lösungsweg auf Seiten in Heft-Optik (nach dem Vorbild von haex-notes) und mit mehreren Seiten, wenn der Weg lang ist. Die Aufgabenstellung bleibt auf jeder Lösungsseite sichtbar.
- Q: Zählt eine nach der Auswertung verbesserte Abgabe für einen Stern? → A: Nein. Ein Versuch ist eine Abgabe je Aufgabe; für die Sterne zählt die erste Abgabe. Die verbesserte Wiederabgabe wird als eigener Versuch gespeichert und dient dem Lernen, nicht dem Stern.
- Q: Welche Farbe haben die Sterne? → A: Gold, als feste Rolle, die der Nutzer nicht ändert.
- Q: Hauptgeräte und Basis der Oberfläche? → A: Tablet und Computer; auf dem Smartphone muss es ebenfalls funktionieren. Basis ist die UI-Bibliothek haex-ui; Merlin ergänzt nur, was dort fehlt.

### Session 2026-12-17 (Rückmeldungen aus dem ersten Durchgang im Vault)

- Q: Wie nah an der Lebenswelt der Schüler sollen die Beispiele sein? → A: So nah wie möglich. Ein Beispiel wie „ein Ball wird geworfen“ ist zu blass. Gewollt sind Situationen aus der Umgebung der Schüler (zum Beispiel ein Freistoß, ein Korbwurf oder ein Aufschlag im Ballsport), mit **realistischen Größen**, und der Schüler soll mit dem Gelernten etwas in seiner Umgebung anfangen können (vorhersagen, entscheiden, einstellen). Welcher Ballsport es ist, ist zweitrangig. Die Mathematik ist dieselbe.
- Q: Wie beginnt eine Einheit? → A: Mit einem Einstieg vor der ersten Frage: das Thema, warum es sich lohnt, was man danach kann, was man vorher wissen sollte und wie es abläuft. Er benutzt keine Zeichen, die erst später erklärt werden.
- Q: Wo steht der Weg aus der Einheit zurück zur Übersicht, und kann man in der Einheit zurückgehen? → A: „Zur Übersicht“ steht oben in einer Werkzeugleiste, nicht im Fuß. Man kann jederzeit einen Schritt zurückgehen, auch in die Phase davor; eine abgegebene Aufgabe bleibt abgegeben (die erste Antwort zählt).
- Q: Welche Rolle haben Animationen und Visualisierungen? → A: Eine große: Beispiele sollen als kleine, steuerbare Szenen ablaufen (zum Beispiel ein Wurf, dessen Flugbahn zur Parabel wird). Das System dafür soll **fächerübergreifend** tragen (später etwa Figuren und Handlungen in Geschichte, Versuchsaufbauten in Physik, Tiere, Pflanzen und Vorgänge in Biologie) und einheitlich aussehen. Siehe FR-039 und FR-040.
- Q: Welche Rolle hat Merlin in den Szenen? → A: Er ist die durchgehende Figur, die den Schüler überall hin begleitet, und er tritt in Szenen als Akteur auf (zum Beispiel wirft er den Ball). Er muss dafür animierbar sein (Posen, Gliedmaßen, Farben aus den Tokens). Die Figur bleibt in allen Fächern dieselbe.
- Q: Welche Werkzeuge sind erlaubt? → A: Keine proprietäre Software und kein Konto-, Cloud- oder Abo-Zwang, weder zum Bauen noch im Betrieb. Offene Werkzeuge und freie Lizenzen. WebAssembly ist in der Laufzeit erlaubt und darf bei Bedarf genutzt werden (sie soll im Vault getestet werden). Hilfsdienste wie Higgsfield sind optional als Entwurfshilfe, wenn die Ergebnisse als freie Dateien eingecheckt werden und nichts davon zum Bauen oder zur Laufzeit nötig ist.
- Q: Welche Visualisierungen sollen später möglich sein? → A: Karten (politisch, topografisch, physisch, historisch) für Geographie und Geschichte, Figuren im Outfit der jeweiligen Epoche, vielleicht passende Musik; Versuchsaufbauten in Physik; Tiere, Pflanzen und Vorgänge in Biologie. Das gehört nicht in Feature 001; das System dafür (Szenenvertrag, Player, Stil, Quellenmanifest) wird aber fachneutral gebaut. Musik ist nur eine Idee: Wirkung auf das Lernen und Lizenzen sind erst zu prüfen (`docs/research/05-karten-und-klang.md`).
- Q: Wie soll der Inhalt langfristig aufgebaut sein? → A: Als **Themenbibliothek**: für möglichst jeden Themenkomplex Lektionen und Aufgaben, unabhängig von Bundesland und Klassenstufe. Darauf bauen **Lehrpläne** auf (je Bundesland, Schulform und Klassenstufe), die aus der Bibliothek die passenden Lektionen und Aufgaben auswählen und ordnen, und **eigene Lehrpläne**, die Schüler selbst mit Inhalten nach Wahl zusammenstellen. Das ist nicht Teil dieser Spec, aber diese Spec darf den Weg dorthin nicht verbauen (Annahme „Themenbibliothek und Lehrpläne“).
- Q: Kommen weitere Themen, etwa lineare Funktionen? → A: Ja, auch „Lineare Funktionen“ (Klasse 8) ist ein Thema. Es entsteht nach der Trennung von Bibliothek und Lehrplan als eigenes Feature, mit selbst geschriebenen Aufgaben.
- Q: Was wird aus einer früheren Lern-App zu linearen Funktionen übernommen? → A: Gute Ideen, nicht die Inhalte: ein Verfahrenskasten ohne Punktabzug, Graphen per Antippen zeichnen, eine Notizfläche je Aufgabe und eine Zahleneingabe, die die üblichen Schreibweisen versteht (FR-041 bis FR-044). Nicht übernommen werden Erfahrungspunkte, Ränge, Streak-Zähler und Punktabzug für Hilfen (FR-018) sowie alle Aufgabentexte und Bilder, die aus einem Lehrbuch stammen.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Eine Lerneinheit vollständig durcharbeiten (Priority: P1)

Der Schüler öffnet Merlin, wählt die Einheit „Normalparabel verschieben“ und arbeitet sie in einem Zug durch: kurze Aktivierungsfragen, Theorie in kleinen Schritten mit einer Darstellung, die er selbst verändern kann (er sagt vorher voraus, was passiert), ein vollständig vorgerechnetes Beispiel, geführte Aufgaben mit Lücken und Hinweisen, freie Aufgaben und zum Schluss ein kurzer Abruf ohne Hilfen. Bei jeder Antwort erfährt er sofort, ob sie stimmt, und bei einem typischen Fehler, was er vermutlich verwechselt hat. Die Einheit ist die Referenz für alle weiteren: Sie legt fest, wie sich eine Einheit anfühlt.

**Why this priority**: Ohne eine vollständige, wirksame Einheit gibt es nichts zu lernen. Sie liefert allein schon Nutzen und beweist den gesamten Aufbau (erklären, üben, prüfen, Lernstand speichern). Alle anderen Stoffgebiete wiederholen dieses Muster.

**Independent Test**: Der Schüler arbeitet die Einheit ohne Hilfe eines Erwachsenen durch (10 bis 15 Minuten). Danach ist der Lernstand für dieses Stoffgebiet gespeichert und beim nächsten Öffnen sichtbar.

**Acceptance Scenarios**:

1. **Given** der Schüler hat die Einheit noch nie geöffnet, **When** er sie startet, **Then** durchläuft er nacheinander Aktivierung, Theorie, gelöstes Beispiel, geführte Übung, freie Übung und Abschlussabruf, und jede Phase ist als solche erkennbar.
2. **Given** die Darstellung der Parabel in der Theorie, **When** der Schüler einen der beiden Regler verschiebt, **Then** ändert sich die Parabel, ihre Gleichung und ihr Scheitelpunkt sofort; stellt er die in der Aufgabe genannte Parabel ein, sagt die Darstellung das.
3. **Given** eine Aufgabe, **When** der Schüler eine falsche Antwort gibt, die einem hinterlegten typischen Fehler entspricht (zum Beispiel falsche Richtung der Verschiebung), **Then** erhält er einen Hinweis, der diesen Fehler benennt, aber nicht die Lösung verrät.
4. **Given** der Schüler unterbricht mitten in der Einheit, **When** er Merlin später wieder öffnet, **Then** kann er an der Stelle weitermachen, an der er aufgehört hat.

---

### User Story 2 - Lösungswege Schritt für Schritt aufschreiben und prüfen lassen (Priority: P2)

Bei Aufgaben, bei denen das Verfahren zählt (zum Beispiel Gleichungen lösen, quadratische Ergänzung, Extremwertaufgaben), schreibt der Schüler seinen Lösungsweg Zeile für Zeile auf, so wie in der Klassenarbeit. Neben eine Zeile kann er angeben, was er umgeformt hat (zum Beispiel „| − 3“ oder „| √“), wie in seinen Aufzeichnungen. Merlin prüft jede Zeile darauf, ob sie mathematisch aus der vorigen folgt. Statt „Ergebnis falsch“ sagt Merlin, bis wohin der Weg stimmt, in welcher Zeile er abbiegt und was dort vermutlich passiert ist (zum Beispiel ein Vorzeichen beim Auflösen einer Klammer). Ein anderer, aber richtiger Weg wird akzeptiert.

**Why this priority**: In Klassenarbeiten wird der Weg bewertet, nicht nur das Ergebnis, und die genaue Stelle eines Fehlers hilft dem Schüler mehr als der Hinweis, dass etwas nicht stimmt. Die Funktion baut auf den Aufgaben und der Rückmeldung aus Story 1 auf.

**Independent Test**: Der Schüler löst in einer Einheit zu Gleichungen eine Aufgabe mit Lösungsweg. Ein richtiger Weg wird bestätigt. Ein Weg mit einem eingebauten Vorzeichenfehler in Zeile 3 wird in Zeile 3 beanstandet.

**Acceptance Scenarios**:

1. **Given** eine Aufgabe mit Lösungsweg, **When** der Schüler Zeilen eingibt, **Then** kennzeichnet Merlin die Zeilen als gültig oder ungültig, aber zu dem Zeitpunkt, den FR-037 festlegt: in der geführten Übung sofort je Zeile, in der freien Übung, im Abschlussabruf und im Themen-Check erst nach „Abgeben“.
2. **Given** ein Weg mit einem Fehler in Zeile 3, dessen spätere Zeilen folgerichtig weiterrechnen, **When** Merlin ihn prüft, **Then** markiert es Zeile 3 als erste fehlerhafte Zeile, nennt die vermutete Fehlerart und kennzeichnet die späteren Zeilen als Folgefehler, nicht als eigene Fehler.
3. **Given** ein anderer richtiger Weg (anderes Verfahren oder zusammengefasste Schritte), **When** Merlin ihn prüft, **Then** wird er nicht beanstandet.
4. **Given** ein abgebrochener Weg, **When** der Schüler Hilfe verlangt, **Then** zeigt Merlin „bis hier korrekt“ und gibt einen Hinweis auf den nächsten Schritt, ohne die Lösung zu verraten.
5. **Given** ein vollständiger Weg, **When** Merlin ihn auswertet, **Then** weist es Ergebnis, Lösungsmenge, Probe und Antwortsatz als eigene Bestandteile aus, soweit die Aufgabe sie verlangt.
6. **Given** eine Aufgabe in der freien Übung, **When** der Schüler seinen Weg schreibt, **Then** bewertet Merlin die Zeilen nicht, solange er nicht abgibt, und er kann Zeilen jederzeit ändern und so selbst einen Fehler bemerken und korrigieren.
7. **Given** die Auswertung nach „Abgeben“ zeigt eine fehlerhafte Zeile, **When** der Schüler seinen Weg verbessert und erneut abgibt, **Then** wertet Merlin den verbesserten Weg aus, und die Musterlösung wird erst danach angeboten (FR-010).
8. **Given** ein langer Lösungsweg, **When** er sich über mehrere Seiten erstreckt, **Then** bleibt die Aufgabenstellung auf jeder Seite sichtbar und keine Zeile geht beim Blättern verloren (FR-038).

---

### User Story 3 - Das gesamte Thema „Quadratische Funktionen“ lernen (Priority: P3)

Der Schüler sieht eine Übersicht des Themas mit seinen Stoffgebieten und kann in beliebiger Reihenfolge Einheiten wählen. Zu jedem Gebiet zeigt Merlin einen einfachen Lernstand. Die Stoffgebiete sind: Normalparabel verschieben, Strecken/Stauchen/Spiegeln, Scheitelpunktform und allgemeine Form, quadratische Ergänzung, quadratische Gleichungen (Sonderfälle, p-q-Formel, Diskriminante, Mitternachtsformel, biquadratische Gleichungen), Linearfaktorform und Satz von Vieta, Extremwertaufgaben.

**Why this priority**: Ein Thema besteht aus mehreren Gebieten. Erst die Abdeckung des ganzen Themas macht Merlin zu einem Lernbegleiter für dieses Thema. Sie hängt von Story 1 ab, weil sie deren Muster wiederholt.

**Independent Test**: Der Schüler wählt eine beliebige Einheit außer der ersten und kann sie vollständig durcharbeiten; die Übersicht zeigt anschließend für dieses Gebiet einen geänderten Lernstand.

**Acceptance Scenarios**:

1. **Given** die Übersicht, **When** der Schüler ein Gebiet auswählt, **Then** startet die zugehörige Einheit, unabhängig davon, ob frühere Einheiten abgeschlossen wurden.
2. **Given** abgeschlossene Einheiten, **When** der Schüler zur Übersicht zurückkehrt, **Then** sieht er je Gebiet seinen Lernstand als bis zu fünf Sterne, nicht als Punktzahl, Prozentwert oder Rangfolge.
3. **Given** ein Gebiet mit mehreren Verfahren (zum Beispiel quadratische Gleichungen), **When** der Schüler es öffnet, **Then** ist es in mehrere kleine Einheiten gegliedert, nicht in eine lange.

---

### User Story 4 - Das Thema gemischt prüfen und Lücken erkennen (Priority: P4)

Der Schüler startet einen Themen-Check: eine gemischte Aufgabenrunde über mehrere Stoffgebiete des Themas, ohne Hilfen und zum Teil ohne Rechenhilfsmittel. Danach zeigt Merlin je Stoffgebiet, wie viele Aufgaben er ohne Hilfe richtig gelöst hat, hebt die schwächsten Gebiete hervor und verweist auf passende Einheiten. Der Schüler entscheidet selbst, ob und wann er sie bearbeitet.

**Why this priority**: Wer ein Thema durchgearbeitet hat, will wissen, wo er steht. Der gemischte Check ist außerdem selbst eine Übung, die verschiedene Aufgabentypen durcheinanderbringt. Er setzt voraus, dass Einheiten (Story 1 bis 3) vorhanden sind.

**Independent Test**: Der Schüler startet den Themen-Check, löst ihn und sieht danach eine Auswertung je Stoffgebiet sowie Verweise auf passende Einheiten.

**Acceptance Scenarios**:

1. **Given** der Themen-Check, **When** er startet, **Then** enthält er Aufgaben aus mehreren Stoffgebieten in gemischter Reihenfolge, ohne Hilfen, und ein Teil davon ist ohne Rechenhilfsmittel lösbar.
2. **Given** ein abgeschlossener Themen-Check, **When** die Auswertung erscheint, **Then** nennt sie je Stoffgebiet den Anteil der ohne Hilfe richtig gelösten Aufgaben und hebt die zwei bis drei schwächsten Gebiete hervor.
3. **Given** der Schüler hat erst einzelne Gebiete bearbeitet, **When** er den Themen-Check startet, **Then** kann er die Gebiete auswählen, die einbezogen werden, oder das ganze Thema wählen.
4. **Given** eine Auswertung, **When** der Schüler auf ein schwaches Gebiet tippt, **Then** gelangt er direkt zur passenden Einheit, ohne dass Merlin ihn dazu zwingt.

---

### User Story 5 - Gelerntes zeitversetzt wiederholen (Priority: P5)

Zu Beginn jeder Sitzung stellt Merlin drei bis fünf Abrufaufgaben aus Einheiten, die schon eine Weile zurückliegen. Aufgaben, die der Schüler nicht lösen konnte, kommen früher wieder; sicher gelöste später. Die Sitzung hat ein klares Ende („Für heute fertig“).

**Why this priority**: Wiederholung mit Abstand gehört zu den am besten belegten Wirkmechanismen, wirkt aber erst über mehrere Tage und setzt vorhandene Einheiten voraus. Für den Einsatz über ein Schuljahr ist sie zentral.

**Independent Test**: Nach Abschluss einer Einheit wird am nächsten Tag eine Wiederholung angeboten, die Aufgaben aus dieser Einheit enthält.

**Acceptance Scenarios**:

1. **Given** eine am Vortag abgeschlossene Einheit, **When** der Schüler Merlin öffnet, **Then** beginnt die Sitzung mit drei bis fünf Abrufaufgaben aus dieser Einheit, jeweils als neue Variante eines bereits geübten Aufgabentyps und nicht als bereits gesehene Aufgabe.
2. **Given** ein bei der Wiederholung falsch gelöster Aufgabentyp, **When** die nächste Wiederholung geplant wird, **Then** liegt er zeitlich früher als bei einem richtig gelösten.
3. **Given** der Schüler hat das Tagesziel erreicht, **When** er weiterarbeiten will, **Then** zeigt Merlin ein klares Ende der Sitzung, drängt aber nicht und blockiert nichts.
4. **Given** der Schüler öffnet Merlin für eine neue Sitzung, **When** die Sitzung beginnt, **Then** bietet Merlin ihm sein Tagesziel zur Auswahl an (nur Wiederholung, eine Einheit, zwei Einheiten) mit einer vorgeschlagenen Voreinstellung, und er kann sie ohne Umweg übernehmen.

---

### Edge Cases

- **Äquivalente Antworten**: Eine Lösung kann in verschiedenen richtigen Formen eingegeben werden (Bruch, Dezimalzahl, Wurzelausdruck, vertauschte Reihenfolge von x₁ und x₂, Mengenschreibweise L = {−8; 2}). Richtige Antworten dürfen nicht wegen der Form als falsch gewertet werden.
- **Keine Lösung als richtige Antwort**: Bei negativer Diskriminante ist „keine Lösung“ (leere Lösungsmenge) die richtige Antwort und muss als solche eingebbar und erkennbar sein.
- **Eingabefehler statt Rechenfehler**: Eine nicht lesbare Eingabe (zum Beispiel unvollständiger Term) wird als Eingabeproblem gemeldet und nicht als falsche Mathematik gezählt.
- **Nicht lesbare Zeile im Lösungsweg**: Eine Zeile, die Merlin nicht als Term oder Gleichung lesen kann, wird als Eingabeproblem gemeldet und nicht als mathematischer Fehler; die übrigen Zeilen werden weiter geprüft.
- **Verzweigter Lösungsweg**: Wege, die sich verzweigen (zum Beispiel x₁ und x₂ nach dem Wurzelziehen, wie in den Aufzeichnungen), sind als getrennte Äste eingebbar und werden je Ast geprüft.
- **Text im Lösungsweg**: Antwortsätze und Begründungen in Worten werden nicht mathematisch bewertet; Merlin zeigt nach dem Versuch eine Musterformulierung zum Vergleich.
- **Aufgeben**: Der Schüler gibt eine Aufgabe auf. Die Musterlösung erscheint erst nach mindestens einem eigenen Versuch oder einer ausdrücklichen Aufgabe, und die Aufgabe zählt dann als nicht gelöst.
- **Abbruch und Neustart**: Schließt der Schüler Merlin mitten in einer Aufgabe, gehen bereits gespeicherte Ergebnisse nicht verloren.
- **Kein Netz**: Alle Funktionen stehen ohne Internetverbindung zur Verfügung.
- **Lernstand weg**: Wird der Lernstand im Vault gelöscht, beginnt Merlin leer, ohne Fehlermeldung und ohne Absturz; der Verlust wird verständlich erklärt.
- **Zwei Geräte**: Wurde auf zwei Geräten unabhängig gelernt (bei aktivierter Vault-Synchronisation), vereinen sich beide Stände beim Abgleich ohne Verlust von Versuchen; danach zeigen beide denselben Lernstand.
- **Themen-Check ohne bearbeitete Gebiete**: Hat der Schüler noch nichts bearbeitet, bietet Merlin den Check trotzdem an und erklärt, dass er dann als Standortbestimmung dient.
- **Lücken oder Widersprüche in den Aufzeichnungen**: Wo Aufzeichnungen unvollständig oder in sich widersprüchlich sind, wird der Inhalt vor der Freigabe vom Autor geklärt und nicht stillschweigend übernommen (siehe Assumptions).
- **Kleiner Bildschirm**: Die Darstellung der Parabel und die Eingabe sind auf einem Tablet und einem Smartphone bedienbar, nicht nur auf einem großen Bildschirm.

## Requirements *(mandatory)*

### Functional Requirements

**Aufbau der Einheiten**

- **FR-001**: Jede Einheit MUSS genau ein Lernziel behandeln (ein Konzept oder ein Verfahren) und eine geschätzte Dauer von etwa 10 bis 15 Minuten haben; größere Themen MÜSSEN in mehrere Einheiten zerlegt sein.
- **FR-002**: Jede Einheit MUSS die Phasen Aktivierung, Theorie, gelöstes Beispiel, geführte Übung, freie Übung und Abschlussabruf in dieser Reihenfolge enthalten.
- **FR-003**: Die Theorie MUSS aus kurzen Schritten mit je einem Gedanken bestehen und eine zentrale, vom Schüler veränderbare Darstellung enthalten: zwei Regler, deren Wirkung er sofort im Bild sieht, sodass er damit spielen und den Einfluss der Werte selbst erkennen kann. Eine Aufgabe zum Ausprobieren („Stell die Regler so ein, dass …“) ist erlaubt; eine Vorhersage vor dem Ausprobieren ist nicht verlangt (Entscheidung des Nutzers).
- **FR-004**: Jede Einheit MUSS einen tragenden Realitätskontext für die Altersgruppe verwenden, danach denselben Gedanken in einem zweiten Kontext und abstrakt zeigen; dekorative Details ohne mathematische Funktion MÜSSEN entfallen. Der Kontext MUSS aus der Umgebung der Schüler stammen (zum Beispiel Ballsport) und **realistische Größen** verwenden; woher eine Größe stammt, steht im Inhalt (Quelle), und wo das Modell vereinfacht (zum Beispiel ohne Luftwiderstand), sagt die Einheit es.
- **FR-039**: Jede Einheit MUSS einen Einstieg vor der ersten Frage haben (Thema, warum es sich lohnt, Ziele als „Du kannst …“, Vorwissen, Ablauf), der nur Zeichen benutzt, die der Schüler schon kennt, und mit einer Frage oder Aufgabe enden, die zeigt, was sich mit dem Gelernten in der Umgebung anfangen lässt (Anwendung). Der Schüler MUSS jederzeit einen Schritt zurückgehen können; „Zur Übersicht“ steht in einer Werkzeugleiste oben.
- **FR-040**: Beispiele DÜRFEN als **steuerbare Szene** ablaufen (Abspielen, Wiederholen, Regler zum Vor- und Zurückschieben der Zeit, bei Rechenszenen aus der Formel der Aufgabe berechnet statt als Film). Szenen MÜSSEN sich in denselben Bausteinen und in einem einheitlichen Stil beschreiben lassen, **unabhängig vom Fach**, ohne Farbwerte außerhalb der Tokens, mit Beschreibung als Text und mit einem sinnvollen Endzustand, wenn Bewegung ausgeschaltet ist (FR-036). Die Szene MUSS gegen das Modell der Aufgabe geprüft werden können, wenn sie Zahlen zeigt.
- **FR-041**: Zu einem Aufgabentyp DARF ein aufklappbarer **Verfahrenskasten** gehören: die Schritte des Verfahrens in Worten und ein kurzes gelöstes Beispiel mit anderen Zahlen. Er kostet nichts, zählt nicht als Hilfestufe (FR-010) und verrät nie das Ergebnis der gestellten Aufgabe. Im Abschlussabruf und im Themen-Check ist er nicht verfügbar. Das Beispiel im Kasten wird beim Prüfen des Inhalts nachgerechnet (FR-007).
- **FR-042**: Aufgaben DÜRFEN als **„Graph zeichnen“** gestellt werden: Der Schüler setzt Punkte im Koordinatensystem durch Antippen, und Merlin prüft gegen das Modell der Aufgabe (zum Beispiel, ob die Gerade oder Parabel durch die gesetzten Punkte die verlangte ist). Als Alternative MUSS die Eingabe der Koordinaten als Zahlen möglich sein (Tastatur und Bedienhilfen, FR-024). Der Graph zählt wie jede andere Antwort als Versuch.
- **FR-043**: Zu jeder Aufgabe MUSS eine freie **Notizfläche** zum Skizzieren und Kritzeln (Stift, Finger, Maus) bereitstehen. Sie wird nur lokal gespeichert, nicht bewertet und nicht erkannt, und sie bleibt beim Zurückgehen erhalten (FR-039).
- **FR-044**: Zahlenfelder MÜSSEN die Schreibweisen akzeptieren, die Schüler tatsächlich benutzen: Dezimalkomma und Dezimalpunkt, Brüche als a/b, verschiedene Minuszeichen, Leerzeichen und Tausendertrennung. Die Prüfung bleibt exakt (FR-007); eine gerundete Eingabe gilt wie in der Annahme „Rechenhilfsmittel“ nur dort, wo die Aufgabe Rundung zulässt.
- **FR-005**: Das erste Thema „Quadratische Funktionen“ MUSS alle sieben Stoffgebiete aus den Aufzeichnungen abdecken: Normalparabel verschieben, Strecken/Stauchen/Spiegeln, Scheitelpunktform und allgemeine Form, quadratische Ergänzung, quadratische Gleichungen mit Sonderfällen, p-q-Formel, Diskriminante, Mitternachtsformel und biquadratischen Gleichungen, Linearfaktorform und Satz von Vieta, Extremwertaufgaben. Die Reihenfolge der Bearbeitung bleibt dem Schüler überlassen.
- **FR-006**: Notation und Bezeichnungen MÜSSEN denen der Aufzeichnungen des Schülers entsprechen (zum Beispiel Scheitelpunkt S(−d | e), Diskriminante D = (p/2)² − q, Lösungsmenge L = {…}); gängige abweichende Namen (zum Beispiel „Mitternachtsformel“ neben „abc-Formel“) MÜSSEN benannt werden, sobald sie vorkommen.

**Aufgaben und Rückmeldung**

- **FR-007**: Für jede Aufgabe MUSS die richtige Lösung durch eine deterministische Nachrechnung bestimmbar sein, unabhängig von der Einschätzung eines Sprachmodells; Aufgaben, Musterlösungen und Rückmeldungen DÜRFEN NICHT zur Nutzung freigegeben werden, bevor diese Nachrechnung sie bestätigt hat.
- **FR-008**: Das System MUSS mathematisch äquivalente Eingaben als richtig erkennen (Bruch/Dezimalzahl/Wurzel, vertauschte Lösungsreihenfolge, gleichwertige Termformen) und eine nicht lesbare Eingabe von einer falschen Antwort unterscheiden.
- **FR-009**: Rückmeldungen MÜSSEN auf Schritt- oder Prozessebene erfolgen und, soweit für die Aufgabe hinterlegt, die konkrete typische Fehlvorstellung benennen; „falsch“ allein genügt nicht.
- **FR-010**: Hilfen MÜSSEN als Leiter angeboten werden (Hinweis, dann Teilschritt, dann Musterlösung); die Musterlösung DARF NICHT vor dem ersten eigenen Versuch erscheinen, außer der Schüler gibt die Aufgabe ausdrücklich auf.
- **FR-011**: Rückmeldungen MÜSSEN neutral formuliert sein und Lob auf Vorgehen und Aufgabe beziehen, nicht auf die Person.
- **FR-012**: Die Abschlussaufgaben und der Themen-Check MÜSSEN ohne Hilfen bearbeitbar sein; die Lösung erscheint dort erst nach dem Versuch.
- **FR-013**: Der Themen-Check MUSS Aufgaben aus mehreren Stoffgebieten des Themas mischen, einen Teil ohne Rechenhilfsmittel lösbar halten und anschließend je Gebiet den Anteil der ohne Hilfe gelösten Aufgaben ausweisen.

**Antwortformen und Lösungswege**

- **FR-025**: Aufgaben MÜSSEN Antworten in einer Mischform je Aufgabentyp erlauben: Zahlenfelder für Werte (zum Beispiel x₁, x₂, Scheitelpunkt), Auswahl für Entscheidungen (zum Beispiel Anzahl der Lösungen, Richtung einer Verschiebung) und freie Termeingabe, wo ein Term das Ergebnis ist. Reines Multiple Choice DARF NICHT die einzige Antwortform für Verfahren sein.
- **FR-026**: Für Aufgaben, bei denen das Verfahren zählt (mindestens Gleichungen lösen, quadratische Ergänzung, Scheitelpunktform bestimmen, Linearfaktorzerlegung, Extremwertaufgaben), MUSS der Schüler den Lösungsweg als Folge von Zeilen aufschreiben können. Je Zeile ist ein Term oder eine Gleichung eingebbar, optional mit einer Umformungsangabe wie „| − 3“ oder „| √“, wie in den Aufzeichnungen.
- **FR-027**: Das System MUSS jede Zeile eines Lösungswegs deterministisch daraufhin prüfen, ob sie mathematisch aus der vorherigen folgt, ohne Beteiligung eines Sprachmodells (FR-007).
- **FR-028**: Das System MUSS die erste fehlerhafte Zeile benennen und, soweit für den Aufgabentyp hinterlegt, die vermutete Fehlerart (zum Beispiel Vorzeichen beim Auflösen einer Klammer, fehlender Summand bei der quadratischen Ergänzung). Spätere Zeilen, die zum Fehler folgerichtig sind, MÜSSEN als Folgefehler gekennzeichnet werden, nicht als eigene Fehler.
- **FR-029**: Ein gültiger, aber abweichender Weg (anderes Verfahren, übersprungene oder zusammengefasste Schritte) DARF NICHT als falsch gewertet werden.
- **FR-030**: Bei Lösungswegen MUSS das System die Bestandteile getrennt ausweisen (Ansatz, Umformungen, Ergebnis, Lösungsmenge, Probe, Antwortsatz, soweit die Aufgabe sie verlangt). Es vergibt weder Schulnoten noch Schulpunkte.
- **FR-037**: Der Zeitpunkt der Rückmeldung zu den Zeilen eines Lösungswegs hängt von der Phase ab. In der geführten Übung (mit Lücken und Hinweisen) MUSS sie sofort je Zeile erscheinen, damit sich Fehler nicht einüben. In der freien Übung, im Abschlussabruf und im Themen-Check DARF Merlin die Zeilen erst nach „Abgeben“ bewerten; bis dahin zeigt es nur, ob eine Eingabe lesbar ist, und der Schüler kann seine Zeilen frei ändern. Nach der Auswertung MUSS der Schüler seinen Weg verbessern und erneut abgeben können, bevor die Musterlösung angeboten wird. Ein Versuch ist eine Abgabe je Aufgabe (in der geführten Übung der Abschluss der Aufgabe, nicht je Zeile). Für die Sterne zählt die **erste** Abgabe einer Aufgabe; eine verbesserte Wiederabgabe ist ein eigener Versuch, belegt aber keinen Stern (FR-033).
- **FR-038**: Aufgabe und Lösungsweg MÜSSEN getrennt erreichbar sein (Aufgabe | Lösung). Die Aufgabenstellung MUSS auf jeder Seite des Lösungswegs sichtbar bleiben, damit der Schüler sie beim Rechnen nicht aus den Augen verliert. Ein Lösungsweg MUSS sich über mehrere Seiten erstrecken können, ohne dass Zeilen verloren gehen.

**Aufgabenvarianten**

- **FR-031**: Aufgaben MÜSSEN je Aufgabentyp aus Parametern in Varianten erzeugt werden können. Jede erzeugte Variante MUSS die Nachrechnung nach FR-007 bestehen und die vorgesehenen Eigenschaften des Typs einhalten (zum Beispiel ganzzahlige Lösungen bei Einstiegsaufgaben, keine reelle Lösung bei einem Typ mit negativer Diskriminante, gleichbleibender Schwierigkeitsgrad innerhalb eines Typs). Varianten mit entarteten Werten (zum Beispiel unbeabsichtigt D = 0 oder a = 0) DÜRFEN NICHT erscheinen.

**Lernstand, Wiederholung, Sitzungen**

- **FR-014**: Das System MUSS den Lernstand je Lernziel im Vault speichern und je Stoffgebiet als Sterne (FR-033) anzeigen; unterbrochene Einheiten MÜSSEN fortsetzbar sein.
- **FR-015**: Das System MUSS Abrufaufgaben zeitversetzt wiederholen: Sitzungen beginnen mit drei bis fünf fälligen Aufgaben. Jede Wiederholung stellt eine neue Variante des fälligen Aufgabentyps, nicht die schon gesehene Aufgabe. Fehler führen zu früherer, sichere Lösungen zu späterer Wiederholung des Aufgabentyps. Die konkreten Abstände sind Startwerte und MÜSSEN anpassbar bleiben.
- **FR-016**: Das System MUSS nach einer Einheit oder einem Themen-Check eine nächste Einheit vorschlagen können (zum Beispiel für das schwächste Gebiet oder eine fällige Wiederholung). Der Schüler behält jederzeit die freie Wahl; Merlin schreibt keine Reihenfolge vor und kennt keine Termine.
- **FR-017**: Zu Beginn einer Sitzung MUSS der Schüler sein Tagesziel wählen können (nur Wiederholung, eine Einheit oder zwei Einheiten); Merlin schlägt eine Voreinstellung vor. Ist das Ziel erreicht, MUSS Merlin „Für heute fertig“ anzeigen. Weitermachen bleibt möglich; Merlin DARF den Schüler nicht zum Weitermachen drängen und nichts blockieren.
- **FR-033**: Das System MUSS je Stoffgebiet null bis fünf Sterne anzeigen, die ausschließlich für nachgewiesenes Verstehen vergeben werden, nie für Menge oder Dauer des Übens. Startwerte der Kriterien: ★ Abschlussabruf der Einheit ohne Hilfe bestanden; ★★ freie und gemischte Aufgaben ohne Hilfe bestanden, bei Verfahrensaufgaben mit fehlerfreiem Lösungsweg; ★★★ eine zeitversetzte Wiederholung nach mindestens einem Tag ohne Hilfe bestanden; ★★★★ Vertiefungsaufgaben mit Transfer bestanden (neuer Kontext, mehrere Schritte); ★★★★★ Aufgaben mit besonders tiefem Verständnis bestanden (zum Beispiel einen fremden, fehlerhaften Lösungsweg korrigieren, Rückwärtsaufgaben, Aufgaben, die mehrere Stoffgebiete verknüpfen). Die Sterne bauen aufeinander auf. Sterne DÜRFEN NICHT abgezogen werden; misslingt später eine Wiederholung, kommt der Aufgabentyp früher wieder, und das Gebiet zeigt neutral „Auffrischen“.
- **FR-034**: Ein Stoffgebiet MUSS mit drei Sternen als erarbeitet gelten. Die Sterne 4 und 5 sind freiwillige Vertiefung: Nichts wird ohne sie blockiert, und fehlende Sterne DÜRFEN NICHT als Pflicht oder Rückstand dargestellt werden. Vertiefungsaufgaben MÜSSEN deterministisch nachrechenbar sein (FR-007), eine Begründung in Freitext ist dafür keine Voraussetzung. Sie werden angeboten, sobald ein Gebiet drei Sterne hat.

**Begleiter und Animationen**

- **FR-035**: Merlin MUSS als wiederkehrende Figur auftreten, die den Schüler durch die ganze Einheit begleitet: Texte und Rückmeldungen in Merlins Stimme (freundlich, kurz, zauberhaft im Ton), dazu eine Figur, die bei Erfolg und Fehlern kurz reagiert. In Szenen (FR-040) DARF Merlin als Akteur auftreten (zum Beispiel wirft oder schießt er den Ball), wenn es die Aussage der Szene trägt. Die Figur DARF NICHT die Aufgabe oder die Darstellung verdecken. Mathematische Aussagen und Rückmeldungen bleiben neutral und genau (FR-009, FR-011); der Ton verändert keine Mathematik.
- **FR-036**: Animationen MÜSSEN auf Erfolgsmomente (zum Beispiel Stern gewonnen, Einheit geschafft), Übergänge und den Begleiter beschränkt sein. Während der Schüler liest, rechnet oder eine Rückmeldung zu einem Rechenschritt bekommt, DARF KEINE dekorative Animation laufen. Der Schüler MUSS Animationen abschalten können; zusätzlich MUSS Merlin die Systemeinstellung „Bewegung reduzieren“ beachten.

- **FR-045**: Merlin DARF als **räumliche (3D) Figur** dargestellt werden: niedlich und verspielt, mit weichen runden Formen, großen Augen und kleinen Eigenheiten (Blinzeln, Wippen, Hüpfen vor Freude). Der Stil ist an freundliche Lernfiguren angelehnt, ohne eine bestehende, geschützte Figur nachzubilden; Merlin bleibt ein kleiner Zauberer. Es MUSS **dieselbe Figur** in Begleiter, Szenen und Feier sein und dieselben Posen (FR-035, FR-040) zeigen. Die Figur MUSS **offline** laufen, ohne Konto, Dienst oder nachgeladene Dateien, und DARF die Bedienung nicht verlangsamen. Wo räumliche Grafik nicht zur Verfügung steht, MUSS die flache Figur an ihre Stelle treten; bei abgeschalteter Bewegung (FR-036) steht die Figur still, ohne dass etwas fehlt.

- **FR-046**: Texte und Darstellungen MÜSSEN **leicht lesbar und aufgeräumt** sein. Texte benutzen die Wörter der Lebenswelt der Schüler (zum Beispiel „Half Pipe“ statt „Mulde“), kurze Sätze und einen Einstieg aus einer Frage in höchstens zwei Sätzen; Lehrbuch- und Amtsdeutsch ist ein Fehler. Darstellungen tragen nur wenige kurze Beschriftungen direkt am Gegenstand, füllen ihre Fläche, und dieselbe Szene steht in einer Einheit nur einmal; Zahlen, Quellen und Modellannahmen sind auf Wunsch erreichbar, nicht ständig sichtbar. Die Regeln stehen in `DESIGN.md` (Abschnitte 11 und 12) und sind, soweit möglich, durch Tests geprüft.

- **FR-047**: Erklärungen MÜSSEN auf **Verstehen statt Auswendiglernen** zielen. Zu jeder Formel und jedem Verfahren zeigt die Einheit, woraus es entsteht und warum es gilt (Herleitung oder Entdeckung vor dem Merksatz), nennt die Grenze, in der es gilt, und enthält mindestens eine Aufgabe, die Begründen, Fehlersuchen oder einen anderen Lösungsweg verlangt statt bloßes Nachrechnen. Ein Alltagsbezug dient nur der Anschauung und ist nie Selbstzweck. Die Regeln stehen in `DESIGN.md` (Abschnitt 11).
- **FR-048**: Eine Einheit MUSS dem Schüler den Platz lassen und ihn führen. Es gibt keinen dauerhaften Kopf mit Figur und Fortschrittsbalken über dem Inhalt. Der Weg zurück zur Übersicht steht im Kopf des Vault-Fensters (wo der Host einen anbietet, sonst in einer schmalen Leiste der Seite). Die sechs Phasen der Einheit stehen dort als anklickbare Reihe, die aktuelle ist markiert, und der Schüler darf jede Phase direkt wählen. Innerhalb einer Phase zeigt der Fuß den Ort („Gedanke 3 von 9“).
- **FR-049**: Der Einstieg MUSS den Schüler ins Thema holen, bevor er etwas gefragt wird: zuerst worum es geht (zwei, drei Sätze in einfachen Worten) mit einem Bild der Sache, von der der Text spricht, dann die Frage der Einheit, danach was man kann, was man vorher wissen sollte und wie die Einheit abläuft. Spricht ein Text von einer Half Pipe oder einem Tal, zeigt das Bild sie im Koordinatensystem. Die Beispiele des Einstiegs (geworfener Ball, Wasserstrahl, Half Pipe) sind echte Fotos mit eingezeichneter Parabel, gleich groß; nur frei lizenzierte Bilder, mit sichtbarem Bildnachweis in der App.

**Motivation, Datenschutz, Betrieb**

- **FR-018**: Das System DARF KEINE Serien mit Verlust bei Pause (Streaks), keine Leben oder Herzen, keine Ranglisten, keine Vergleiche mit anderen, keine kaufbaren Vorteile, keine Belohnung allein für Teilnahme und keine Benachrichtigungen von sich aus verwenden. Fortschritt wird als eigener Lernstand je Stoffgebiet in Sternen gezeigt (FR-033).
- **FR-019**: Das System MUSS vollständig ohne Internetverbindung funktionieren.
- **FR-020**: Das System MUSS den Lernstand ausschließlich im Vault des Nutzers speichern. Merlin selbst DARF KEINE Daten an Dritte oder Dienste senden, DARF KEINE personenbezogenen Daten erfragen oder speichern, und es gibt keine Konten. Ein Abgleich zwischen Geräten geschieht ausschließlich über die Synchronisation von haex-vault und nur, wenn der Nutzer sie aktiviert hat.
- **FR-021**: Die Auslieferung DARF KEINE Fotos, Scans oder Kopien des privaten Unterrichtsmaterials enthalten; alle Texte, Beispiele und Aufgaben sind eigene Formulierungen.
- **FR-022**: Inhalte (Themen, Einheiten, Aufgaben, Kontexte) MÜSSEN so beschrieben sein, dass weitere Themen, Fächer und Bundesländer ergänzt werden können, ohne die Bedienoberfläche zu ändern.
- **FR-023**: Merlin MUSS als Erweiterung in haex-vault laufen und dessen Rahmen (Fenster, lokaler Speicher) nutzen.
- **FR-024**: Mathematische Ausdrücke MÜSSEN ohne Handschrift und ohne Spezialtastatur eingebbar sein.
- **FR-032**: Der Lernstand MUSS so gespeichert werden, dass Änderungen von zwei Geräten beim Abgleich ohne Verlust von Versuchen zusammengeführt werden und beide Geräte danach denselben angezeigten Lernstand haben.

### Key Entities

- **Lernender**: der einzige Nutzer einer Installation; Profil im Vault ohne personenbezogene Angaben, trägt den Lernstand.
- **Thema**: ein fachlicher Block der Themenbibliothek, der mehrere Stoffgebiete bündelt (erstes Thema: „Quadratische Funktionen“). Ein Thema gehört keinem Bundesland und keiner Klassenstufe; diese Zuordnung steht im Lehrplan.
- **Stoffgebiet**: ein Themenabschnitt aus den Aufzeichnungen (zum Beispiel „quadratische Ergänzung“), enthält mehrere Lernziele.
- **Lernziel**: ein Konzept oder Verfahren; Grundlage jeder Einheit und der Lernstandsanzeige; trägt als Metadatum die Zuordnung zum Lehrplan, sobald diese geprüft ist.
- **Einheit**: eine abgeschlossene Lerneinheit zu einem Lernziel mit Phasen (Aktivierung, Theorie, gelöstes Beispiel, geführte Übung, freie Übung, Abschlussabruf).
- **Theorie-Schritt**: ein Bildschirm mit einem Gedanken; kann eine veränderbare Darstellung mit zwei Reglern enthalten.
- **Kontext**: eine realitätsnahe Situation, die ein Konzept trägt (mit realistischen Werten).
- **Aufgabentyp**: eine parametrisierte Vorlage mit Eingabeform, Regeln für zulässige Werte, prüfbarer Lösung, Hinweisleiter und hinterlegten typischen Fehlern; Grundlage von Lernstand und Wiederholung.
- **Aufgabe**: eine konkrete Variante eines Aufgabentyps mit festen Zahlen; wird nicht für die Wiederholung wiederverwendet.
- **Typischer Fehler**: eine bekannte Fehlvorstellung (Fehlerart) mit zugehörigem Hinweistext; kann an ein Ergebnis oder an einen Schritt eines Lösungswegs gebunden sein.
- **Lösungsweg**: die vom Lernenden geschriebene Folge von Schritten zu einer Aufgabe, gegebenenfalls mit Verzweigungen (zum Beispiel x₁ und x₂).
- **Schritt**: eine Zeile eines Lösungswegs mit Term oder Gleichung, optionaler Umformungsangabe und Prüfergebnis (gültig, ungültig, Folgefehler, nicht lesbar).
- **Versuch**: eine Antwort des Lernenden auf eine Aufgabe (Ergebnis oder Lösungsweg) mit Hilfenutzung und Zeitpunkt.
- **Lernstand**: Stufe je Lernziel und daraus die Sterne (0 bis 5) je Stoffgebiet, abgeleitet aus den Versuchen.
- **Wiederholungsplan**: Fälligkeit je Aufgabentyp für die zeitversetzte Wiederholung.
- **Sitzung**: ein Lernabschnitt mit einem vom Schüler gewählten Tagesziel (nur Wiederholung, eine Einheit, zwei Einheiten) und einem klaren Ende.
- **Themen-Check**: gemischte Aufgabenrunde über mehrere Stoffgebiete eines Themas mit Auswertung je Gebiet.
- **Lehrplan** (Zielbild, nicht Teil dieser Spec): eine geordnete Auswahl von Stoffgebieten oder Einheiten der Themenbibliothek für ein Bundesland, eine Schulform und eine Klassenstufe, mit dem Bezug zum amtlichen Lehrplan als Metadatum.
- **Eigener Lehrplan** (Zielbild, nicht Teil dieser Spec): ein vom Schüler selbst zusammengestellter Lehrplan; der Übungsplan für einen Anlass (Feature 002) ist ein Sonderfall.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Der Schüler kann die Referenz-Einheit „Normalparabel verschieben“ ohne Hilfe eines Erwachsenen starten und in höchstens 15 Minuten abschließen.
- **SC-002**: 100 % der ausgelieferten Aufgaben, Musterlösungen und Rückmeldungen sind durch die deterministische Nachrechnung bestätigt; keine Aufgabe ohne geprüfte Lösung ist freigegeben.
- **SC-003**: Für jedes der sieben Stoffgebiete aus FR-005 gibt es im ersten vollständigen Release mindestens eine Einheit mit allen sechs Phasen.
- **SC-004**: Bei einem Testsatz aus hinterlegten typischen Fehlern erhalten mindestens 90 % der Fehleingaben einen Hinweis, der den Fehler benennt.
- **SC-005**: 100 % der Funktionen stehen ohne Internetverbindung zur Verfügung.
- **SC-006**: Eine Durchsicht des Produkts findet keinen der in FR-018 ausgeschlossenen Mechanismen.
- **SC-007**: Nach einem Themen-Check sieht der Schüler in unter einer Minute, welche zwei bis drei Stoffgebiete am schwächsten sind, und kann von dort direkt eine passende Einheit starten.
- **SC-008**: Ein Tag nach Abschluss einer Einheit beginnt die nächste Sitzung mit fälligen Wiederholungsaufgaben aus dieser Einheit.
- **SC-009**: Der Schüler gibt nach der Arbeit mit dem Thema an, dass Merlin hilfreich war und die Aufgaben verständlich waren (kurze Rückfrage, qualitativ).
- **SC-010**: Bei einem Testsatz fehlerhafter Lösungswege mit je einem eingebauten Fehler benennt Merlin in mindestens 90 % der Fälle die richtige erste fehlerhafte Zeile.
- **SC-011**: Bei einem Testsatz gültiger, aber abweichender Lösungswege (anderes Verfahren, zusammengefasste Schritte) werden mindestens 95 % nicht als falsch gewertet.
- **SC-012**: Aus jedem Aufgabentyp lassen sich mindestens 10 verschiedene Varianten erzeugen, die alle die Nachrechnung bestehen und die vorgesehenen Eigenschaften des Typs einhalten.
- **SC-013**: Nach dem Abgleich zweier Geräte, auf denen unabhängig gelernt wurde, ist kein Versuch verloren, und beide Geräte zeigen denselben Lernstand (Testfall mit je mindestens fünf Versuchen pro Gerät).
- **SC-014**: Sterne entstehen nur durch nachgewiesenes Verstehen: Beantwortet ein Testnutzer sehr viele Aufgaben, ohne sie zu lösen (falsch, übersprungen, nur mit Hilfen), steigt die Sternezahl nicht, und kein Stern wird je entzogen.
- **SC-015**: In 100 % der Sitzungen, in denen das gewählte Tagesziel erreicht wird, erscheint „Für heute fertig“, und der Schüler kann ohne Zusatzschritt weiterarbeiten.
- **SC-016**: Bei abgeschalteten Animationen oder aktivierter Systemeinstellung „Bewegung reduzieren“ läuft in keiner Ansicht eine dekorative Animation, und alle Funktionen sind unverändert nutzbar.

## Assumptions

- **Offene Werkzeuge**: Merlin lässt sich ohne proprietäre Software und ohne Konto, Cloud oder Abo bauen und betreiben. Jede mitgelieferte Grafik, Karte und Klangdatei hat eine Lizenz, die für ein öffentliches Repository und die Weitergabe taugt, und steht mit Quelle im Manifest. Ergebnisse optionaler Hilfsdienste (zum Beispiel KI-Entwürfe) gelten erst nach Prüfung der Rechte.
- **Ein Lernender je Installation**: haex-vault gehört dem Schüler oder seinen Eltern; Mehrbenutzerbetrieb, Konten und eine eigene Synchronisation von Merlin sind nicht Teil dieser Spec. Ein Abgleich zwischen Geräten geschieht ausschließlich über die Synchronisation von haex-vault, wenn der Nutzer sie aktiviert hat.
- **Themenorientiert statt terminorientiert**: Merlin kennt weder Klassenarbeits-Termine noch einen darauf zugeschnittenen Lernplan. Welche Einheiten der Schüler wann bearbeitet, entscheidet er selbst; Merlin schlägt höchstens vor.
- **Abgelöst durch Spec 002**: Der letzte Satz von FR-005 (freie Reihenfolge), FR-016 (nur Vorschlag, keine Termine) und die Annahme „Themenorientiert statt terminorientiert“ gelten nicht mehr. Merlin gibt über Lehrpläne und Routen einen Weg vor (siehe `specs/002-lehrplaene-und-routen/spec.md`); der Schüler darf ihn jederzeit verlassen.
- **Späteres Feature: gezieltes Üben für einen Anlass**: Nutzer sollen später selbst festlegen können, wofür sie gezielt üben wollen, zum Beispiel für eine Klassenarbeit: Sie wählen Themen oder Stoffgebiete und den Termin, und Merlin plant die anstehenden Einheiten, Wiederholungen und einen Themen-Check gut portioniert über die verbleibenden Tage. Der Plan berücksichtigt Lernstand (Sterne) und Tagesziel, damit der Schüler rechtzeitig mit allen gewählten Stoffgebieten vertraut ist, und passt sich an, wenn Tage ausfallen oder Einheiten schneller gehen. Das ist ausdrücklich nicht Teil dieser Spec, sondern als eigenes Feature (002) vorgesehen. Diese Spec verbaut es nicht und liefert die Grundlagen: einen Dauerrichtwert je Einheit (FR-001), einzeln ansprechbare Stoffgebiete und Lernziele (FR-014, FR-022), Sterne je Gebiet (FR-033), den Wiederholungsplan (FR-015) und die Auswahl der Gebiete im Themen-Check (Story 4).
- **Themenbibliothek und Lehrpläne (Zielbild)**: Langfristig soll es für möglichst jeden Themenkomplex Lektionen und Aufgaben geben, getrennt vom Lehrplan. Lehrpläne, eigene Lehrpläne und weitere Themen (zum Beispiel „Lineare Funktionen“, Klasse 8) sind spätere Features. Diese Spec führt Region und Klassenstufe noch am Thema; vor dem zweiten Thema werden sie in einen Lehrplan ausgelagert (Phase 11 der Aufgaben). Die Kennungen von Stoffgebiet, Lernziel und Aufgabentyp bleiben dabei unverändert, damit kein Lernstand verloren geht.
- **Vorlage aus einer früheren Lern-App**: Eine frühere, private Lern-App zu linearen Funktionen dient als Vorlage für den Aufgabenkomfort (FR-041 bis FR-044). Ihre Aufgabentexte und Bilder stammen aus einem Lehrbuch und werden nicht übernommen; ein späteres Thema bekommt eigene Aufgaben. Die „Rückfrage vor dem Aufdecken der Lösung“ aus dieser App wird nicht gebraucht, weil die Lösung hier erst nach einer Wiederabgabe angeboten wird (FR-037).
- **Reihenfolge der Umsetzung**: Story 1 hat Vorrang und soll als erstes nutzbar sein; die übrigen Stories folgen in ihrer Reihenfolge.
- **Inhaltsquelle**: Grundlage sind die neun fotografierten Seiten der Aufzeichnungen des Schülers. Sie sind privat, stehen nicht im Repository und werden nicht ausgeliefert. Die Seitenzähler zeigen „x von 10“, und die Gliederung beginnt bei „b)“. Vermutlich fehlt die Seite zu „a) Normalparabel y = x²“. Deren Grundlagen (Scheitelpunkt im Ursprung, Symmetrie, Nullstelle) werden aus allgemeinem Fachwissen ergänzt und als vom Autor ergänzt gekennzeichnet; erfunden wird nichts.
- **Mögliche Schreibfehler in den Aufzeichnungen**: Beim Lesen fielen drei Stellen auf; (1) ist entschieden, (2) und (3) klärt der Autor vor der Freigabe der betroffenen Einheiten: (1) „Ist D ≤ 0, gibt es gar keine Lösung“ widerspricht der Zeile davor (D = 0 hat eine Lösung); entschieden: Merlin lehrt D < 0, ohne Rückfrage am Heft; (2) die Funktion steht einmal als a(x − d)² + e, direkt darunter als Scheitelpunktform a(x + d)² + e mit S(−d | e); (3) bei der quadratischen Ergänzung scheint die y-Koordinate in der letzten Zeile ohne Minus als (p/2)² + q zu stehen, statt −(p/2)² + q wie eine Zeile davor (Handschrift nicht eindeutig lesbar). Merlin verwendet die mathematisch korrekte Form; die Stellen werden mit dem Schüler am Original geprüft.
- **Rechenhilfsmittel**: Aufgaben sind zunächst ohne Taschenrechner lösbar; Ergebnisse werden als exakte Form oder als sinnvoll gerundeter Wert akzeptiert. Ein Teil der Aufgaben im Themen-Check ist bewusst ohne Hilfsmittel lösbar.
- **Lösungswege nur getippt und nur mathematisch geprüft**: Lösungswege werden als Zeilen eingegeben; eine Erkennung von Handschrift ist nicht Teil dieser Spec. Automatisch geprüft werden die mathematischen Schritte. Freitext (Begründungen, Antwortsätze) wird nicht bewertet, sondern nach dem Versuch mit einer Musterformulierung verglichen. Bei Extremwertaufgaben werden die Schritte ab der Zielfunktion geprüft; das Aufstellen von Hauptbedingung und Nebenbedingung aus dem Text wird über strukturierte Eingabefelder geprüft, nicht über Freitext.
- **Sterne: Kriterien sind Startwerte, Vertiefung ist Mehraufwand**: Die Bedingungen für die Sterne in FR-033 sind Annahmen und sollen sich nach Erfahrung mit dem Schüler anpassen lassen. Für die Sterne 4 und 5 braucht jedes Stoffgebiet zusätzliche Aufgabentypen (Transfer, Fehlersuche in fremden Lösungswegen, Rückwärtsaufgaben, Verknüpfung von Gebieten). Das ist deutlich mehr Inhaltsarbeit als die Sterne 1 bis 3; ein erstes Release kann daher zunächst nur die Sterne 1 bis 3 liefern, solange die Vertiefung dafür nicht fertig ist. Die Forschung zu Gamification ist uneinheitlich (`docs/research/02-lernwissenschaft.md`, Abschnitte 10 und 12); Sterne sind deshalb an Kompetenz gebunden und nie an Teilnahme.
- **Grafiken der Merlin-Figur**: Die Figur soll lebendig und sympathisch wirken. Sie soll mit Werkzeugen wie Blender und Higgsfield entstehen; Stil, Format und die Rechte an erzeugten Grafiken sind noch zu klären (`DESIGN.md`). Der Nutzer prüft die Figur vor der Freigabe.
- **Geräte**: Hauptgeräte sind Tablet und Computer; auf einem Smartphone muss Merlin ebenfalls nutzbar sein, auch wenn es nicht das Hauptgerät ist. Die Oberfläche baut auf der UI-Bibliothek haex-ui auf, ihre Gestaltung steht in `DESIGN.md`.
- **Späteres Feature 003: Avatar-Gestaltung**: Für Lernerfolge soll es später Items geben, mit denen Schüler ihren Avatar gestalten. Das ist nicht Teil dieser Spec. Die Items sind rein kosmetisch, nicht kaufbar und entstehen nur durch nachgewiesenes Verstehen (zum Beispiel durch Sterne), nicht durch die Menge des Übens (FR-018). `DESIGN.md` reserviert die Bausteine dafür.
- **Voreinstellung des Tagesziels**: Vorgeschlagen wird die Wiederholung (falls etwas fällig ist) plus eine Einheit, grob 20 bis 30 Minuten. Das ist eine Annahme ohne Forschungsgrundlage (`docs/research/02-lernwissenschaft.md`, P9). Merlin braucht dafür keine Zeit zu messen; das Ziel bemisst sich an Einheiten, nicht an Minuten.
- **Zahlenwerte der Forschung sind Hypothesen**: Einheitenlänge von 10 bis 15 Minuten, drei bis fünf Wiederholungsaufgaben je Sitzung und die ersten Wiederholungsabstände (Folgetag, nach 3 bis 4 Tagen, nach 1 bis 2 Wochen, nach etwa 4 Wochen) stammen aus `docs/research/02-lernwissenschaft.md` und sind dort ausdrücklich als Annahmen ohne direkte Studie gekennzeichnet. Sie müssen anpassbar sein.
- **Lehrplanbezug**: Die Zuordnung zum sächsischen Lehrplan für Klasse 9 ist für das Thema nicht verifiziert; sie wird als Metadatum geführt und nachgetragen, sobald geprüft.
- **Inhaltsfreigabe**: Aufgaben werden maschinell nachgerechnet; zusätzlich schaut vor der Freigabe ein Erwachsener auf die Erklärungen. Eine Eltern- oder Lehrersicht in der App gehört nicht zu dieser Spec.
- **Sprache**: Alle Texte der App sind deutsch. Weitere Sprachen sind nicht Teil dieser Spec.
- **Plattform**: haex-vault stellt Fenster und lokalen Speicher bereit; wie Merlin sie nutzt, regelt der Plan. Nicht Teil dieser Spec sind Exponentialfunktionen, lineare Funktionen, andere Fächer und Bundesländer, ein KI-Tutor oder Chat, ein Autorenwerkzeug zur automatischen Erzeugung von Einheiten, Konten und eine eigene Synchronisation von Merlin.
