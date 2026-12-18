# DESIGN.md: how Merlin looks and behaves

<!--
  Written by /speckit-design-init. Rules for this document:
  - It names tokens, components and layouts. It repeats no value: a colour,
    a length or a duration lives in the code and is referred to by its name,
    so this document cannot drift from the code.
  - Every component and layout carries the path where it lives.
  - Delete a section that does not apply and say so in one line, so a reader
    knows it was decided and not forgotten.
-->

**Extends**: `@haex-space/ui` (haex-ui), sein `DESIGN.md` in der Paketwurzel. Hier steht nur, was Merlin ergänzt oder anders macht. Regeln von haex-ui werden nicht wiederholt.

Stand: Die Bausteine der Szenen (Phase 9) sind gebaut: `ScenePlayer`, `SceneStage`, `MerlinPuppet` und `ThrowScene`; die Galerie (`/dev/scenes`) zeigt sie. Die Bausteine der Einheit (Nutzergeschichte 1) sind gebaut: `MathText`, `NumberAnswer`, `ChoiceAnswer`, `TermAnswer`, `StarRating`, `LessonPhaseBar`, `TheoryStep`, `ParabolaExplorer`, `HintLadder`, `FeedbackNote`, `MerlinCompanion`, `Celebration`, `TaskPractice`, `UnitRunner` und `ApplicationQuestion`. Dazu sind die Bausteine des Lösungswegs (Nutzergeschichte 2) gebaut: `SolutionLine`, `SolutionPath`, `SolutionPages`, `TaskHeader` und `TaskSolutionTabs`; ob der Wechsel zwischen Aufgabe und Lösung in der Praxis stört, ist noch am Bild zu sehen (Offen). Die übrigen Zeilen beschreiben Bausteine, die Feature 001 (`specs/001-quadratische-funktionen/spec.md`) noch baut; ihre Pfade sind **geplant** und folgen dem Muster von haex-mas (`app/components/<name>/`). Verhalten (was Merlin tut) steht in der Spec, hier nur Aussehen und Bedienung.

## 1. Character

Merlin sieht aus wie der Rest von haex-ui: ruhig, aufgeräumt, wenig auf einmal. Eine Ansicht zeigt einen Gedanken oder eine Aufgabe, nicht mehr, damit ein Kind nicht überfordert ist. Die Persönlichkeit kommt von **Merlin, dem Zauberer als dezentem Begleiter**: in Sprache, in einer kleinen Figur und in sparsamen Symbolen (Stern, Stab, Hut). Der Witz steckt in Merlins Reaktionen und in Animationen bei Erfolg und Übergängen, nie in der Erklärung der Mathematik selbst.

Farbe bedeutet hier dasselbe wie in haex-ui: `primary` ist die eine Hauptaktion und die Auswahl. Merlin hat **keine eigene Identitätsfarbe** für die Oberfläche. Eigene Farben tragen nur die Illustrationen (Abschnitt 8).

## 2. Colour and tokens

**Values live in**: `assets/css/theme.css` von haex-ui. Merlin definiert keine eigenen Farbwerte für die Oberfläche. Bewegung bekommt eigene Tokens (siehe Abschnitt 6).

| Token / role | Use |
| ------------ | --- |
| `primary` | Die eine Hauptaktion je Ansicht („Prüfen“, „Weiter“), die Auswahl, der Fokus. Nie als Schmuck. |
| `success` | Eine richtig gelöste Zeile oder Aufgabe. |
| `tertiary`, `muted-foreground` | Hinweise, Erklärungen und die Rückmeldung zu einem falschen Schritt: sie zeigen auf etwas, sie bestrafen nicht. |
| `star` (Merlin-eigene Rolle, Gold) | Nur erreichte Sterne in `StarRating` und `Celebration`. Feste Rolle, vom Nutzer nicht änderbar, kein Akzent für etwas anderes. Der Wert steht in `app/assets/css/merlin.css`, nicht in Komponenten (Abschnitt 8). |
| `muted`, `hover` | Ruhige Flächen, offene Sterne (Kontur), Hover in Listen. |
| `tertiary`, `muted-foreground` für die Auswertung | Siehe Abschnitt 6 („Wrong answer“): Farbe und Symbol einer ungültigen Zeile in der Auswertung. |
| `warning` | Nur, wenn etwas verloren geht (Verbindung zum Vault, Lernstand). Kein Hinweis auf Mathematik. |
| `destructive` | Nur Entfernen, das bestätigt werden muss. Merlin hat bisher keine solche Aktion. |
| `chart-1` bis `chart-5` | Linien, Punkte und Markierungen in der Darstellung der Parabel. |

Keine Farbliterale und keine Palettenklassen in Komponenten und Seiten. Ausgenommen sind die Illustrationen (Abschnitt 8).

Die Sterne sind **gold** (entschieden). Gold ist kein Token von haex-ui; Merlin legt dafür eine eigene feste Rolle `star` an (Abschnitt 8). Zu prüfen im Plan: Kontrast der Sterne auf hellem und dunklem Grund sowie Unterscheidbarkeit von `warning`. Eine ungültige Zeile in der Auswertung trägt `tertiary` mit Symbol und neutralem Text, nicht `error` (Abschnitt 6).

## 3. Typography

Wie haex-ui. Formeln und Zahlen in Aufgaben und im Lösungsweg stehen mit gleichbreiten Ziffern, damit sich Zeilen beim Eingeben nicht verschieben und untereinanderstehende Terme lesbar bleiben. Exponenten, Wurzel- und Bruchschreibweise kommen aus der Formeldarstellung der Komponente `MathText`, nicht aus Handarbeit in der Seite.

## 4. Components

**Shared components live in**: das Paket `@haex-space/ui` (Shadcn*/Ui*). Merlin ergänzt nur Bausteine, die es dort nicht gibt, unter `app/components/merlin/` (geplant).

Aus haex-ui werden genutzt: `ShadcnButton` (`default` für die eine Hauptaktion, `secondary` für andere), `ShadcnCard`, `UiProgress`, `ShadcnBadge`, `ShadcnCollapsible`, `ShadcnAlert`, `ShadcnSlider`, `ShadcnNumberField`, `UiRadioGroupTile`, `ShadcnTabs`, `ShadcnSkeleton`, `ShadcnTooltip`, `ShadcnSonner` (Toast), `UiDrawerModal` (Schubfach auf kleinen Bildschirmen, sonst Dialog), `ShadcnSwitch` (Schalter in den Einstellungen), `ShadcnSeparator` und `ShadcnScrollArea` (Gliederung und scrollende Listen), `ShadcnToggleGroup` (Papierart, Hilfstasten), `ShadcnLabel` (Beschriftung von Feldern) und `UiEntityTile` (Liste der Einheiten eines Gebiets, mit Status-`ShadcnBadge`).

| Component | Use it for | Variants | States and behaviour | Path |
| --------- | ---------- | -------- | -------------------- | ---- |
| `StarRating` | Die Sterne (0 bis 5) je Stoffgebiet | `compact` (Kachel), `detail` (mit Erklärung, wofür welcher Stern vergeben wird) | Erreichte Sterne gefüllt in `star` (Gold), offene als ruhige Kontur in `muted`. Die Sterne 4 und 5 stehen als eigene Gruppe „Vertiefung“ und erscheinen erst, wenn ein Gebiet drei Sterne hat; fehlende Sterne sind nie als Mangel oder Rückstand dargestellt. Ein neuer Stern animiert einmal (Abschnitt 6). Ein Stern wird nie entfernt. | `app/components/merlin/StarRating.vue` |
| `AreaCard` | Ein Stoffgebiet in der Übersicht des Themas | Standard, mit Hinweis „Auffrischen“, „Ergebnis“ (Themen-Check) | Titel, `StarRating compact`, Zahl der Einheiten, eine Aktion zum Starten oder Weitermachen. „Auffrischen“ ist ein neutrales `muted`-Badge, keine Warnung. Die Variante „Ergebnis“ zeigt nach dem Themen-Check, wie viel das Kind in diesem Gebiet ohne Hilfe konnte, und verweist auf die passende Einheit; sie ist eine Auskunft, keine Note und kein Rückstand. Die Einheiten eines Gebiets stehen als `UiEntityTile`-Liste darunter. Eine Karte setzt keine Reihenfolge voraus. | `app/components/merlin/AreaCard.vue` |
| `LessonPhaseBar` | Die Phasen einer Einheit (Aktivierung, Theorie, gelöstes Beispiel, geführte Übung, freie Übung, Abschlussabruf) | Standard | Zeigt die aktuelle Phase mit `UiProgress`-Stil; die Phasen sind benannt, nicht nur gezählt. Rein anzeigend, springt nicht. | `app/components/merlin/LessonPhaseBar.vue` |
| `TheoryStep` | Ein Gedanke je Bildschirm in der Theorie | Text, Text mit Darstellung, „gelöstes Beispiel“ | Ein Gedanke, kurzer Text, höchstens eine zentrale Darstellung. Keine dekorativen Bilder (FR-004). Weiter über die Hauptaktion. Die Variante „gelöstes Beispiel“ zeigt die Zeilen eines Beispiels mit Begründung je Zeile; die Oberfläche deckt sie einzeln auf, jede Zeile mit `MathText`, die Begründung ruhig in `muted-foreground`. | `app/components/merlin/TheoryStep.vue` |
| `ParabolaExplorer` | Die veränderbare Darstellung der Parabel mit Vorhersage (FR-003) | Verschieben, Strecken/Stauchen/Spiegeln, Scheitelpunkt, Nullstellen | Erst die Vorhersage des Schülers, dann Regler (`ShadcnSlider`, `ShadcnNumberField`) für die Werte; danach zeigt sie die Abweichung zwischen Vorhersage und Ergebnis. Linien und Punkte in `chart-1` bis `chart-5`, nie in Markenfarben. Ohne Bewegung bedienbar. | `app/components/merlin/ParabolaExplorer.vue` |
| `MathText` | Formeln und Terme in Texten, Aufgaben und Rückmeldungen | Zeile, Block | Zeigt Brüche, Potenzen und Wurzeln in der Schreibweise der Aufzeichnungen (zum Beispiel S(−d \| e), L = {…}). Für Hilfstechnik mit sprechbarem Text. | `app/components/merlin/MathText.vue` |
| `NumberAnswer`, `ChoiceAnswer` | Antwort als Zahl, als benannte Zahlenfelder (zum Beispiel die zwei Koordinaten eines Punkts) bzw. als Auswahl | Zahl, Zahlenfelder, Auswahl | `NumberAnswer` besteht aus einem `UiInput` je Feld und ist ein Textfeld, kein Zahlenstepper (geändert gegenüber dem ersten Entwurf mit `ShadcnNumberField`): ein Schüler schreibt −3, 3,5, 1/2 oder √2 wie auf Papier (FR-008). `ChoiceAnswer` nutzt `UiRadioGroupTile`. Ein nicht lesbarer Wert wird beim Verlassen am Feld als Eingabeproblem gemeldet, nicht als falsche Antwort; nach „Prüfen“ trägt ein falsches Feld einen Ring in `tertiary`, ein richtiges in `success`. `ShadcnNumberField` bleibt für `ParabolaExplorer`. | `app/components/merlin/NumberAnswer.vue`, `app/components/merlin/ChoiceAnswer.vue` |
| `TermAnswer` | Antwort als freier Term, auch eine Zeile des Lösungswegs | Term, Zeile (`form="line"`, auch Gleichung und Menge, dazu `compact`: die Hilfstasten erscheinen nur, solange die Zeile bearbeitet wird) | Eingabe ohne Spezialtastatur: Hilfstasten für Potenz, Wurzel und Bruch neben dem Feld, die Eingabe bleibt auch mit der normalen Tastatur möglich. Vorbild und Wiederverwendungskandidat: `FormulaEditor` mit `lib/formulaNotation` und Vorschau in haex-notes (einfache Schreibweise, Vorschau, Symbolhilfe); der Plan (`speckit.reuse.plan`) entscheidet, ob Code geteilt oder neu gebaut wird. Die Eingabezeile zeigt den gelesenen Term in `MathText`, damit ein Eingabefehler sofort sichtbar ist. | `app/components/merlin/TermAnswer.vue` |
| `TaskSolutionTabs` | Aufgabe und Lösung getrennt erreichbar (FR-038) | Zwei Tabs „Aufgabe“ und „Lösung“ | Baut auf `ShadcnTabs`. Der Schüler liest die Aufgabe im Tab „Aufgabe“, rechnet im Tab „Lösung“. Auf großen Bildschirmen kann die Aufgabe als fester Kopf (`TaskHeader`) über der Lösung stehen, statt hin- und herzuschalten. Der Wechsel verliert keine Eingabe. | `app/components/merlin/TaskSolutionTabs.vue` |
| `TaskHeader` | Die Aufgabenstellung (gegebene Funktion oder Gleichung) auf jeder Lösungsseite (FR-038) | Kompakt | Eine feste Zeile oder Karte oben auf jeder Seite des Lösungswegs, mit `MathText`. Verhindert, dass der Schüler zwischen Tabs wechseln muss, um die Aufgabe zu sehen (Split-Attention, Forschung §5). | `app/components/merlin/TaskHeader.vue` |
| `SolutionPages` | Der Lösungsweg als Seiten in Heft-Optik (FR-038) | Eine Seite, mehrere Seiten | Seitenliste (Vorbild: `PagesSidebar` in haex-notes, ohne deren Code) ab `md` und eine aktuelle Seite mit `SolutionPath` unter dem festen `TaskHeader`. Neue Seite anlegen, blättern, kein Zeilenverlust: der Entwurf gehört der Seite, nicht dem Baustein. Eine Zeile, die auf eine volle Seite (acht Zeilen) kommt, eröffnet die nächste. Papierart (kariert, liniert) mit `ShadcnToggleGroup`, das Muster ist reines CSS (`.paper-grid`, `.paper-ruled` in `merlin.css`), kein `PageBackground`. Unterhalb von `md` statt Seitenliste ein Blättern mit Seitenzahl unter der Seite. In der geführten Übung gibt es genau eine Seite ohne Liste. | `app/components/merlin/SolutionPages.vue` |
| `SolutionPath` | Lösungsweg Zeile für Zeile (FR-026): die Zeilen einer Seite und die Auswertung | Frei, mit Lücken (geführte Übung); Zustand „Auswertung“ | Je Zeile ein `SolutionLine`. Das Prüfergebnis einer Zeile (gültig, ungültig, Folgefehler, nicht lesbar) erscheint nach FR-037: in der geführten Übung sofort je Zeile, sonst erst nach „Abgeben“. **Bis dahin bleibt jede Zeile neutral**, nur Lesbarkeit wird am Feld angezeigt; der Schüler kann Zeilen frei ändern. Die Zeilen von x₁ und x₂ stehen als zwei Äste nebeneinander (ab `split`, sonst untereinander). Im Zustand „Auswertung“ (nach „Abgeben“) ist die erste fehlerhafte Zeile markiert (Fehlerart, wenn der Aufgabentyp sie kennt), Folgefehler sind ruhiger dargestellt, gültige Zeilen tragen `success`; die Bestandteile (Ansatz, Umformungen, Ergebnis, Lösungsmenge, Probe, Antwortsatz) stehen getrennt, ohne Note und ohne Punkte. Die Zeilen bleiben änderbar: eine geänderte Zeile ist wieder neutral, die Auswertung sagt, dass sie die der letzten Abgabe ist. | `app/components/merlin/SolutionPath.vue` |
| `SolutionLine` | Eine Zeile des Lösungswegs (FR-026) | Eingabe, vorgegeben (geführte Übung) | Term oder Gleichung über `TermAnswer` (Form `line`), rechts daneben die optionale Umformungsangabe in `UiInput`, darunter ein Knopf für den Zweig (Hauptweg, x₁, x₂) und zum Entfernen. Das Ergebnis erscheint als Marke mit Symbol und Text, nie nur als Farbe: gültig `success` mit Haken, die erste ungültige Zeile `tertiary` mit Wegweiser-Symbol und neutralem Satz, ein Folgefehler ruhig in `muted` mit Pfeil. Eine nicht lesbare Zeile meldet `TermAnswer` am Feld. Eine vorgegebene Zeile ist nicht änderbar. | `app/components/merlin/SolutionLine.vue` |
| `TaskPractice` | Eine Aufgabe in der Übung: Aufgabenstellung, Antwort, Rückmeldung, Hilfe | Geführt, frei, Abschlussabruf (nur Anzeige und Hilfeleiter unterscheiden sich) | Zustandslos: die Seite gibt Aufgabe, Antwort, Fortschritt und Urteil, sie meldet zurück, was der Schüler tut. Die Aufgabenstellung steht in einer `ShadcnCard` mit `MathText`, darunter die Antwort in der Form der Aufgabe (`NumberAnswer`, `ChoiceAnswer` oder `TermAnswer`), dann `FeedbackNote` und `HintLadder`. Im Abschlussabruf gibt es keine Hilfeleiter; die Musterlösung erscheint erst nach dem einen Versuch. „Prüfen“ und „Weiter“ stehen im Fuß des Layouts, nicht hier. | `app/components/merlin/TaskPractice.vue` |
| `ScenePlayer` | Die Steuerung jeder Szene (FR-040): Abspielen, Pause, Wiederholen, Regler für die Zeit, Schritt vor und zurück | Zeit, Schritte | Baut auf `ShadcnButton` und `ShadcnSlider`. Alle Knöpfe sind Icon-Knöpfe gleicher Größe: Abspielen und Pause tauschen nur das Symbol, der Knopf wächst und schrumpft nie. Es gibt kein Tempo zum Einstellen. Gleiche Bedienung und Tasten in jedem Fach. Bei abgeschalteter Bewegung zeigt sie sofort den Endzustand der Szene, der Regler bleibt benutzbar. Sagt Schritte als Text an (Live-Region). Tasten: Leertaste spielt und hält an, Pfeile links und rechts gehen einen Schritt, Pos1 und Ende springen an den Anfang und den Endzustand. | `app/components/scene/ScenePlayer.vue` |
| `SceneStage` | Die Bühne einer Szene: Koordinatensystem, Ebenen, Beschriftungen | Mit Achsen, ohne Achsen | Inline-SVG mit fester `viewBox`; Farben nur als Rollen der Tokens, Linienstärke und Rundung aus einer gemeinsamen Klasse. Trägt die Textalternative (Kurzbeschreibung). Zwei Ebenen: `back` (Untergrund, hinter den Achsen) und die Vordergrundebene. | `app/components/scene/SceneStage.vue` |
| `MerlinPuppet` | Merlin als animierbarer Akteur in Szenen und als Begleiter | Posen (steht, wirft, schießt, zeigt, freut sich, überlegt) | Eine Figur aus benannten SVG-Gruppen (Hut, Bart, Robe, Arme, Beine, Stab), deren Pose eine Funktion von Zeit und Zustand ist. Eigene Farben als Ausnahme der Illustration (Abschnitt 8). Die Kunst ist austauschbar, solange die Gruppen heißen, wie der Vertrag sie nennt. Sie ist die flache Fassung derselben Figur, die `MerlinFigure` in 3D zeigt, und deren Rückfall ohne 3D-Grafik (Ansicht `bust`: Kopf und Brust). Der Stab wird nur gehalten, solange die hintere Hand unten ist (`holdsStaff`): ein Stab in einer erhobenen Hand wirkt wie ein hochgehaltener Krückstock. Der Stab fehlt in Wurf- und Schussszenen (`staff` aus), weil die Hände den Ball halten. Die Farben sind Rollen `merlin-*` in `app/assets/css/puppet.css`, an einer Stelle. Der Kopf der Datei ist der Vertrag der Gruppen und Gelenke. | `app/components/merlin/MerlinPuppet.vue`, `app/lib/scene/puppet.ts` |
| `MerlinFigure` | Merlin als niedliche, verspielte 3D-Figur (FR-045): Begleiter, Feier, später die Szenen | Dieselben Posen und Gesichter wie `MerlinPuppet`; mit erlaubter Bewegung blinzelt und atmet er von selbst, ohne steht er still | Nimmt dieselben Eigenschaften wie `MerlinPuppet` (`pose`, `view`, `staff`, `title`), zeichnet in eine Leinwand über den gemeinsamen Zeichner (ein WebGL-Kontext für alle Figuren, `app/lib/scene3d/renderer.ts`, three.js, nachgeladen) und zeigt ohne 3D-Grafik oder solange sie lädt die flache Figur. Aufbau aus weichen Grundformen mit Toon-Licht und Umriss in `app/lib/scene3d/figure.ts`; die Farben sind dieselben Rollen `merlin-*` (`app/lib/scene3d/palette.ts` liest sie), kein Farbliteral im Code. | `app/components/merlin/MerlinFigure.vue`, `app/lib/scene3d/` |
| `SceneBlock` | Eine Szene, die der Inhalt nennt (`scene` an Einstieg, Kontext oder Gedanken einer Einheit) | Je Szene eine Ansicht | Sucht die Szene über ihre Kennung und gibt ihr Ansicht und Werte aus dem Inhalt. Kennt der Baustein die Kennung nicht, zeigt er nichts (das Tor `content:verify` hat sie vorher geprüft). `UnitIntro` zeigt sie nach dem Einstieg, `TheoryStep` über dem Gedanken. | `app/components/scene/SceneBlock.vue` |
| `ThrowScene` | Die erste Szene („Wurf wird Parabel“, FR-004): Merlin wirft oder schießt einen Ball, die Flugbahn wächst als Spur und endet als fertige Parabel mit Scheitelpunkt und Nullstellen | Ansichten Basketball-Freiwurf und Fußball-Freistoß; Zeit läuft oder steht (Endzustand) | Baut auf `SceneStage`, `MerlinPuppet` und `ScenePlayer` (darunter). Die Regler stehen in der Sprache der Mathematik (Abwurfhöhe, höchster Punkt, Entfernung, Zielhöhe), Abwurfwinkel und Geschwindigkeit werden angezeigt, nicht eingestellt. Das Ergebnis steht als Text, nie nur in der Farbe. Größen mit Quelle im Szenenvertrag (`provenance`); Ungeprüftes steht im Text der Szene. | `app/components/scene/ThrowScene.vue` |
| `UnitIntro` | Der Einstieg in eine Einheit, vor der ersten Frage | Standard | Titel mit der Dauer, ein Satz oder zwei, warum das Thema sich lohnt (`Unit.intro.hook`), „Das kannst du danach“ als Liste, „Das solltest du schon kennen“ (nur wenn angegeben) und „So läuft es ab“. Lesebreite in einer Spalte, größere Schrift, keine eigene Darstellung (FR-004); Merlin begrüßt im Kopf. Gehört zum ersten Schritt der Aktivierung, die Phasenleiste zeigt weiter sechs Phasen. | `app/components/merlin/UnitIntro.vue` |
| `ApplicationQuestion` | Die Anwendungsfrage am Ende einer Einheit (FR-039): was man mit dem Gelernten in seiner Umgebung anfangen kann | Mit Szene, ohne Szene; Beispielantwort zu, auf | Eine Karte (`ShadcnCard`) mit Titel „Und jetzt du“, dem Hinweis, dass die Frage nicht bewertet wird und keine Sterne gibt, der Frage in Lesebreite und, wenn der Inhalt eine nennt, einer Szene (`SceneBlock`) mit anderen Werten als in der Einheit. Die Beispielantwort öffnet erst auf Wunsch (`secondary`, `aria-expanded`). Keine Eingabe, keine Auswertung, kein Stern, kein Zeitdruck. | `app/components/merlin/ApplicationQuestion.vue` |
| `UnitRunner` | Eine Einheit von der ersten bis zur letzten Phase | Standard | Setzt das Layout `lesson` mit seinen Bereichen: Werkzeugleiste oben mit dem Weg zur Übersicht (`ghost`, Pfeil nach links) und dem Titel der Einheit, Kopf mit `LessonPhaseBar` und `MerlinCompanion`, Hauptbereich mit dem Gedanken (`TheoryStep`) oder der Aufgabe (`TaskPractice`), Fuß mit der einen Hauptaktion in `primary` rechts und einem „Zurück“ (`secondary`) links um einen Schritt zurück, auch in die Phase davor; es fehlt auf dem ersten Schritt und auf dem Abschlussbild. Eine abgegebene Aufgabe bleibt abgegeben (die erste Antwort zählt), sie erscheint mit gesperrten Feldern. Die Darstellung der Theorie steht in `TheoryStep` im Hauptbereich; der Bereich `visual` bleibt in dieser Einheit leer. Am Ende `Celebration` für jeden neuen Stern und für die geschaffte Einheit, dazu `StarRating` in der Variante `detail` und darunter die `ApplicationQuestion` der Einheit. Die Seite `app/pages/unit/[id].vue` reicht nur die Einheit weiter. | `app/components/merlin/UnitRunner.vue` |
| `HintLadder` | Hilfe in drei Stufen (Hinweis, Teilschritt, Musterlösung) | Standard | Jede Stufe ist eine eigene Aktion in `ShadcnCollapsible`; die Musterlösung ist erst nach einem Versuch oder ausdrücklichem Aufgeben anwählbar (FR-010). | `app/components/merlin/HintLadder.vue` |
| `FeedbackNote` | Rückmeldung auf Schrittebene (FR-009) | Richtig, Hinweis, Fehlerart | Baut auf `ShadcnAlert`. Nennt die Fehlerart oder die Stelle, ist neutral formuliert, lobt Vorgehen statt Person und zeigt nie nur „falsch“. Nicht schließbar, bleibt neben der Aufgabe. | `app/components/merlin/FeedbackNote.vue` |
| `MerlinCompanion` | Die Figur des Begleiters (FR-035) | Ruhig, freut sich, überlegt, hilft | Zeigt `MerlinFigure` (Ansicht `bust`). Reagiert kurz auf Erfolg und Fehler, steht neben oder unter der Aufgabe und deckt nie Aufgabe oder Darstellung ab. Alle Bewegung folgt den Regeln aus Abschnitt 6; ohne Bewegung wechselt sie nur das Standbild. | `app/components/merlin/MerlinCompanion.vue` |
| `Celebration` | Erfolgsmoment (Stern gewonnen, Einheit geschafft) | Stern, Einheit | Kurze Animation, die nichts blockiert und sich überspringen lässt. Ohne Bewegung erscheint nur das Ergebnis. | `app/components/merlin/Celebration.vue` |
| `DailyGoalPicker` | Tagesziel zu Beginn der Sitzung wählen (FR-017) | Schubfach / Dialog | Auswahl „nur Wiederholung“, „eine Einheit“, „zwei Einheiten“ in `UiRadioGroupTile`, die Voreinstellung ist vorgewählt und mit einer Aktion übernehmbar. Nutzt `UiDrawerModal`. | `app/components/merlin/DailyGoalPicker.vue` |
| `SessionEnd` | „Für heute fertig“ | Karte | Eine ruhige Karte im Fluss, kein Modal. Weitermachen bleibt über eine zweite Aktion möglich. Keine Zähler, keine Serien, kein Druck (FR-018). | `app/components/merlin/SessionEnd.vue` |
| `TodayCard` | Kopf der Übersicht: Tagesziel, fällige Wiederholung und das Weitermachen (FR-017) | Standard | Eine `ShadcnCard` mit dem gewählten Tagesziel, dem Hinweis auf fällige Wiederholung als neutrales `muted`-Badge und einer Hauptaktion zum Weitermachen. Keine Zähler, Serien oder Druck (FR-018). `AreaCard` zeigt ein Gebiet, nicht den Tag; eine eigene Karte in der Seite ist nicht erlaubt. | `app/components/merlin/TodayCard.vue` |
| `SettingsPanel` | Einstellungen (Animationen, Voreinstellung des Tagesziels, Wiederholungsabstände; FR-015, FR-017, FR-036) | Karte | Baut auf `ShadcnCard`, `ShadcnSwitch` mit `ShadcnLabel` für die Animationen und `UiRadioGroupTile` für das Tagesziel, mit `ShadcnSeparator` zwischen den Gruppen. Eine Änderung gilt sofort; ein Fehler beim Speichern erscheint als Toast mit dem Grund. | `app/components/merlin/SettingsPanel.vue` |
| `AvatarEditor`, `ItemPicker` | Avatar mit Items gestalten | folgt mit Feature 003 | **Reserviert, in Feature 001 nicht gebaut.** Items sind rein kosmetisch, nicht kaufbar und nur durch nachgewiesenes Verstehen erhältlich. `ShadcnAvatar` aus haex-ui ist die Grundlage der Anzeige. | `app/components/merlin/` (später) |

Rohelemente, die außerhalb der geteilten Komponenten nicht vorkommen dürfen: `<button>`, `<input>`, `<select>`, `<textarea>`, weil die Shadcn*/Ui*-Komponenten existieren.

**Ein fehlender Baustein wird zuerst in den geteilten Komponenten und in dieser Tabelle ergänzt, dann benutzt.** Er wird nicht lokal in einer Seite gebaut. Bausteine, die nur Merlin braucht (Sterne, Lösungsweg, Begleiter), gehören in `app/components/merlin/`; was auch andere Extensions brauchen würden, gehört nach haex-ui.

## 5. Layouts

| Layout | Use it for | Regions | Path |
| ------ | ---------- | ------- | ---- |
| Standard | Übersicht des Themas (Stoffgebiete mit Sternen, Tagesziel, fällige Wiederholung) und Einstellungen | Eine Spalte, die im Fenster scrollt; Inhalt mit der Höchstbreite von haex-ui | `app/layouts/default.vue` |
| Einheit | Eine Einheit, die Wiederholung und der Themen-Check | Kopf (Phasenleiste, Merlin), Hauptbereich (Gedanke oder Aufgabe), Darstellungsbereich, Fuß (Hilfe, Prüfen, Weiter). In Rechenaufgaben teilt sich der Hauptbereich in die Tabs „Aufgabe“ und „Lösung“ (`TaskSolutionTabs`); die Lösung besteht aus Seiten (`SolutionPages`) unter einem festen `TaskHeader`. | `app/layouts/lesson.vue` |

- **Aufgabe | Lösung**: Die Aufgabe ist ein Tab, die Lösung ein zweiter Tab mit mehreren Seiten (FR-038), nach dem Vorbild des Heftes in haex-notes (`pages/notebook/[id].vue`, `PagesSidebar`, `PageBackgroundMenu`). Die Aufgabenstellung bleibt als `TaskHeader` auf jeder Lösungsseite sichtbar. Zu prüfen im ersten Entwurf: ob Schüler dennoch ständig wechseln; dann steht die Aufgabe auf großen Bildschirmen neben statt hinter der Lösung.
- **Breiten und Eingabegerät**: Die Aufteilung folgt Merlins eigenen Umbruchbreiten (`split` für Aufgabe und Lösung nebeneinander, `wide` für Darstellung zusätzlich daneben; als benannte Tokens in `app/assets/css/merlin.css`, nicht als Zahlen in Komponenten). Die Größe der Bedienflächen folgt zusätzlich dem Eingabegerät (`pointer: coarse`), nicht nur der Breite, weil ein Tablet breit ist und mit dem Finger bedient wird. Unterhalb von `md` gilt die kompakte Darstellung von haex-ui (größere Schrift und Bedienflächen), das ist der Weg auf das Smartphone, mit Tabs statt nebeneinander.
- Ein Gedanke oder eine Aufgabe je Bildschirm; was nicht zur Aufgabe gehört, steht nicht daneben.
- Abstände und Radien nur über die Stufen von haex-ui.

- **Bereiche des Layouts `lesson`**: `toolbar` (Weg aus der Einheit, Titel), `header`, Hauptbereich (Standard-Slot), `visual` und `footer`. Ohne Darstellungsbereich steht der Hauptbereich in einer zentrierten Spalte mit Luft nach oben; Text und Theorie darin bleiben in Lesebreite. Ab `split` stehen Hauptbereich und Darstellung nebeneinander, darunter übereinander mit der Darstellung zuerst; ab `wide` bekommt der Hauptbereich mehr Platz (die Aufteilung von Aufgabe und Lösung innerhalb des Hauptbereichs ist Sache von `TaskSolutionTabs`). Ein Layout bekommt von einer Seite nur den Standard-Slot; eine Seite mit Bereichen schaltet das Layout in ihren Metadaten ab und schreibt `<NuxtLayout name="lesson">` mit den benannten Slots selbst.
- **Höchstbreite**: haex-ui nennt keinen festen Wert, nur dass Inhalt eine Höchstbreite hat. `default` nutzt eine einspaltige Breite, `lesson` eine größere, jeweils über die benannten Stufen von Tailwind, ohne eigene Zahl; keine Ausnahme nötig.

Eine Seite benutzt eines dieser Layouts und definiert keine eigene äußere Struktur.

## 6. Interaction and feedback

- **Success**: Die richtige Antwort ist der Beleg: die Zeile wird `success`-markiert. Kein Toast je Antwort. Ein neuer Stern oder eine geschaffte Einheit zeigt eine `Celebration`.
- **Wrong answer**: Eine falsche Antwort ist kein Systemfehler. `FeedbackNote` nennt die Stelle und die Fehlerart (FR-009), mit neutralem Text. Eine ungültige Zeile in der Auswertung trägt `tertiary` mit einem Symbol (nicht `error`, nicht nur Farbe), Folgefehler die ruhigere Rolle `muted-foreground`. Die Rückmeldung bestraft nicht (kein rotes Kreuz als einzige Aussage).
- **Wann die Rückmeldung kommt** (FR-037): Ein Schritt wird **nicht sofort rot**. Der Schüler geht seinen Weg selbst, kann einen Fehler bemerken und korrigieren. Was falsch war, zeigt Merlin nach „Abgeben“ in der Auswertung, dann kann er verbessern und erneut abgeben. Ausnahme ist die **geführte Übung** mit Lücken und Hinweisen: dort sofort je Zeile, weil sich Fehler sonst einüben. In der freien Übung, im Abschlussabruf und im Themen-Check bleibt die Zeile bis „Abgeben“ neutral; nur nicht lesbare Eingaben werden sofort am Feld gemeldet.
- **Error of an action**: Technische Fehler (Speichern im Vault, Abgleich) als Toast mit dem Grund; der Nutzer kann es wiederholen.
- **Wrong input**: Eine nicht lesbare Eingabe wird am Feld sofort beim Verlassen als Eingabeproblem gemeldet, getrennt von „falsch“ (FR-008). Der Wert springt nicht zurück.
- **Loading and empty**: Skeleton in Listen. Ein leeres Thema (noch nichts bearbeitet) erklärt in einem Satz, wie man startet; der Themen-Check ohne bearbeitete Gebiete sagt, dass er dann als Standortbestimmung dient.
- **Destructive action**: Merlin hat im ersten Release keine. Das Löschen des Lernstands geschieht im Vault.
- **Animation und Bewegung** (FR-036):
  - Erlaubt: Erfolgsmomente (`Celebration`, `StarRating`), Übergänge zwischen Phasen und der Begleiter Merlin.
  - Nicht erlaubt: dekorative Bewegung, während der Schüler liest, rechnet oder die Rückmeldung zu einem Rechenschritt bekommt.
  - Immer abschaltbar in den Einstellungen, und die Systemeinstellung „Bewegung reduzieren“ wird beachtet. Ohne Bewegung erscheint das Ergebnis sofort.
  - Dauer und Easing stehen als benannte Tokens in `app/assets/css/motion.css`, nicht als Zahl in einer Komponente. Beide Wege, Bewegung auszuschalten (Systemeinstellung und Schalter in den Einstellungen, Klasse `motion-off` am Wurzelelement), setzen die Dauern dort auf null.
- **Sitzung**: Zu Beginn wählt der Schüler das Tagesziel (`DailyGoalPicker`). Ist es erreicht, erscheint `SessionEnd` als ruhige Karte. Merlin schickt von sich aus keine Benachrichtigungen (FR-018).
- **Keyboard and focus**: Fokusring von haex-ui. Enter prüft die aktuelle Zeile oder Antwort. Die Tab-Reihenfolge im Lösungsweg folgt den Zeilen von oben nach unten, innerhalb einer Zeile erst Term, dann Umformungsangabe. Alles per Touch bedienbar; die Bildschirmtastatur verdeckt die aktive Zeile nicht.

## 7. Do and don't

- Do: ein Gedanke oder eine Aufgabe je Bildschirm; die Darstellung zeigt die Struktur des Konzepts und hat eine Funktion (FR-003, FR-004).
- Do: Merlin spricht in kurzen Sätzen, mit den Wörtern der Lebenswelt (Abschnitt 11). Der Ton darf witzig sein, die Mathematik bleibt neutral und genau.
- Do: Ein Bild füllt seine Fläche und trägt höchstens drei kurze Beschriftungen am Gegenstand (Abschnitt 12).
- Do: Sterne zeigen nachgewiesenes Verstehen (FR-033).
- Don't: dekorative Bilder, Figuren oder Animationen in Theorie und Aufgaben ohne mathematische Funktion.
- Don't: Serien (Streaks), Leben oder Herzen, Ranglisten, Vergleiche mit anderen, kaufbare Vorteile, Belohnung allein für Teilnahme, Benachrichtigungen von sich aus (FR-018).
- Don't: Sterne abziehen oder fehlende Sterne als Rückstand zeigen; die Sterne 4 und 5 sind freiwillig (FR-034).
- Don't: `primary` oder `success` als Schmuck, und keine Markenfarbe für die Oberfläche von Merlin.
- Don't: Merlin darf Aufgabe oder Darstellung nie verdecken oder eine Antwort vorwegnehmen.
- Don't: Lehrbuchdeutsch („Mulde“, „Querschnitt“, „angenommene Maße“ im Satz) und Fließtext, Messwerte oder Fußnoten im Bild; dieselbe Szene mehrfach in einer Einheit (Abschnitte 11 und 12).

## 8. Exceptions

| Place | What it may do differently | Why |
| ----- | -------------------------- | --- |
| `app/components/merlin/MerlinCompanion.vue`, `app/components/merlin/Celebration.vue`  | Eigene Farben der Illustration der Zauberer-Figur und der Erfolgsgrafiken, außerhalb der Tokens von haex-ui | Eine Figur mit eigenem Charakter lässt sich nicht auf Tokens abbilden; haex-ui erlaubt dafür eine deklarierte Ausnahme für Orte mit eigener Palette. Die Ausnahme gilt nur für Illustrationen, nie für Oberfläche, Texte oder Knöpfe, und steht in `design-check.config.json` mit Pfad, Regeln und Grund, sobald eine Datei, die `check:design` liest, eigene Farben trägt. Die Farben der Figur stehen als Rollen in `app/assets/css/puppet.css` (nächste Zeile). |
| `app/assets/css/puppet.css` | Die Farben der Figur Merlin als Rollen `merlin-*` (Robe, Bart, Haut, Wange, Stab, Gold, Tinte) mit Farbliteralen | Eine Figur mit eigenem Charakter lässt sich nicht auf Tokens abbilden (siehe erste Zeile). Die Ausnahme steht an einer Stelle: `MerlinPuppet.vue` und alle Szenen benutzen nur die Klassen `fill-merlin-*` und `stroke-merlin-*`, nie ein Literal. Eingetragen in `design-check.config.json` (Regel `colour-literal`). Die endgültige Kunst ersetzt diese Werte, nicht die Rollen. |
| Items und Grafiken des Avatars (Feature 003) | Eigene Farben der Item-Illustrationen | Wie oben. Wird mit Feature 003 eingetragen. |
| `app/assets/css/merlin.css` | Die Rolle `star` (Gold) und Merlins Umbruchbreiten (`split`, `wide`) als Tokens | haex-ui hat weder ein Gold noch diese Breiten. Gold ist eine feste Rolle für erreichte Sterne, keine Identitätsfarbe der Oberfläche und nicht änderbar. Gehört nach haex-ui, sobald eine zweite Extension sie braucht. |
| `app/assets/css/motion.css` | Bewegungswerte (Dauer, Easing) als Tokens | haex-ui kennt keine Bewegungs-Tokens. Sie gehören nach haex-ui, sobald eine zweite Extension sie braucht. |

## 9. Checks

`pnpm check:design` aus haex-ui mit einer eigenen `design-check.config.json` für Merlin (wie bei haex-mas). Sie deckt Farbliterale, Palettenklassen und beliebige Farbwerte ab; Rohelemente (Abschnitt 4) prüft die eingesetzte Version von haex-ui (0.4.0) nicht, diese Regel bleibt vorerst Sache der Durchsicht. Die Datei trägt die Ausnahmen aus Abschnitt 8 mit Pfad und Grund ein.

Keine mechanische Prüfung gibt es bisher für die Regel, die am meisten eine bräuchte: **keine dekorative Animation beim Lesen und Rechnen, und Bewegung nur über die Tokens aus `motion.css`**. Dafür gibt es `app/lib/motionRule.test.ts` (`animate-*`, `transition-*` und `@keyframes` außerhalb der erlaubten Komponenten). **Szenen** prüft zusätzlich `app/lib/scene/sourceRules.test.ts` an den Quelltexten von `app/components/scene/`, `app/lib/scene/` und der Puppe: Bewegung nur über die Tokens (kein `animate-*`, `transition-*`, `@keyframes`, kein `duration-*`, `delay-*`, `ease-*`, kein `setTimeout` oder `setInterval`, den Takt `requestAnimationFrame` nur in `ScenePlayer`), keine Farbliterale und keine Palettenklassen (einzige Ausnahme `puppet.css`), höchstens 300 Zeilen je Komponente und 500 je Quelldatei. Dazu kommen Tests für „Sterne werden nie abgezogen“ und „Sterne nur durch Verstehen“ (SC-014).

## 10. Bildsprache und Szenen

Gilt für jede Visualisierung, in jedem Fach. Die Gründe und die Werkzeugwahl stehen in `docs/research/03-visualisierung.md`.

- **Eine Szene ist eine Funktion von Parametern und Zeit** (Szenenvertrag, Abschnitt 11 der Recherche). Abspielen, Wiederholen, der Regler, die Schrittfolge und der Endzustand ohne Bewegung sind derselbe Mechanismus. Bei Zahlen kommt die Bewegung aus der Formel der Aufgabe, nicht aus einem Film.
- **Wozu bewegt sich etwas?** Jede Szene nennt ihre fachliche Funktion in einem Satz (`purpose`). Ohne Funktion keine Animation (FR-004).
- **Stil**: flache 2D-Formen, eine Linienstärke, runde Enden, eine Bühne mit festem Seitenverhältnis. Farben nur als Rollen der Tokens, damit Hell und Dunkel von selbst stimmen; die einzige Ausnahme sind die Illustrationen der Figur (Abschnitt 8).
- **Bewegung** nur mit Dauer und Easing aus `motion.css`. Ein Schüler, der Animationen abgeschaltet hat, sieht den Endzustand der Szene, der ihre Aussage trägt, und kann die Zeit mit dem Regler trotzdem selbst bewegen.
- **Merlin** ist die durchgehende Figur: Begleiter im Kopf der Einheit und Akteur in Szenen (er wirft, schießt, zeigt), wenn das die Aussage trägt. In allen Fächern dieselbe Gestalt.
- **Kontexte aus der Lebenswelt** (FR-004): ein Ball im Ballsport, eine Brücke, ein Beet. Größen sind echt und mit Quelle im Inhalt, und wo das Modell vereinfacht, sagt die Szene es.
- **Quellen**: Jede Grafik, Karte und Klangdatei steht mit Quelle, Autor, Lizenz und Alternativtext im Manifest (`app/assets/scenes/manifest.json`, geprüft von `app/lib/scene/manifest.test.ts`). Erlaubt sind CC0, gemeinfrei, MIT, ISC, BSD und CC BY; Share-Alike und NonCommercial nur nach Klärung. KI-Bilder dienen als Vorlage zum Nachzeichnen, bis die Rechte geklärt sind.
- **Offene Werkzeuge**: keine proprietäre Software und kein Konto-, Cloud- oder Abo-Zwang zum Bauen oder im Betrieb. Optionale Hilfsdienste (zum Beispiel Higgsfield als Entwurfshilfe) liefern Dateien, die eingecheckt werden; nichts davon ist zum Bauen oder zur Laufzeit nötig.
- **Zugang im Vault**: Die Erweiterung läuft nur im Vault, dort lässt sich keine Adresse eintippen. Im Entwicklungsmodus führt die Übersicht deshalb per Knopf zu `/dev/scenes`, `/dev/units` und `/dev/wasm`, und jede dieser Seiten hat oben „Zur Übersicht“. Im Bau fehlen diese Knöpfe.
- **Prüfstand**: Die Szenengalerie (nur im Entwicklungsmodus, `/dev/scenes`) zeigt jede Szene in Hell und Dunkel, mit Bewegung an und aus, in Tablet- und Handybreite und mit dem Regler. Dort beurteilen wir, ob der Stil über Szenen und Fächer hinweg zusammenpasst. Die Seite `/dev/units` zeigt Einstieg, Szenen und Anwendungsfrage jeder Einheit mit dem Text darum, ebenfalls ohne Vault.

## 11. Sprache und Ton

Gilt für jeden Text, den ein Schüler liest: Einstieg, Theorie, Aufgaben, Rückmeldungen, Beschriftungen. Anlass: Der erste Entwurf klang nach Lehrbuch. Das Vorbild des Nutzers ist die Machart eines Erklärkanals, den er für perfekt hält (einfach, übersichtlich, ein Problem, kleinschrittig erklärt). Die Transkripte liegen außerhalb des Repos und sind urheberrechtlich geschützt; hier steht nur, was wir von der **Machart** übernehmen, in eigenen Worten.

**Oberstes Ziel: Verstehen, nicht Auswendiglernen.** Jeder Sachverhalt, jede Formel und jedes Problem wird so erklärt, dass der Schüler sieht, **warum** es gilt, und die Formel im Notfall selbst wieder herleiten könnte. Daran messen wir jeden Text und jede Aufgabe. Ein Alltagsbezug (zum Beispiel Fußball) ist nur eine Anschauungshilfe, wo er die Mathematik klarer macht; er ist nie das Ziel und wird nicht um jeden Preis gesucht. Daraus folgt:
- **Herkunft vor Formel.** Die Scheitelpunktform entsteht aus dem Verschieben der Normalparabel, die p-q-Formel aus der quadratischen Ergänzung; der Schüler sieht den Schritt selbst, bevor die Formel dasteht.
- **Zu jedem Schritt das Warum**, vor allem bei Kniffen und Vorzeichen (warum steht in der Klammer das Gegenteil?).
- **Selbst prüfen statt glauben.** Der Schüler setzt ein, vergleicht mit dem Graphen und erkennt, dass es stimmt.
- **Die Grenze gehört zur Regel** (wann gilt sie nicht, und was dann).
- **Aufgaben, die Verstehen verlangen**, nicht nur Nachrechnen: Begründen, einen Fehler im Rechenweg finden, dieselbe Aufgabe auf einem anderen Weg lösen, eine Aussage am Graphen erklären. Diese Aufgaben zählen für die Sterne (FR-033).
- **Nur eine Quelle der Wahrheit pro Formel:** Merksatz und Herleitung stehen zusammen, nie die Formel allein.

**Die Machart: ein Problem, Schritt für Schritt, wie am Tisch erklärt.**
- **Mit der Aufgabe anfangen, nicht mit der Regel.** Der Schüler sieht zuerst ein Problem und löst es mit; die Regel ergibt sich aus dem Lösen und wird danach in einem Satz festgehalten. Ein Fachwort fällt erst, nachdem man getan hat, was es benennt.
- **In der Reihenfolge des Denkens sprechen.** Der Text stellt die Frage, die man sich an dieser Stelle selbst stellt („Was kommt vorne hin?“), und beantwortet sie sofort. Jeder Schritt ist ein Gedanke und sagt, **warum** er erlaubt ist (zum Beispiel: man darf etwas hinzufügen, wenn man es gleich wieder abzieht).
- **Eselsbrücken für das, was man verwechselt**, kurz und merkbar (Vorzeichen, Stellen in der Gleichung).
- **Drei Beispiele mit demselben Ablauf, vom leichten zum schweren.** Das letzte bringt das Unangenehme (Bruch, Komma, negative Zahl) und löst es, statt es zu umgehen.
- **Ehrlich sagen, was heute nicht gilt** („Das geht so nur, wenn vor dem x² keine Zahl steht; der andere Fall kommt später“). So lernt der Schüler die Grenze mit.
- **Aufgaben mit Geschichte**: erst klären, worum es geht, mit einer Skizze; ist der Aufgabentext kompliziert, einmal in einfachen Worten wiederholen; dann rechnen. Die Größen werden benannt, bevor sie vorkommen.
- **Der Ton ist gesprochene Sprache**: „du“, kurze Sätze, ein Gedanke je Satz, Wiederholung ist erlaubt, kleine Übergänge wie „okay“ und „schauen wir mal“. Kein Amtsdeutsch, keine Nebensatzketten, Verben statt Hauptwörter. Am Ende zwei Sätze: was ist jetzt anders als vorher.
- **Merlin** ist der, der erklärt: freundlich, mit einem Augenzwinkern; die Mathematik darin bleibt genau. Keine Floskeln („Hervorragend!“), keine Belehrung.

**Die Dinge heißen, wie sie heißen.** Eine Half Pipe ist eine Half Pipe, ein Freistoß ein Freistoß, eine Mulde eine Mulde, wenn es wirklich eine ist; Mathematik-Wörter bleiben, wo sie die Sache treffen (Scheitelpunkt, Nullstelle). Falsch ist ein Wort, das die Sache verfehlt oder nach Amt klingt. Es gibt keine Wortliste.

**Prüffrage vor jedem Text**: Würde ein Vierzehnjähriger das so sagen, wenn er es einem Freund erklärt? Wenn nicht, neu schreiben.

- **Einstieg**: eine Frage, die man selbst gern beantwortet haben möchte, in höchstens zwei kurzen Sätzen. Kein Vorspann.
- **Maße und Annahmen** gehören nicht in den Satz und nicht unter das Bild. Der Text nennt die Zahl; woher sie kommt, steht im Inhalt und auf den Prüfseiten (Abschnitt 12).
- **Rückmeldung** nennt die Stelle und sagt, was als Nächstes zu tun ist, in einem Satz.

**Mechanisch geprüft** (Test über den Inhalt, `app/content/style.test.ts`) wird nur die Länge von Sätzen und des Einstiegs. Ob ein Text gut klingt, prüft kein Test, sondern ein Mensch, der so redet. **[OPEN: Beispiele für „so ja“ und „so nein“ nach den ersten Texten mit dem Nutzer abgleichen und hier eintragen.]**

## 12. Diagramme: wenig Text, viel Fläche

Gilt für jede Szene und jede Darstellung (`SceneStage`, `ParabolaExplorer`, später Karten). Anlass: Eine Szene trug unter der Bühne Abspielleiste, Statuszeile, zwei Regler, vier Messwerte, eine Gleichung, eine Faktenzeile und einen Ergebnissatz, und die Figur war in der Bühne eine Briefmarke. Dieselbe Szene stand in einer Einheit viermal untereinander.

**Zeigen, nicht erklären.**
- Text im Bild nur als Beschriftung **direkt am Gegenstand**: höchstens drei je Bild, jede höchstens drei Wörter oder eine Zahl oder Formel. Keine Sätze, keine Fußnoten, keine Wertetabellen im Bild.
- Das Ergebnis steht **einmal** und am Gegenstand („Tor!“), nicht als Statuszeile und Satz und Alternativtext zugleich. Der Alternativtext ist für Hilfstechnik, nicht für die Anzeige.
- Bedienhinweise („Bewegung ist aus …“) stehen höchstens als Symbol mit Tooltip.

**Den Platz füllen.**
- Der Weltausschnitt wird auf den Inhalt zugeschnitten: Die Parabel nimmt mindestens zwei Drittel der Breite und die Hälfte der Höhe ein; kein leerer Himmel, kein leeres Drittel.
- Merlin als Akteur ist mindestens ein Viertel so hoch wie die Bühne. Eine Figur, die man nicht erkennt, wird weggelassen oder größer gezeichnet.
- Achsen sparsam: Teilstriche in sinnvollen Schritten (2, 5, 10), nur eine Einheit je Achse.
- Das Bild bekommt die Breite des Bereichs; ab `split` steht es im Bereich `visual` neben dem Text (Abschnitt 5), unterhalb von `split` oben.

**Ein Bild, nicht viele.**
- Eine Szene steht in einer Einheit **einmal**. Zeigen mehrere Gedanken dasselbe Bild, bleibt es stehen (Bereich `visual`) und der Text daneben wechselt; Gedanken wiederholen die Szene nie untereinander.
- Die Standardansicht ist Bühne und Abspielen. Alles andere ist auf Wunsch da: Regler nur, wenn die Aufgabe das Verändern verlangt; die Zahlen (Winkel, Geschwindigkeit, Gleichung) hinter „Mehr Zahlen“ (`ShadcnCollapsible`). **Quellen, Maße und Modellannahmen sehen nur die, die prüfen**: sie stehen im Inhalt (`source`, `provenance`) und auf den Prüfseiten (`/dev/scenes`, Eigenschaft `sources`), nie unter einem Bild für den Schüler. Sie haben mit der Aufgabe nichts zu tun. Kein Tempo zum Einstellen, und alle Knöpfe einer Steuerung sind Icon-Knöpfe gleicher Größe.

**Budget für die erste Sicht** einer Szene: ein Bild, eine Steuerung (Abspielen), höchstens ein Satz Text. Was darüber hinausgeht, ist eine Entscheidung, die im Pull Request begründet wird. Geprüft in der Galerie (`/dev/scenes`) mit einem Test, der die sichtbaren Textknoten einer Szene in der Standardansicht zählt.

## Offen

Entschieden seit dem ersten Entwurf: Sterne sind gold (Rolle `star`); eine ungültige Zeile in der Auswertung trägt `tertiary` mit Symbol und neutralem Text, nicht `error` (Nutzer: Farbe ist nicht entscheidend, Vorschlag übernommen); die Rückmeldung zu Zeilen kommt nicht sofort, sondern nach „Abgeben“, in der geführten Übung sofort (FR-037); Merlin bekommt eigene Umbruchbreiten und folgt dem Eingabegerät; Aufgabe und Lösung sind getrennte Tabs, die Lösung hat mehrere Seiten (FR-038); die Verzeichnisse `app/components/merlin/` und `app/layouts/` sind bestätigt.

- [OPEN: Endgültiger Stil der Merlin-Figur. Sie soll lebendig und sympathisch wirken und als Akteur in Szenen animierbar sein (Abschnitt 10). Die erste Fassung ist eine einfache SVG-Puppe aus benannten Gruppen (Phase 9); die Endfassung entsteht aus einem Entwurf (Blender, optional Higgsfield) und wird in dieselben Gruppen gezeichnet (Inkscape). Zu klären: Rechte an KI-Entwürfen, Abgrenzung zu geschützten Filmfiguren, Prüfung durch den Nutzer.]
- [OPEN: Die Umbruchbreiten `split` und `wide` sind als Tokens in `app/assets/css/merlin.css` gesetzt, als erste Wahl. Zu bestätigen mit dem ersten Bild auf Tablet und Computer; eine Änderung betrifft nur die Tokens.]
- [OPEN: Wiederverwendung aus haex-notes (`FormulaEditor`, `formulaNotation`, `lib/math`, Seitenliste, Papierarten) für `TermAnswer`, `MathText` und `SolutionPages`. Der Plan (`speckit.reuse.plan`) entscheidet, ob Code geteilt oder neu gebaut wird; handschriftliche Eingabe gehört nicht zu Feature 001.]
- [OPEN: Ob das Wechseln zwischen Aufgabe und Lösung in der Praxis stört. `TaskHeader` mildert es; zu prüfen am ersten Entwurf.]
