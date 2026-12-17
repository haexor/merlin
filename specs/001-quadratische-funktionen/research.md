# Research: Quadratische Funktionen (Feature 001)

Phase 0 des Plans. Jede Entscheidung nennt Begründung und verworfene Alternativen. Quellen sind mit Link angegeben; was ich nicht belegen konnte, steht als Annahme.

## R1: Prüfer für Lösungswege (FR-007, FR-008, FR-027 bis FR-029, SC-010, SC-011)

**Decision**: Merlin baut einen eigenen, kleinen Prüfer mit exakter Arithmetik für den engen Bereich dieses Themas, keine Computer-Algebra-Bibliothek.

- Zahlbereich: rationale Zahlen (Brüche mit `bigint`) und Summen von rationalen Vielfachen von Quadratwurzeln ganzer Zahlen (`p + q·√r`). Das genügt für p-q-Formel, Mitternachtsformel, Scheitelpunkt und Vieta.
- Terme: Polynome in einer oder mehreren benannten Variablen über diesem Zahlbereich, mit Normalform. Zwei Terme sind gleich, wenn ihre Normalformen gleich sind (exakt, nicht numerisch).
- Gleichungen mit einer Unbekannten: gleichwertig, wenn die Lösungsmengen gleich sind. Lösungen werden exakt bestimmt (lineare und quadratische Gleichungen, biquadratische über Substitution).
- Typische Fehler werden **aus der richtigen Vorzeile erzeugt** (Vorzeichen beim Auflösen einer Klammer, fehlender Summand bei der quadratischen Ergänzung, vertauschte Seiten …) und mit der Eingabe des Schülers verglichen. So wird die Fehlerart benannt (FR-028), ohne zu raten.
- Zweite, unabhängige Prüfung in den Tests: Auswertung an vielen zufälligen rationalen Stellen mit festem Startwert. Sie kreuzt die exakte Prüfung, damit ein Fehler im Kern auffällt.

**Rationale**:
- Der Bereich ist klein und geschlossen (ein Thema, Klasse 9). Dort ist exakte Gleichheit entscheidbar. Das erfüllt „nachprüfbar korrekt“ besser als eine Heuristik.
- Eine Bibliothek müsste dennoch um Schrittprüfung, Fehlererkennung und die deutsche Schreibweise ergänzt werden. Das Kernproblem (Gleichwertigkeit von Zeilen) löst keine der geprüften Bibliotheken.
- Bibliotheken ändern sich schnell: [`@cortex-js/compute-engine`](https://www.npmjs.com/package/@cortex-js/compute-engine) steht auf einer 0.x-Version mit mehr als 300 Veröffentlichungen (MIT). [`nerdamer`](https://www.npmjs.com/package/nerdamer) hat die Lizenz geändert (MIT bis 2.0.0-rc.1, danach Apache-2.0). Für einen Prüfer, dessen Urteil nicht kippen darf, ist eine bewegliche Abhängigkeit ein Risiko.
- [math.js](https://mathjs.org/docs/expressions/algebra.html) hält selbst fest, dass Gleichheit für manche Klassen von Ausdrücken unentscheidbar ist; `simplify` ist kein Löser und liefert bei struktureller Gleichheit falsche Negative (Reihenfolge von Summanden), siehe [Issue 1260](https://github.com/josdejong/mathjs/issues/1260) und die Diskussion [„Resolve equation“](https://github.com/josdejong/mathjs/discussions/3245).

**Alternatives considered**:
- compute-engine: gut zum Einlesen von LaTeX, aber ich habe seine Gleichheits- und Lösungsfunktionen nicht geprüft (die Suche belegt sie nicht), und die 0.x-Versionen ändern sich oft.
- mathjs: Parser brauchbar, aber `simplify` ist für Gleichwertigkeit von Zeilen nicht verlässlich.
- nerdamer: hat einen Löser, aber Lizenzwechsel und uneinheitliche Veröffentlichungsstände.
- Gleichheit nur numerisch an Stichproben: für Terme genügt das statistisch, aber es ist kein Beweis und kann bei Lösungsmengen und Entartungen (D = 0) täuschen. Nur als Gegenprobe.

**Grenzen, die der Plan offen benennt**:
- Mehrere Unbekannte (Extremwertaufgaben): Termgleichheit ist exakt; bei Gleichungen mit mehreren Unbekannten gilt „gleich bis auf einen Faktor ungleich null“ und eine Einsetzung aus den Beziehungen, die die Aufgabe nennt. Geprüft werden die Schritte ab der Zielfunktion (siehe Annahmen der Spec).
- Nenner mit mehreren verschiedenen Wurzeln werden nicht umgeformt; die Zeile gilt dann als „nicht prüfbar“ und wird nicht als falsch gewertet. Das ist für dieses Thema selten.

## R2: Lernstand im Vault und Zusammenführung (FR-014, FR-032, SC-013, SC-014)

**Decision**: Der Lernstand besteht aus **nur anhängenden Versuchen** (`attempts`) und **Stern-Vergaben** mit deterministischem Schlüssel (`star_awards`). Wiederholungs-Fälligkeit und Sternanzeige werden aus den Versuchen berechnet (reine Funktionen), nicht als veränderlicher Zustand gespeichert.

**Rationale**:
- Der Vault führt spaltenweise zusammen (siehe `haexmas/app/database/schemas/index.ts`: „every field that someone can change on its own has its own column“). Ein veränderlicher Zähler („Stufe 2“) zweier Geräte würde dabei überschrieben und könnte einen Versuch verlieren. Ein Versuch mit eigener ID wird nie überschrieben, die Vereinigung verliert nichts (SC-013).
- Eine Stern-Vergabe hat den Schlüssel `<Gebiet>:<Stern>`. Verdienen beide Geräte denselben Stern, entsteht dieselbe Zeile. Der Code kennt keinen Weg, eine Vergabe zu löschen oder zu leeren, daher wird nie ein Stern entzogen (FR-033, SC-014). Nach dem Abgleich vergibt ein idempotenter Abgleichschritt fehlende Sterne aus den vereinigten Versuchen, damit beide Geräte dasselbe zeigen.
- Fälligkeit ist eine Funktion der Versuche eines Aufgabentyps. Dann gibt es keinen zweiten Zustand, der auseinanderlaufen kann. Die Abstände bleiben anpassbar (FR-015), weil sie Parameter der Funktion sind.

**Alternatives considered**:
- Veränderlicher Zähler je Lernziel: einfacher zu lesen, aber verliert beim Abgleich Versuche.
- Ereignisprotokoll mit anschließendem Neuberechnen aller Sterne ohne gespeicherte Vergabe: erfüllt „nie entzogen“ nicht, wenn die Kriterien später geändert werden (FR-033 nennt sie Startwerte).
- Eigene Synchronisation: ausgeschlossen (FR-020).

**Annahme**: Das Zusammenführen pro Spalte und die Zeitstempel verhalten sich wie in `haexmas` beschrieben. Das Verhalten bei zwei Geräten wird mit einem Test gegen die Vault-Datenbank geprüft, sobald ein Vault verfügbar ist (siehe Quickstart); bis dahin ist es nur aus dem Schema-Kommentar von `haexmas` abgeleitet.

## R3: Aufbau und Prüfung der Inhalte (FR-005, FR-007, FR-021, FR-022, FR-031, SC-002, SC-012)

**Decision**:
- Inhalte sind **typisierte Daten im Repository** (`app/content/`), eine Datei je Einheit, mit einem Schema, das beim Laden und im Test geprüft wird. Die Bedienoberfläche kennt keine Inhalte (FR-022): sie liest Thema → Stoffgebiet → Lernziel → Einheit → Aufgabentyp aus den Daten.
- Aufgabentypen erzeugen Varianten aus einem **Startwert** (`seed`) und Parameterbereichen. Ein Versuch speichert Typ und Startwert; die Aufgabe lässt sich so erneut erzeugen, und die Wiederholung wählt einen noch nicht gesehenen Startwert (FR-015).
- **Freigabe-Tor**: `pnpm content:verify` erzeugt je Aufgabentyp mindestens 25 Varianten, prüft Eigenschaften (ganzzahlig, D > 0, a ≠ 0 …), die Musterlösung und die hinterlegten Fehler und schreibt bei Erfolg einen Inhalts-Hash nach `app/content/verified.json`. Die Anwendung bietet nur Aufgabentypen an, deren aktueller Hash dort steht. Ein Test schlägt fehl, wenn ein Aufgabentyp ohne gültigen Eintrag als „freigegeben“ markiert ist (SC-002).
- Die Freigabe der **Erklärungen** (Erwachsener schaut) ist ein Feld `released` in der Einheit, das ein Mensch per Commit setzt. Ohne `released` ist die Einheit nur in der Entwicklung sichtbar.
- Texte und Aufgaben sind **eigene Formulierungen**; die privaten Aufzeichnungen bleiben außerhalb des Repositories (FR-021, `.gitignore`).
- **Prüfbibliothek für das Schema: valibot** (Entscheidung beim Aufgabentyp-Schema). Gemessen mit esbuild minifiziert an einem Schema dieser Größe: valibot ≈ 5 KB (1,8 KB gzip), `zod/mini` ≈ 19 KB (6,6 KB gzip), Zod vollständig ≈ 454 KB (93 KB gzip); valibot ist die schlankste, hat keinen Netzzugriff im Code (nichts mit `fetch`, `XMLHttpRequest`, `WebSocket`) und `schema.test.ts` belegt das Arbeiten bei gesperrter Netzschnittstelle.

**Rationale**: Daten im Repository sind offline, versionierbar und prüfbar. Ein Autorenwerkzeug ist ausdrücklich nicht Teil dieser Spec.

**Alternatives considered**: Inhalte in der Vault-Datenbank (verlangt Einspielen und Zusammenführen von Inhalten, nicht nötig); Inhalte als Markdown (Parameter und Prüfungen lassen sich so nicht typsicher beschreiben).

## R4: Formeldarstellung (FR-006, FR-024)

**Decision**: Darstellung mit MathJax (LaTeX zu SVG) und Eingabe in einfacher Schreibweise mit Symbolhilfe, beides aus `haex-notes` in ein gemeinsames Paket herausgelöst (Entscheidung des Nutzers im Reuse-Schritt). Für den Prüfer wird eine **eigene Leseschicht** gebaut, die dieselbe Schreibweise in einen Term-Baum übersetzt; `formulaNotation` liefert nur LaTeX, keinen Baum.

**Rationale**: Dieselbe Eingabeschreibweise im Editor und im Prüfer verhindert, dass der Schüler etwas sieht, das der Prüfer anders liest. Die Vorschau zeigt den gelesenen Term (DESIGN.md, `TermAnswer`).

**Annahme**: Zahlen werden mit Dezimalkomma und Dezimalpunkt gelesen, Brüche als `a/b`, Potenzen als `^2` oder `²`, Wurzel als `√`/`sqrt`. Die genaue Grammatik steht in `contracts/checker.md`.

## R5: Veränderbare Darstellung der Parabel (FR-003)

**Decision**: Eigenes, kleines SVG, aus den Funktionswerten gezeichnet, ohne Diagrammbibliothek. Farben nur aus `chart-1` bis `chart-5` (DESIGN.md).

**Rationale**: Die Darstellung hat genau ein Verhalten (Parabel verschieben, strecken, spiegeln, Scheitelpunkt, Nullstellen markieren). Eine Bibliothek brächte Gewicht und Eigenarten für wenig Nutzen. Sie lässt sich ohne Bewegung bedienen (Regler und Zahlenfeld).

## R6: Figur und Grafiken (FR-035, DESIGN.md „Offen“)

**Decision**: Das erste Release nutzt eine einfache **Vektorfigur mit Standbildern** (Zustände: ruhig, freut sich, überlegt, hilft) als Platzhalter, sodass die Bausteine nicht auf die Endfassung warten. Die Endfassung entsteht getrennt mit Blender (über Nix verfügbar, nicht installiert) und optional Higgsfield (Zugang noch nicht eingerichtet; keine Voraussetzung dieses Plans). Ausgabeformat, Rechte an erzeugten Grafiken und die Einbindung offline im Bundle klärt der Nutzer vor der Freigabe der Figur.

**Rationale**: Die Figur ist Teil der Erfahrung, aber nicht des Rechnens. Sie darf den Kern nicht blockieren. Rechte an KI-erzeugten Grafiken sind eine Entscheidung des Nutzers, keine technische.

**Nachtrag (3D-Merlin, FR-045; Nutzer, 2026-12-17)**: Merlin soll eine niedliche, verspielte 3D-Figur werden. Die Probe `#/dev/wasm` zeigt im Vault: WebGL 2 mit echter Grafikkarte (Apple GPU), 62 Bilder pro Sekunde beim Löschen, 7 von 7 gleichzeitigen Kontexten. **Decision**: Echtzeit-3D mit **three.js** (MIT-Lizenz, offline im Bundle, kein Konto); der Nutzer hat die neue Abhängigkeit freigegeben. Die Figur entsteht **prozedural** aus weichen Grundformen (Kugeln, Kapseln, Kegel) mit Toon-Schattierung und Umriss und wird von derselben `Pose` (Gelenke in cm) getrieben wie die flache Figur, sodass Ball und Hand in den Szenen deckungsgleich bleiben. Ein einziger gemeinsamer Zeichner (ein WebGL-Kontext, Ergebnis per `drawImage` in die Leinwand jeder Figur) hält die Zahl der Kontexte klein. Die flache `MerlinPuppet` bleibt als Rückfall (kein WebGL) und für die Szenen, bis die 3D-Figur dort geprüft ist. **Alternativen**: vorgerenderte Blender-Bilder (läuft überall, aber starr und nur feste Posen); 2.5D in SVG (kein WebGL nötig, wirkt aber flach). Ein Blender-Modell (glTF) kann die Grundformen später ersetzen, ohne die Posen zu ändern. Stilanregung ist die Art freundlicher Lernfiguren; keine Figur wird nachgebildet.

## R7: Laufzeit im Vault

**Decision**: Nuxt 4, `ssr: false`, statisches Preset, wie `haexmas`. Vor jedem Modul läuft das Skript `memoryStorage` aus `haexmas`, weil der Frame im Vault `localStorage` nicht lesen darf. Berechtigungen im Manifest: keine (`database`, `filesystem`, `shell`, `http` leer), damit Merlin nichts außer seiner eigenen Datenbank berührt (FR-020).

**Annahme**: Die Erweiterung läuft nur im Vault (wie `haexmas`: „zeigt ohne ihn nichts“). Die Oberfläche wird deshalb im Vault geprüft; Tests der Logik laufen ohne Vault.

**Erledigt**: Das Schlüsselpaar ist erzeugt (`haextension/public.key` im Repository, `haextension/private.key` lokal und über `.gitignore` ausgeschlossen). Der öffentliche Schlüssel bestimmt die Tabellennamen (`getTableName(publicKey, name, tabelle)`) und lässt sich später nicht ändern, ohne Daten umzuziehen. Der private Schlüssel gehört in den Passwortmanager des Vaults, nie ins Repository. Die Identität ist `space.haex.merlin` (Nutzer, in `.spaex/manifest.json`).

## R8: Tests und Prüfungen

**Decision**: `vitest` für Logik (Prüfer, Inhalte, Lernstand, Sternregeln, Zeitplan), mit Tests in eigenen Dateien neben dem Code. `pnpm check` = Lint, `nuxt typecheck`, `check:design`, Tests, wie in `haexmas`. Vue-Bausteine prüfen die Szenarien aus `quickstart.md` im Vault.

Zusätzliche mechanische Regeln:
- ein Test für „keine Wartezeit auf Zufall“: Zeit und Zufall kommen über Parameter herein (`now`, `seed`), nie aus `Date.now()` oder `Math.random()` in der Logik;
- ein Test, der die Quelltexte durchsucht, meldet `animate-*`, `transition-*` und `@keyframes` außerhalb der erlaubten Bausteine und außerhalb von `motion.css` (DESIGN.md §9; läuft in `pnpm check`, `ast-grep` bleibt optionale Hilfe, weil es nicht überall installiert ist);
- ein Test für „Sterne nie entzogen“ und „Sterne nur durch Verstehen“ (SC-014).

**Lücke, die ich nicht verschweige**: Es gibt keine automatisierten Tests der Oberfläche im Browser (das Atom `nix-playwright` ist nicht übernommen, und die Oberfläche läuft nur im Vault). SC-001, SC-009, SC-015 und SC-016 werden von Hand mit dem Schüler und im Vault geprüft.

## R9: Zeit und Wiederholung (FR-015, SC-008)

**Decision**: „Nach mindestens einem Tag“ heißt: ein anderes Kalenderdatum in der Ortszeit des Geräts, nicht 24 Stunden. Der Zeitplan ist eine reine Funktion `(Versuche, heute) → fällige Aufgabentypen`. Startabstände (Folgetag, 3 bis 4 Tage, 1 bis 2 Wochen, etwa 4 Wochen) stehen als Parameter in einer Datei, nicht im Code der Logik. Fehler führen zur kürzesten Stufe, sichere Lösungen zur nächsten.

**Rationale**: Mit dem Kalenderdatum ist „am nächsten Tag“ für ein Kind verständlich und im Test mit einer festen Uhr prüfbar.

## R10: Sprache und Texte

**Decision**: Texte der Oberfläche in `app/i18n/locales/` (Deutsch, Englisch wie bei `haexmas`; ein Test prüft gleiche Schlüssel und fest eingebaute Texte). **Inhalte** (Aufgaben, Erklärungen) sind zunächst nur Deutsch, weil Thema, Lehrplan und Notation deutsch sind (FR-006, FR-022 lässt weitere Fächer und Länder zu).

## Offene Punkte aus der Recherche

| Punkt | Wer entscheidet | Wann |
| ----- | --------------- | ---- |
| Identität der Erweiterung (Schlüsselpaar ist erzeugt) | Nutzer | vor der ersten Veröffentlichung |
| Stil, Format und Rechte der Merlin-Figur | Nutzer | an der Platzhalterfigur, vor Freigabe |
| Geräteverhalten des Abgleichs (R2) | Test im Vault | sobald ein Vault mit zwei Geräten verfügbar ist |
| Gemeinsames Paket für Formeldarstellung und -eingabe | Nutzer (entschieden), Umsetzung im Repository `haextension` | vor dem Merlin-Code, der sie nutzt |
