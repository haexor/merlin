# Feature Specification: Lehrpläne und Routen

**Feature Branch**: `002-lehrplaene-und-routen`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Lehrpläne und Routen (Feature 002). Merlin gibt Wege vor: Der Stoff liegt in einer Bibliothek aus Modulen (ein Ziel, 10–15 Min, ohne Bundesland/Klasse) über einem Graphen aus Fertigkeiten mit „kommt vorher“-Beziehungen. Ein Lehrplan ist eine geordnete, in Etappen (z. B. Lernbereiche mit Zeitrichtwert und Wahlteilen) gegliederte Auswahl von Modulen. Lehrpläne erstellen wir (zuerst Sachsen · Gymnasium · Klasse 9 Mathematik), Schulen/Lehrkräfte (für ihre Klasse, signiert, als Datei oder Link weitergegeben, mit eigenen Modulen) und Schüler selbst (z. B. für eine Klassenarbeit mit Datum; Merlin verteilt Module und Wiederholungen auf die Tage bis dahin; ersetzt das früher geplante Feature 002 Klassenarbeits-Übungsplan). Der Schüler wählt einen oder mehrere Pläne; aus der Reihenfolge des Plans berechnet Merlin seine Route: Hauptlinie mit „Du bist hier“ und nächstem Schritt, wenige optionale Abstecher, Wiederholungsstationen, Etappen-Check am Ende, Sprungtest, um Bekanntes abzuhaken. Der Graph prüft nur und warnt bei fehlenden Voraussetzungen (Vorschlag „davor einfügen“ oder „so lassen“, gesperrte Stationen bleiben sichtbar und nennen den Grund, „trotzdem ansehen“ möglich). Lernstand hängt an Fertigkeiten, nicht an Modulversionen, und zählt in allen Plänen; Fortschritt als Stufen je Fertigkeit (Neu, Angefangen, Sicher, Gefestigt) statt Punkte, keine Streaks/Ranglisten. Jedes Modul folgt einem festen Ablauf: Frage und Ziel, Anknüpfen, Erkunden, Ordnen (Merksatz), Üben, Weiterdenken; Begriff-Module erst erkunden, Verfahren-Module erst vormachen mit ausgeblendeter Hilfe. Vertrauensstufen: von Merlin geprüft, von einer Schule (Schulschlüssel), selbst gebaut (nur lokal). Pakete mit stabiler ID, Version, Prüfsumme, Signatur, Lizenz; Katalogdatei statt Server; läuft offline im Vault. Grundlage: docs/research/06-lernapps-stoffaufbau-und-lehrplanrouten.md und der Entwurf auf der Design-Zeichenfläche."

## Clarifications

### Session 2026-12-19

- Q: Ersetzen Stufen je Fertigkeit (Neu, Angefangen, Sicher, Gefestigt) die Sterne aus 001? → A: Das ist nur eine andere Darstellung derselben Sache. Es bleibt bei den bis zu fünf goldenen Sternen aus FR-033/FR-034 von 001. Neu ist, dass sie je Fertigkeit geführt werden; eigene Stufennamen gibt es nicht.
- Q: Wie wird der Schlüssel einer Schule vertrauenswürdig? → A: Merlin braucht keine eigenen Schlüssel. haex-vault hat eine Identität je Vault, Kontakte mit bestätigter Herkunft und Weitergabe an Kontakte. Eine Lehrkraft gibt ihren Plan über die Vault an ihre Kontakte weiter; welcher Kontakt einen Plan geschickt hat, sagt die Vault. Eigene Signaturen, Prüfsummen und Schulschlüssel entfallen.
- Q: Gehört ein Werkzeug für eigene Module von Lehrkräften in dieses Feature? → A: Nein. Lehrkräfte bauen in 002 nur Pläne aus Modulen der Bibliothek; eigene Module kommen später.
- Q: Muss ein Modul 10 bis 15 Minuten dauern? → A: Nein. 10 bis 15 Minuten sind ein Richtwert. Es kann kürzere und längere Module und Übungen geben.

## Verhältnis zu Spec 001

Diese Spec baut auf `specs/001-quadratische-funktionen/spec.md` auf und ändert dort einige Festlegungen. Der Nutzer hat am 19.12.2026 entschieden: **Merlin gibt Wege vor**, und Schüler wie Lehrkräfte können zusätzlich eigene Lehrpläne bauen, die genauso als Route abgearbeitet werden (`docs/research/00-zusammenfassung.md`, Nachtrag Teil C).

- **FR-005 von 001 (Satz „Die Reihenfolge der Bearbeitung bleibt dem Schüler überlassen“)** und **FR-016 von 001 (Satz „Merlin schreibt keine Reihenfolge vor und kennt keine Termine“)** gelten nicht mehr. An ihre Stelle treten FR-010 bis FR-016 dieser Spec: Die Reihenfolge kommt aus dem gewählten Lehrplan; Abstecher, Sprungtest und „trotzdem ansehen“ bleiben als Auswege.
- **Annahme „Themenorientiert statt terminorientiert“ von 001** gilt nicht mehr: Ein eigener Lehrplan darf ein Datum tragen (FR-020 bis FR-023).
- **Sterne (FR-033/FR-034 von 001)** gelten weiter, werden aber je Fertigkeit geführt statt je Stoffgebiet (FR-024 bis FR-027).
- **FR-019 und FR-020 von 001** (offline, Merlin sendet nichts an Dritte) gelten mit genau einer Ausnahme: der Weitergabe eines Klassenplans über haex-vault, die der Nutzer selbst auslöst (FR-044, FR-050, FR-051). Dafür bekommt Merlin die Berechtigungen der Vault für Kanäle und Kontakte.
- **Einheit → Modul**: Was in 001 „Einheit“ heißt, heißt hier „Modul“. Die sechs Phasen aus 001 gehen in den Modul-Ablauf aus FR-030 über.

Alle übrigen Anforderungen aus 001 gelten weiter, ausdrücklich FR-015 (zeitversetzte Wiederholung), FR-017 (Tagesziel), FR-018 (keine Streaks, Herzen, Ranglisten), FR-019 (offline) und FR-020 (nur im Vault, keine personenbezogenen Daten), beide mit der Ausnahme oben, FR-032 (Abgleich ohne Verlust) und FR-039 bis FR-049 (Einstieg, Sprache, Verstehen).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Den Lehrplan der Klasse wählen und die Route gehen (Priority: P1)

Der Schüler öffnet Merlin zum ersten Mal, wählt „Sachsen · Gymnasium · Klasse 9 · Mathematik“ und sieht seine Route: Etappen (die Lernbereiche des Lehrplans), darin Stationen, eine Markierung „Du bist hier“ und einen deutlichen nächsten Schritt. Er startet das nächste Modul, schließt es ab und sieht danach auf der Route, wo er jetzt steht und was als Nächstes kommt.

**Why this priority**: Das ist die Kernidee des Features. Ohne eine Route, die dem Schüler sagt, was als Nächstes dran ist, gibt es keinen vorgegebenen Weg. Alle anderen Stories nutzen dieselbe Route.

**Independent Test**: Mit nur dem mitgelieferten Sachsen-Plan und den vorhandenen Modulen zu quadratischen Funktionen wählt ein Schüler ohne Hilfe den Plan, startet die erste Station und findet nach dem Abschluss den nächsten Schritt.

**Acceptance Scenarios**:

1. **Given** Merlin ist neu und kein Plan gewählt, **When** der Schüler Merlin öffnet, **Then** bietet Merlin die Planwahl an; der Sachsen-Plan steht oben und trägt die Herkunft „Von Merlin“.
2. **Given** ein gewählter Plan, **When** der Schüler die Startseite öffnet, **Then** sieht er die aktuelle Etappe, „Du bist hier“ und genau einen hervorgehobenen nächsten Schritt, den er mit einem Tippen startet.
3. **Given** der Schüler schließt ein Modul ab, **When** er zur Route zurückkehrt, **Then** ist die Station als erledigt markiert, „Du bist hier“ steht bei der nächsten Station, und die Sterne der zugehörigen Fertigkeit sind aktualisiert.
4. **Given** eine Etappe des Plans hat noch keine Module (zum Beispiel „Rechtwinklige Dreiecke“), **When** der Schüler die Route ansieht, **Then** ist die Etappe sichtbar, als „kommt noch“ gekennzeichnet und blockiert die übrigen Etappen nicht.
5. **Given** die Route enthält einen Abstecher, **When** der Schüler ihn übergeht, **Then** gilt die Hauptlinie trotzdem als vollständig, und nichts wird als Rückstand angezeigt.
6. **Given** alle Stationen einer Etappe sind erledigt, **When** der Schüler weitergeht, **Then** bietet Merlin den Etappen-Check an (gemischte Aufgaben über die Etappe, wie der Themen-Check aus 001).

---

### User Story 2 - Einen eigenen Plan für eine Klassenarbeit bauen (Priority: P2)

Der Schüler hat in drei Wochen eine Klassenarbeit. Er legt einen eigenen Plan an, gibt ihm einen Namen und das Datum, wählt aus der Bibliothek die Module, die drankommen, und bringt sie in eine Reihenfolge. Merlin prüft die Auswahl, weist auf fehlende Voraussetzungen hin und verteilt Module, Wiederholungen und einen Check auf die Tage bis zum Datum.

**Why this priority**: Das ist der zweite Weg zu einer Route und ersetzt das früher geplante Feature „Klassenarbeits-Übungsplan“. Es macht Merlin für einen konkreten Anlass nützlich.

**Independent Test**: Der Schüler baut ohne Hilfe einen Plan mit Datum aus fünf Modulen; Merlin zeigt eine Tagesverteilung bis zum Datum, und der Plan erscheint als eigene Route.

**Acceptance Scenarios**:

1. **Given** die Bibliothek, **When** der Schüler „Plan bauen“ wählt, **Then** kann er Module suchen, hinzufügen, entfernen und umordnen; die geschätzte Gesamtdauer steht immer sichtbar.
2. **Given** der Schüler fügt „p-q-Formel“ hinzu, ohne „Quadratische Ergänzung“ im Plan zu haben und ohne dafür mindestens zwei Sterne, **When** Merlin die Auswahl prüft, **Then** erscheint ein Hinweis mit Grund und den Wahlmöglichkeiten „davor einfügen“ und „so lassen“.
3. **Given** der Schüler wählt „so lassen“, **When** er den Plan speichert, **Then** wird der Plan wie gewählt gespeichert; die betroffene Station zeigt auf der Route den Grund und lässt sich trotzdem öffnen.
4. **Given** ein Datum in drei Wochen, **When** der Schüler den Plan speichert, **Then** zeigt Merlin, an welchen Tagen welche Module, Wiederholungen und der Check vorgesehen sind; die Tagesmenge überschreitet sein Tagesziel (FR-017 aus 001) nicht.
5. **Given** ein Datum in zwei Tagen und mehr Module, als in zwei Tagen sinnvoll passen, **When** der Schüler speichert, **Then** sagt Merlin das ruhig und schlägt vor, mit dem Sprungtest zu beginnen und sich auf die unsicheren Fertigkeiten zu konzentrieren; Merlin zeigt dabei keinen Countdown und keine Warnfarben.
6. **Given** das Datum ist vorbei, **When** der Schüler Merlin öffnet, **Then** fragt Merlin einmal, ob der Plan archiviert werden soll; der Lernstand bleibt in jedem Fall erhalten.

---

### User Story 3 - Bekanntes per Sprungtest abhaken (Priority: P3)

Der Schüler kann die ersten Stationen einer Etappe schon, weil er sie im Unterricht gelernt hat. Statt jedes Modul durchzuarbeiten, macht er einen kurzen Sprungtest. Was er sicher beherrscht, hakt Merlin ab, und „Du bist hier“ springt zur ersten Station, bei der er noch etwas lernen kann.

**Why this priority**: Ein vorgegebener Weg darf Schüler, die schon weiter sind, nicht ausbremsen. Ohne Sprungtest wirkt die Route wie Pflichtprogramm.

**Independent Test**: Ein Schüler, der die ersten drei Fertigkeiten einer Etappe beherrscht, besteht den Sprungtest dafür in höchstens zehn Minuten; danach stehen genau diese drei Stationen auf „erledigt“.

**Acceptance Scenarios**:

1. **Given** eine Etappe mit mindestens zwei noch nicht erledigten Stationen, **When** der Schüler die Etappe ansieht, **Then** bietet Merlin einen Sprungtest an und nennt vorher, wie lange er etwa dauert und welche Stationen er abdecken kann.
2. **Given** der Schüler löst im Sprungtest die Aufgaben zu einer Fertigkeit ohne Hilfe richtig, **When** der Test endet, **Then** gilt die zugehörige Station als erledigt, die Fertigkeit hat zwei Sterne, und eine zeitversetzte Wiederholung wird eingeplant.
3. **Given** der Schüler scheitert an einer Fertigkeit, **When** der Test endet, **Then** springt „Du bist hier“ zu dieser Station; der Misserfolg wird neutral benannt („Hier fangen wir an“) und nimmt keinen Stern weg.

---

### User Story 4 - Einen Klassenplan der Lehrkraft übernehmen (Priority: P4)

Eine Lehrkraft stellt in Merlin für ihre Klasse einen Plan aus Modulen der Bibliothek zusammen, etwa in der Reihenfolge ihres Unterrichts, und gibt ihn über haex-vault an die Schüler ihrer Klasse weiter, die sie als Kontakte hat. Der Schüler sieht den Plan in Merlin mit dem Namen der Lehrkraft als Absender und übernimmt ihn als Route.

**Why this priority**: Lehrkräfte als Herausgeber sind ausdrücklich gewollt, setzen aber die Planwahl (Story 1) und den Planbau (Story 2) voraus.

**Independent Test**: Eine Lehrkraft baut in ihrer Vault einen Plan „Für meine Klasse“ und gibt ihn an einen Kontakt weiter; in der Vault des Schülers erscheint der Plan in Merlin mit der Lehrkraft als Absender und lässt sich als Route wählen, auch wenn das Gerät gerade offline ist, sobald die Weitergabe angekommen ist.

**Acceptance Scenarios**:

1. **Given** die Lehrkraft baut einen Plan und wählt „Für meine Klasse“, **When** sie ihn weitergibt, **Then** wählt sie die Empfänger aus ihren Kontakten in haex-vault; der Plan enthält keine Angaben über Schüler.
2. **Given** ein Plan ist über haex-vault von einem Kontakt angekommen, **When** der Schüler ihn öffnet, **Then** zeigt Merlin den Kontakt als Absender, die Lizenz, die Version und die enthaltenen Module, bevor er den Plan übernimmt.
3. **Given** ein Plan kommt als lose Datei ohne Absender, den die Vault bestätigt, **When** der Schüler ihn übernimmt, **Then** trägt er die Herkunft „Absender unbekannt“.
4. **Given** die Lehrkraft gibt eine neue Version desselben Plans weiter, **When** der Schüler sie übernimmt, **Then** ersetzt sie die alte Version; sein Lernstand bleibt unverändert, und schon erledigte Stationen bleiben erledigt.
5. **Given** ein angekommener Plan ist unvollständig oder nicht lesbar, **When** der Schüler ihn übernehmen will, **Then** lehnt Merlin ihn mit einem verständlichen Grund ab, und nichts wird verändert.

---

### User Story 5 - Fortschritt je Fertigkeit über alle Pläne sehen (Priority: P5)

Der Schüler hat den Sachsen-Plan und einen eigenen Klassenarbeitsplan. Ein Modul, das in beiden vorkommt, bearbeitet er einmal; es zählt in beiden. In einer Übersicht sieht er je Fertigkeit seine Sterne.

**Why this priority**: Der gemeinsame Lernstand macht mehrere Pläne erst sinnvoll. Er baut auf allen vorherigen Stories auf.

**Independent Test**: Nach dem Abschluss eines Moduls im Plan A steht die zugehörige Station in Plan B ohne weiteres Zutun auf „erledigt“, und die Fertigkeit zeigt in beiden Plänen dieselben Sterne.

**Acceptance Scenarios**:

1. **Given** ein Modul kommt in zwei Plänen vor, **When** der Schüler es in einem davon abschließt, **Then** ist es in beiden erledigt.
2. **Given** eine Fertigkeit hat zwei Sterne, **When** eine zeitversetzte Wiederholung nach mindestens einem Tag ohne Hilfe gelingt, **Then** bekommt sie den dritten Stern und gilt als erarbeitet.
3. **Given** eine Wiederholung misslingt, **When** der Schüler die Übersicht öffnet, **Then** wird kein Stern abgezogen; die Fertigkeit zeigt neutral „Auffrischen“, und auf der Route erscheint eine Wiederholungsstation.

---

### Edge Cases

- **Fehlende Voraussetzung, die der Schüler schon kann**: Hat die vorausgesetzte Fertigkeit mindestens zwei Sterne, warnt Merlin nicht, auch wenn das Modul nicht im Plan ist.
- **Kreis im Fertigkeiten-Graphen**: Ein Plan oder Modul, dessen „kommt vorher“-Beziehungen einen Kreis bilden, wird abgelehnt.
- **Modul wird ersetzt**: Ein Modul in einer neuen Version oder mit Nachfolger erscheint im Plan als Nachfolger. Gibt es keinen Nachfolger, zeigt die Station „nicht mehr verfügbar“, wird übersprungen und blockiert nichts.
- **Unbekanntes Modul im angekommenen Plan**: Verweist ein Plan auf ein Modul, das nicht in der Bibliothek liegt, übernimmt Merlin den Plan und kennzeichnet die Station als „fehlt“; der Schüler erfährt vorher, wie viele Stationen fehlen.
- **Zwei Versionen desselben Plans**: Es gibt je Plan immer nur eine aktive Version; eine ältere Version ersetzt eine neuere nur nach Rückfrage.
- **Plan ohne offenen Schritt**: Sind alle Stationen erledigt, zeigt die Route „Plan geschafft“ und bietet Wiederholung und Vertiefung an, ohne neue Pflicht.
- **Mehrere Pläne mit Datum**: Überschneiden sich zwei Pläne mit Datum, plant Merlin die Tage nach dem früheren Datum zuerst und sagt das.
- **Datum ändert sich**: Verschiebt der Schüler das Datum, verteilt Merlin die verbleibenden Stationen neu; Erledigtes bleibt erledigt.
- **Wahlteil**: Bei einer Etappe mit Wahlteilen (zum Beispiel Sachsen, Wahlbereich) steht die Wahl als erste Station der Etappe, bis der Schüler einen Wahlteil gewählt hat. Danach steht der gewählte in der Hauptlinie; die anderen bleiben unter der Etappe sichtbar, lassen sich später wählen und zählen nicht als Abstecher.
- **Lernstand aus Feature 001**: Nach dem Update ist jeder Versuch und jeder Lernstand aus 001 einer Fertigkeit zugeordnet; nichts geht verloren.
- **Abgleich zwischen Geräten**: Wählt der Schüler auf zwei Geräten verschiedene Pläne oder baut er auf beiden denselben eigenen Plan um, führt der Abgleich beide zusammen, ohne Versuche zu verlieren (FR-032 aus 001); bei widersprüchlicher Reihenfolge gewinnt die zuletzt geänderte.
- **Kontakt entfernt**: Entfernt der Schüler die Lehrkraft aus seinen Kontakten, bleibt ein schon übernommener Plan erhalten; neue Versionen von ihr kommen nicht mehr an.

## Requirements *(mandatory)*

### Functional Requirements

#### Bibliothek und Fertigkeiten

- **FR-001**: Der Stoff MUSS in einer Bibliothek aus Modulen liegen. Ein Modul hat genau ein Lernziel und eine geschätzte Dauer (Richtwert 10 bis 15 Minuten; kürzere und längere sind erlaubt) und trägt kein Bundesland, keine Schulform und keine Klassenstufe.
- **FR-002**: Jedes Modul MUSS angeben, welche Fertigkeit es lehrt. Was es voraussetzt, folgt aus den „kommt vorher“-Beziehungen dieser Fertigkeit.
- **FR-003**: Fertigkeiten MÜSSEN durch Beziehungen „kommt vorher“ verbunden sein. Diese Beziehungen DÜRFEN KEINEN Kreis bilden.
- **FR-004**: Die vorhandenen Einheiten aus 001 MÜSSEN als Module in der Bibliothek stehen; jedes Lernziel aus 001 MUSS einer Fertigkeit entsprechen.
- **FR-005**: Module MÜSSEN eine stabile Kennung behalten, wenn sie überarbeitet werden. Ein Modul, das ein anderes ablöst, MUSS seinen Vorgänger nennen.

#### Lehrpläne

- **FR-006**: Ein Lehrplan MUSS eine geordnete Auswahl von Modulen sein, gegliedert in Etappen. Eine Etappe hat einen Namen, eine Reihenfolge und optional einen Zeitrichtwert in Unterrichtsstunden und Wahlteile.
- **FR-007**: Merlin MUSS mit einem Lehrplan „Sachsen · Gymnasium · Klasse 9 · Mathematik“ ausgeliefert werden, dessen Etappen den Lernbereichen des amtlichen Lehrplans folgen (Funktionen und Potenzen; Kreise, Kreiszylinder, Kugeln; Rechtwinklige Dreiecke; Auswerten von Daten; Vernetzung; Wahlbereich). Etappen ohne Module MÜSSEN als „kommt noch“ sichtbar sein.
- **FR-008**: Der Schüler MUSS einen oder mehrere Pläne wählen können. Genau einer ist zu jedem Zeitpunkt der aktuelle Plan, dessen Route die Startseite zeigt; der Schüler kann den aktuellen Plan jederzeit wechseln.
- **FR-009**: Jeder Plan MUSS seine Herkunft zeigen (FR-040).

#### Route

- **FR-010**: Merlin MUSS aus der Reihenfolge des aktuellen Plans eine Route berechnen: eine Hauptlinie aus Stationen je Etappe, die Markierung „Du bist hier“ und genau einen hervorgehobenen nächsten Schritt.
- **FR-011**: Eine Route DARF je Etappe höchstens zwei optionale Abstecher enthalten. Abstecher zählen nicht zur Vollständigkeit der Etappe und erscheinen nie als Rückstand. Nicht gewählte Wahlteile sind keine Abstecher.
- **FR-012**: Merlin MUSS fällige Wiederholungen (FR-015 aus 001) als Wiederholungsstationen auf der Route zeigen, vor dem nächsten neuen Modul.
- **FR-013**: Am Ende jeder Etappe MUSS ein Etappen-Check stehen: gemischte Aufgaben über die Fertigkeiten der Etappe mit Auswertung je Fertigkeit.
- **FR-014**: Merlin MUSS für jede Etappe mit mindestens zwei offenen Stationen einen Sprungtest anbieten. Eine Fertigkeit, deren Aufgaben im Sprungtest ohne Hilfe gelöst werden, bekommt zwei Sterne, ihre Station gilt als erledigt, und eine zeitversetzte Wiederholung wird eingeplant. Ein misslungener Sprungtest DARF KEINEN Stern abziehen.
- **FR-015**: Eine Station, deren vorausgesetzte Fertigkeiten noch nicht begonnen sind (kein Stern und kein dazugehöriges Modul geöffnet), MUSS als gesperrt sichtbar bleiben, den Grund nennen (welche Fertigkeit fehlt und wo sie gelernt wird) und sich mit „trotzdem ansehen“ öffnen lassen.
- **FR-016**: Nach einem Modul, einem Check oder einem Sprungtest MUSS Merlin zur Route zurückführen und den neuen Stand zeigen. Der Schüler DARF jede Station außerhalb der Reihenfolge öffnen; Merlin hält ihn nicht auf.

#### Eigene Pläne und Datum

- **FR-017**: Der Schüler MUSS eigene Pläne bauen können: Name, optional ein Datum, Module aus der Bibliothek hinzufügen, entfernen, umordnen und in Etappen gruppieren. Die geschätzte Gesamtdauer MUSS dabei sichtbar sein.
- **FR-018**: Beim Bauen MUSS Merlin jede Auswahl gegen den Fertigkeiten-Graphen prüfen. Fehlt eine Voraussetzung im Plan und hat sie im Lernstand weniger als zwei Sterne, MUSS Merlin warnen, den Grund nennen und „davor einfügen“ oder „so lassen“ anbieten. Merlin DARF den Plan nicht eigenmächtig ändern.
- **FR-019**: Eigene Pläne des Schülers MÜSSEN die Herkunft „Selbst gebaut“ tragen und im Vault bleiben. Weitergeben lässt sich nur ein Plan, der als „Für meine Klasse“ markiert ist (FR-044).
- **FR-020**: Trägt ein Plan ein Datum, MUSS Merlin Module, Wiederholungen und einen Check auf die Tage bis dahin verteilen. Die Menge je Tag DARF das Tagesziel des Schülers (FR-017 aus 001) nicht überschreiten, und der Check liegt vor dem Datum.
- **FR-021**: Reicht die Zeit bis zum Datum nicht, MUSS Merlin das sagen und vorschlagen, mit dem Sprungtest zu beginnen und unsichere Fertigkeiten vorzuziehen. Merlin DARF dabei keinen Countdown, keine Warnfarben und keine Benachrichtigungen verwenden.
- **FR-022**: Ändert der Schüler das Datum oder fallen Tage aus, MUSS Merlin die verbleibenden Stationen neu verteilen, ohne Erledigtes zurückzusetzen und ohne verpasste Tage als Rückstand anzuzeigen.
- **FR-023**: Ist das Datum vorbei, MUSS Merlin einmal anbieten, den Plan zu archivieren. Archivierte Pläne bleiben einsehbar; der Lernstand bleibt unverändert.

#### Lernstand und Fortschritt

- **FR-024**: Der Lernstand MUSS an Fertigkeiten hängen, nicht an Modulen, Modulversionen oder Plänen, und in allen Plänen gelten.
- **FR-025**: Jede Fertigkeit MUSS null bis fünf goldene Sterne nach den Kriterien von FR-033/FR-034 aus 001 zeigen; eine Fertigkeit mit drei Sternen gilt als erarbeitet. Etappen und Pläne MÜSSEN zeigen, wie viele ihrer Fertigkeiten erarbeitet sind.
- **FR-026**: Sterne DÜRFEN NICHT abgezogen werden. Misslingt eine Wiederholung, zeigt die Fertigkeit neutral „Auffrischen“, und Merlin plant eine Wiederholungsstation.
- **FR-027**: Eine Station gilt als erledigt, sobald ihre Fertigkeit mindestens zwei Sterne hat, egal in welchem Plan oder Sprungtest das erreicht wurde.
- **FR-028**: Das Update von 001 auf diese Spec MUSS jeden vorhandenen Versuch und jeden vorhandenen Lernstand einer Fertigkeit zuordnen, ohne Verlust.
- **FR-029**: Fortschritt DARF NICHT als Punkte, Serien, Ranglisten oder Vergleich mit anderen gezeigt werden (FR-018 aus 001 gilt weiter).

#### Modul-Ablauf

- **FR-030**: Jedes Modul MUSS diesem Ablauf folgen: **Frage und Ziel** (worum es geht, was man danach kann), **Anknüpfen** (an Bekanntes erinnern), **Erkunden**, **Ordnen** (Merksatz aus dem Erkundeten), **Üben**, **Weiterdenken** (eine Frage, die über das Modul hinausweist). Der Einstieg aus FR-039 und FR-049 von 001 ist Teil von „Frage und Ziel“ und „Anknüpfen“.
- **FR-031**: Ein Modul MUSS als Begriff-Modul oder Verfahren-Modul gekennzeichnet sein. Begriff-Module lassen den Schüler erst erkunden und ordnen danach. Verfahren-Module machen das Verfahren erst vollständig vor und blenden die Hilfe beim Üben Schritt für Schritt aus.
- **FR-032**: Wiederholungsstationen und Etappen-Checks MÜSSEN eigene Stationsarten sein und dürfen den Modul-Ablauf abkürzen (nur Üben mit Auswertung).
- **FR-033**: Zierwerk, das nichts zum Verstehen beiträgt (Geschichten, Bilder, Animationen ohne Bezug zur Sache), DARF in Modulen nicht vorkommen; ein Kontext MUSS die Mathematik tragen, die das Modul lehrt.

#### Herkunft und Weitergabe

- **FR-040**: Jeder Plan und jedes Modul MUSS seine Herkunft zeigen: **Von Merlin** (mit Merlin ausgeliefert), **Von [Name des Kontakts]** (über haex-vault von einem Kontakt erhalten), **Selbst gebaut** oder **Absender unbekannt** (aus einer Datei ohne Absender, den die Vault bestätigt).
- **FR-041**: Pläne und Module MÜSSEN eine stabile Kennung, eine Version und eine Lizenz tragen, Module zusätzlich ihren Herausgeber. Wer einen Plan herausgegeben hat, zeigt seine Herkunft (FR-040).
- **FR-042**: Merlin MUSS einen Plan vor der Übernahme prüfen und ihn vollständig ablehnen, wenn er nicht lesbar ist oder einen Kreis in den „kommt vorher“-Beziehungen enthält, mit einem verständlichen Grund. Eine abgelehnte Übernahme DARF nichts verändern.
- **FR-043**: Wer einen Plan geschickt hat, MUSS Merlin von haex-vault übernehmen. Merlin DARF KEINE eigenen Schlüssel, Signaturen, Konten oder Listen von Schulen führen.
- **FR-044**: Eine Lehrkraft MUSS in Merlin einen Plan „Für meine Klasse“ bauen und über haex-vault an Kontakte weitergeben können. Der Plan DARF KEINE Angaben über Schüler enthalten. Es gibt in diesem Feature keinen Rückkanal von Schülern zur Lehrkraft.
- **FR-045**: Ein Klassenplan MUSS in diesem Feature aus Modulen der Bibliothek bestehen. Eigene Module von Lehrkräften sind ein späteres Feature; Herausgeber und Lizenz je Modul (FR-041) MÜSSEN sie aber schon zulassen.
- **FR-046**: Der Schüler MUSS einen angekommenen Plan auch ohne Internetverbindung übernehmen können. Vor der Übernahme zeigt Merlin Herkunft, Lizenz, Version, die enthaltenen Module und fehlende Module.
- **FR-047**: Eine neuere Version eines Plans MUSS die ältere ersetzen, ohne Lernstand oder erledigte Stationen zu verlieren. Eine ältere Version über eine neuere zu übernehmen MUSS Merlin nur nach Rückfrage tun.
- **FR-048**: Die Pläne und Module von Merlin MÜSSEN mit der Erweiterung ausgeliefert werden. Merlin DARF dafür keinen eigenen Dienst betreiben oder ansprechen und lädt nichts nach.
- **FR-049**: Die Lizenz jedes Plans und Moduls MUSS in Merlin einsehbar sein. Ein Plan, der Module verschiedener Herausgeber enthält, MUSS die Lizenzen aller enthaltenen Module zeigen.

#### Betrieb

- **FR-050**: Alle Funktionen dieses Features MÜSSEN ohne Internetverbindung funktionieren; nur die Weitergabe zwischen zwei Vaults braucht die Verbindung, die haex-vault dafür nutzt.
- **FR-051**: Pläne und Lernstand MÜSSEN ausschließlich im Vault des Nutzers liegen (FR-020 aus 001) und beim Abgleich zwischen Geräten ohne Verlust zusammengeführt werden (FR-032 aus 001). Merlin selbst sendet nichts; eine Weitergabe geschieht nur über haex-vault und nur, wenn der Nutzer sie auslöst.
- **FR-052**: Weitere Bundesländer, Schulformen, Klassenstufen und Fächer MÜSSEN sich als weitere Pläne und Module ergänzen lassen, ohne die Bedienoberfläche zu ändern.

### Key Entities

- **Fertigkeit**: etwas, das der Schüler kann oder lernt (zum Beispiel „Scheitelpunkt aus der Scheitelpunktform ablesen“); entspricht dem Lernziel aus 001. Hat eine stabile Kennung und Beziehungen „kommt vorher“ zu anderen Fertigkeiten.
- **Fertigkeiten-Graph**: alle Fertigkeiten mit ihren „kommt vorher“-Beziehungen, ohne Kreis. Prüft Pläne und Stationen, bestimmt aber keine Reihenfolge.
- **Modul**: eine Lerneinheit zu genau einem Lernziel mit geschätzter Dauer (Richtwert 10 bis 15 Minuten); Art Begriff oder Verfahren; folgt dem Ablauf aus FR-030; lehrt und setzt Fertigkeiten voraus; hat Kennung, Version, Herausgeber, Lizenz und optional einen Vorgänger. Entspricht der Einheit aus 001.
- **Bibliothek**: alle vorhandenen Module mit ihrem Graphen, unabhängig von Bundesland und Klasse.
- **Lehrplan**: geordnete Auswahl von Modulen in Etappen, mit Herkunft, Kennung, Version, Lizenz, optional Datum und Bezug zum amtlichen Lehrplan.
- **Etappe**: Abschnitt eines Lehrplans mit Name, Reihenfolge, optional Zeitrichtwert und Wahlteilen.
- **Route**: die aus dem aktuellen Plan und dem Lernstand berechnete Folge von Stationen mit „Du bist hier“ und nächstem Schritt; wird nicht gespeichert, sondern immer neu berechnet.
- **Station**: ein Punkt der Route: Modul, Abstecher, Wiederholungsstation, Etappen-Check oder Sprungtest; Zustand offen, gesperrt (mit Grund), erledigt, fehlt oder nicht mehr verfügbar.
- **Tagesverteilung**: bei Plänen mit Datum die Zuordnung von Stationen zu Tagen bis zum Datum.
- **Lernstand je Fertigkeit**: Sterne (0 bis 5) und Kennzeichen „Auffrischen“, abgeleitet aus den Versuchen; gilt in allen Plänen.
- **Herkunft**: Von Merlin, Von [Kontakt], Selbst gebaut oder Absender unbekannt; der Absender kommt von haex-vault.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ein Schüler wählt beim ersten Öffnen ohne Hilfe den Sachsen-Plan und startet die erste Station in höchstens einer Minute.
- **SC-002**: Von der Startseite aus ist der nächste Schritt immer mit genau einem Tippen erreichbar.
- **SC-003**: Nach drei Sitzungen kann der Schüler ohne nachzusehen sagen, in welcher Etappe er ist und was als Nächstes kommt.
- **SC-004**: Ein Schüler baut ohne Hilfe einen Plan mit Datum aus fünf Modulen in höchstens fünf Minuten.
- **SC-005**: In einer Prüfsammlung von Plänen warnt Merlin bei 100 % der fehlenden Voraussetzungen und bei 0 % der Pläne ohne fehlende Voraussetzung.
- **SC-006**: Ein Schüler, der die Fertigkeiten einer Etappe beherrscht, hakt sie per Sprungtest in höchstens zehn Minuten ab.
- **SC-007**: Ein über haex-vault weitergegebener Plan zeigt beim Empfänger in 100 % der Fälle den richtigen Kontakt als Absender; 100 % der unlesbaren Pläne oder Pläne mit Kreis in einer Prüfsammlung werden abgelehnt, und der Zustand von Merlin ist danach unverändert.
- **SC-008**: Nach dem Update von 001 ist die Zahl der gespeicherten Versuche gleich, und keine Fertigkeit zeigt weniger Sterne, als ihr Lernstand vorher ergab.
- **SC-009**: Eine in Plan A erledigte Station steht in Plan B sofort auf „erledigt“, ohne dass der Schüler etwas tun muss.
- **SC-010**: Alle Akzeptanzszenarien dieser Spec außer der Weitergabe selbst gelingen ohne Internetverbindung.
- **SC-011**: 100 % der ausgelieferten Module folgen dem Ablauf aus FR-030 und sind als Begriff- oder Verfahren-Modul gekennzeichnet.
- **SC-012**: Bei Plänen mit Datum und ausreichend Zeit ist jede Fertigkeit des Plans vor dem Datum mindestens einmal zeitversetzt wiederholt, und kein Tag überschreitet das Tagesziel.

## Assumptions

- **Grundlage**: Die Entscheidungen beruhen auf `docs/research/06-lernapps-stoffaufbau-und-lehrplanrouten.md` und den Notizen in `docs/research/06-notizen/` sowie dem Entwurf auf der Design-Zeichenfläche (Planwahl, Plan bauen, Route, Ablauf, Einstieg, Spiel, Merksatz, Sprache, Fortschritt, Datenmodell). Die Stufen auf der Zeichenfläche (Neu, Angefangen, Sicher, Gefestigt) werden durch die Sterne ersetzt.
- **Sachsen-Plan von Hand**: Der sächsische Lehrplan liegt nur als PDF vor. Merlin modelliert die Lernbereiche von Klasse 9 von Hand; die Ontologie der FWU (Lizenz CC BY-SA 4.0) dient als Abgleich, nicht als Quelle zur Laufzeit. Zuerst gibt es nur Module zu quadratischen Funktionen (im Lernbereich „Funktionen und Potenzen“).
- **Bekannte Austauschformate**: Die Felder von Plänen und Modulen orientieren sich an verbreiteten Standards für Lehrpläne und Lernmaterial, damit ein späterer Austausch möglich bleibt. Welche, legt der Plan fest.
- **haex-vault kümmert sich um Identität und Weitergabe**: Jede Vault hat eine eigene Identität, Kontakte mit bestätigter Herkunft und Wege, Inhalte an Kontakte weiterzugeben. Welchen dieser Wege Merlin nutzt, legt der Plan fest. Lehrkraft und Schüler sind dort Kontakte; Merlin kennt keine Schulen als eigene Größe.
- **Ein Lernender je Installation**: wie in 001. Eine Lehrkraft nutzt Merlin in ihrer eigenen Vault; einen Lehrkraftmodus mit Klassenliste oder Rückmeldungen von Schülern gibt es in diesem Feature nicht.
- **Merlin-Inhalte kommen mit Updates**: Neue Pläne und Module von Merlin kommen mit Updates der Erweiterung über den Marktplatz von haex-vault. Ein eigenes Nachladen gibt es nicht.
- **Eigene Pläne bleiben privat**: Pläne des Schülers werden nicht weitergegeben, außer als Klassenplan einer Lehrkraft (FR-019). Ein Teilen unter Schülern ist ein späteres Feature.
- **Lizenzen**: Merlin-Module stehen unter einer freien Lizenz, die die Weitergabe erlaubt. Welche genau und wie sich Lizenzen beim Zusammenstellen fremder Module verhalten (zum Beispiel bei „Weitergabe unter gleichen Bedingungen“), klärt der Plan.
- **Zahlenwerte sind Startwerte**: höchstens zwei Abstecher je Etappe, Sprungtest ab zwei offenen Stationen, „erledigt“ ab zwei Sternen. Sie stammen aus der Recherche und aus 001 und sollen sich nach Erfahrung anpassen lassen.
- **Reihenfolge der Umsetzung**: Story 1 hat Vorrang und soll als erstes nutzbar sein; die übrigen folgen in ihrer Reihenfolge.
- **Nicht Teil dieser Spec**: eigene Module von Lehrkräften und ein Werkzeug dafür, Lehrkraftsicht auf den Lernstand von Schülern, Konten, ein Server, ein öffentlicher Marktplatz für Pläne, Pläne anderer Bundesländer, weitere Fächer, die Avatar-Gestaltung (Feature 003) und neue Module außerhalb der quadratischen Funktionen.
