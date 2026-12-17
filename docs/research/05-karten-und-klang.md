# Teil E: Karten, Musik und Figuren für Geographie und Geschichte

Stand: 17.12.2026

Siehe auch: [Zusammenfassung](00-zusammenfassung.md), [Lernapps-Analyse](01-lernapps-analyse.md), [Lernwissenschaft](02-lernwissenschaft.md) und [Visualisierung](03-visualisierung.md). Diese Datei baut auf Abschnitt 5 (Karten), 7 (Quellen freier Illustrationen), 8 (Symbol-Manifest), 11 (Szenenvertrag) und 12 (offene Lizenzfragen) aus Teil C auf und auf den Abschnitten zu Kohärenz und dekorativen Details (Seductive Details) in Teil B.

## Zusammenfassung

1. **Sofort ohne Rechtsunsicherheit (Gegenwartskarten):** Natural Earth (gemeinfrei), BKG und GeoSN (Datenlizenz Deutschland, Namensnennung 2.0, mit Quellenvermerk und Änderungsvermerk), Höhen aus ETOPO 2022 (CC0), GMTED2010 (gemeinfrei) oder SRTM (laut USGS ohne Einschränkung) beziehungsweise Höhenlinien und Gewässer aus dem BKG-Modell DLM250. Gemessen: Länder Deutschlands 4 kB, Europa 22 kB, Landkreise Sachsens 3 kB, Höhenlinien für ein Gradfeld im Erzgebirge 46 kB (jeweils gzip). Reines SVG, kein WebGL. OpenStreetMap besser meiden (ODbL, Abschnitt 1.3).
2. **Historische Karten brauchen Aufwand und eine Rechtsklärung:** Kein frei nutzbarer Datensatz trägt den Schulstoff. `historical-basemaps` (GPL-3.0) hat Weltmaßstab und unklare Herkunft, CShapes ist NC-SA, DARE ist BY-SA, AWMC ist ODbL. Realistisch sind eigene Polygone nach gemeinfreien Atlanten (Droysen 1886 u. a.) mit Quellenangabe je Zustand und fachlicher Prüfung. Grobe Schätzung: 15 bis 25 Kartenzustände für Klasse 5 bis 10, 60 bis 200 Stunden plus Prüfung (Einschätzung, ohne Messung).
3. **Musik ist kein Selbstläufer:** Die Forschung sieht Hintergrundmusik beim Lesen als leicht schädlich (Metaanalyse, g = -0,19), Mayers Kohärenzprinzip als klar negativ, eine neuere Metaanalyse als leicht positiv. Das Bild ist uneinheitlich.
4. **Empfehlung zur Rolle der Musik:** Standardmäßig aus, nur auf Wunsch, nur im Epochen-Einstieg, nie beim Lesen oder Rechnen; besser Musik als **Quelle** (hören, benennen, einordnen) als als Tapete. Einstellung wie bei Animationen (FR-036), nie automatisch startend.
5. **Musikrechte:** Werk gemeinfrei ist nicht Aufnahme frei. Geprüft frei sind CC0-Aufnahmen (Musopen-Kickstarter, Open Goldberg und Well-Tempered Clavier) und wenige Commons-Dateien; sie decken Barock bis Romantik. Mittelalter und Renaissance gehen nur mit wenigen Aufnahmen oder eigener Wiedergabe (FluidSynth, LGPL, mit FluidR3-Klangbank, MIT; Pipeline getestet, Klang nicht beurteilt).
6. **Figuren in Epochenkleidung:** KI-Bilder sind laut Benchmark systematisch anachronistisch. Gemeinfreie Kostümtafeln (Racinet 1888, CC0-Scans der Smithsonian) sind selbst Rekonstruktionen des 19. Jahrhunderts. Nötig: Quellenstufe je Figur, Prüfung durch eine Fachperson, Felder im Symbol-Manifest (Abschnitt 8.3).
7. **Ein Mensch muss klären:** GPL und Herkunft von `historical-basemaps`; ODbL-Reichweite; Quellenvermerke für BKG, GeoSN, Copernicus; ob Nachzeichnen nach Atlanten rechtlich trägt; Musik: Rechtekette je Aufnahme; Prüfperson für Karten und Kostüme (Abschnitt 10).

## Methodik und Grenzen

- **Vorgehen:** Lizenzen und Bedingungen von den Seiten der Anbieter, aus Lizenzdateien, aus den Metadaten der Archive (Internet Archive, Wikimedia-Commons-Schnittstelle, GitHub-Schnittstelle, npm-Registry) und aus Gesetzestexten. Messungen außerhalb des Projekts in einem Wegwerfverzeichnis: Natural Earth 5.1.1 (10 m), GeoSN-Verwaltungsgrenzen (Stand 01.01.2025), ein Copernicus-DEM-Gradfeld, `mapshaper` 0.8.23, `d3-geo` 3.1.2, `d3-contour` 4.0.3, FluidSynth 2.6.3, `ffmpeg`. Nichts im Projekt installiert, keine Daten eingecheckt. Die sächsischen Lehrpläne habe ich als PDF vom Schulportal geladen und als Text durchsucht.
- **Nicht getan:** Keine Hörprobe (ich kann Klang nicht beurteilen, nur Größen und Lizenzen messen). Nichts in der echten Vault-Frame, in WebKitGTK, WKWebView oder WebView2 ausprobiert. Keine Rechtsberatung. Kein Gespräch mit Fachlehrern oder Historikern.
- **Lesehilfe wie in Teil B und C:** **Beleg** = Aussage mit Quelle. **(S)** = nur aus Sekundärquelle (Suchauszug, Blog, Forum), vor Verwendung am Original prüfen. **Einschätzung** = meine Ableitung. **Veraltungsrisiko** = ändert sich schnell. **Gemessen** = eigene Messung vom 17.12.2026.
- **Größen** sind gzip, wenn nicht anders angegeben; Rohgrößen stehen dabei.

## 1. Gegenwartskarten

### 1.1 Quellen und Lizenzen (Prüfpunkt 1)

| Quelle | Lizenz (Beleg) | Pflichten | Brauchbar für | Hinweis |
|---|---|---|---|---|
| **Natural Earth** 5.1.1 | gemeinfrei: "All versions of Natural Earth raster + vector map data ... are in the public domain"; "Crediting the authors is unnecessary" | keine; Vorschlag "Made with Natural Earth" | Staaten, Bundesländer (Admin 1), Städte, große Flüsse und Seen, Küsten; Maßstäbe 1:10, 1:50, 1:110 Mio. | Die Nutzungsseite nennt Drittdatensätze mit engeren Rechten: beim Einlesen jedes Datensatzes die Lizenz prüfen. Flüsse sehr grob (siehe 1.4). |
| **BKG** Verwaltungsgebiete VG250 | Datenlizenz Deutschland, Namensnennung 2.0 (dl-de/by-2-0), kostenfrei; Lizenzverweis im PDF der Nutzungsbedingungen (Stand 19.08.2025) | Quellenvermerk; Wortlaut laut Metadaten "© BKG (Jahr) dl-de/by-2-0, Datenquellen: ..." (S, Suchauszug der Metadaten) | Grenzen der Länder, Kreise, Gemeinden, ganz Deutschland | Das PDF der Nutzungsbedingungen war nicht lesbar (komprimiert), Wortlaut am Original prüfen. |
| **BKG** DLM250 (Landschaftsmodell 1:250 000) | dl-de/by-2-0, "geldleistungsfrei"; Quellenvermerk "© GeoBasis-DE / BKG (Jahr des letzten Datenbezugs) dl-de/by-2-0" (Metadatensatz, 17.12.2026 gelesen) | Quellenvermerk | Gewässer, Siedlungen, Verkehr und **Höhenlinien** ("in Form von Höhenlinien und weiteren Oberflächenformen"); Lagegenauigkeit 100 m; Stand 31.12.2025, jährlich | Shape-Download. Bester Kandidat für Flüsse Sachsens und Deutschlands. |
| **GeoSN** (Landesamt für Geobasisinformation Sachsen) Verwaltungsgrenzen | Nutzungserlaubnis entspricht dl-de/by-2-0 (Sächsische Geodatennutzungsverordnung § 1 Nr. 3), Download kostenfrei | Quellenvermerk mit Nennung "GeoSN" und Lizenz; URI optional | 13 Kreise, 418 Gemeinden, Ortslagen als Punkte | Die Download-Seite selbst nennt keine Lizenz, nur die allgemeine Seite "Rechtsgrundlagen und Nutzungsbedingungen" (dort gelesen). Die Seite äußert sich nicht zur kommerziellen Nutzung; dl-de/by-2-0 erlaubt sie laut Lizenztext. |
| **GeoSN** Digitales Geländemodell (DGM1, DGM2, DGM25) | dl-de/by-2-0 laut Suchauszug (S) | wie oben | hochaufgelöstes Relief Sachsens | Am Datensatz nicht geprüft; für Schulkarten reicht 1:250 000. |
| **dl-de/by-2-0** (Lizenztext) | Nutzung "for commercial and non-commercial use", Vervielfältigen, Verändern, Weitergeben, Einbinden in "products and applications" erlaubt | Quellenvermerk mit Anbieter, Lizenzhinweis `dl-de/by-2-0` und Link zum Lizenztext; **Änderungen müssen im Quellenvermerk gekennzeichnet werden** | | Der Änderungsvermerk (vereinfacht, projiziert, ausgewählt) gehört in die Quellenübersicht der App. |
| **OpenStreetMap** | ODbL | Nennung; Weitergabe abgeleiteter Datenbanken unter ODbL | | Abschnitt 1.3 |

### 1.2 Höhendaten und Relief

| Datensatz | Lizenz (Beleg) | Auflösung | Bemerkung |
|---|---|---|---|
| **ETOPO 2022** (NOAA) | Metadaten (data.noaa.gov): SPDX **CC0-1.0**; DOI 10.25921/fd45-gt74 | 15, 30, 60 Bogensekunden (rund 450, 900, 1800 m) | Land und Meeresboden; für Weltkarten und das Weltmeer (Klasse 10, Lernbereich 1) geeignet. Das Download-Portal antwortete bei meinen Versuchen mit 503, Grid-Extract nicht geprüft. |
| **GMTED2010** (USGS) | Seite: "Public Domain" | 30, 15, 7,5 Bogensekunden; senkrechte Genauigkeit (RMSE) bei 30": 25 bis 42 m | Abdeckung 84° N bis 56° S. |
| **SRTM** (NASA, LP DAAC) | USGS EROS: "no restrictions on the use of data received from ... EROS" "unless expressly identified prior to or at the time of receipt"; Danksagung erbeten ("These data are distributed by the Land Processes Distributed Active Archive Center"). Die Aussage von LP-DAAC-Mitarbeitern im Forum, es sei CC0 (S), betraf NASADEM. | u. a. 1 Bogensekunde (Produkt SRTMGL1) | Keine Rechtsunsicherheit, aber keine förmliche Lizenz, sondern "keine Einschränkung"; vor Aufnahme im Manifest als Bedingung festhalten. |
| **Copernicus DEM GLO-30** | eigene Lizenz "Copernicus WorldDEM-30" (PDF gelesen): kostenfrei, Vervielfältigen, Weitergeben, Bearbeiten erlaubt | Pflicht: Vermerk "© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved" (bei Bearbeitung mit Vorsatz "produced using Copernicus WorldDEM-30"), Haftungssatz, kein Eindruck der Billigung, **Nachnutzer müssen an dieselben Pflichten gebunden werden** (Art. 6 e), Widerruf bei Verstoß (Art. 9) | Es ist ein Oberflächenmodell (Digital Surface Model, mit Bebauung und Bewuchs), 30 m. Keine OSI- oder CC-Lizenz: für ein weitergegebenes Paket aufwendiger als CC0 oder gemeinfrei. Von mir nur zum Messen benutzt (nicht im Projekt). |

**Einschätzung:** Für Weltkarten ETOPO 2022 (CC0) oder GMTED2010; für Deutschland und Sachsen die Höhenlinien des BKG-DLM250 (kein eigenes Rastern nötig) oder SRTM/GMTED2010 für eigene Höhenstufen; Copernicus nur, wenn die Auflösung wirklich gebraucht wird.

### 1.3 OpenStreetMap und die ODbL (Prüfpunkt 1)

- **Beleg (ODbL 1.0, Text):** Wer ein *Produced Work* (Bild, Text, Ton, das aus den Inhalten entsteht) öffentlich nutzt, muss einen Hinweis anbringen, dass die Inhalte aus der Datenbank stammen und unter der ODbL stehen (4.3). Ein *Derivative Database* muss öffentlich nur unter der ODbL oder einer kompatiblen Lizenz genutzt werden (4.4). Ein Produced Work **erzeugt keine** Derivative Database (4.5). Wer einen wesentlichen Teil der Inhalte in eine neue Datenbank übernimmt, erzeugt eine Derivative Database.
- **Beleg (OSMF-Leitlinie zu Produced Works):** PNG, JPG, PDF, SVG gelten meist als Produced Work; "If the published result of your project is intended for the extraction of the original data", ist es eine Datenbank. Die Seite sagt nichts über Apps.
- **Folge für Merlin (Einschätzung, Rechtsfrage):** Ein aus OSM herausgezogenes GeoJSON oder TopoJSON im Repository ist eher eine Derivative Database und müsste unter der ODbL stehen; ein SVG mit gezeichneten Pfaden ist eher ein Produced Work, aber das SVG ist maschinenlesbar und lässt sich als "zur Entnahme geeignet" auslegen. Das ist lösbar, verlangt aber einen getrennten, als ODbL gekennzeichneten Datenordner und eine Meinung eines Juristen. **Empfehlung:** OSM nicht verwenden; Natural Earth, BKG und GeoSN reichen für alle Karten des Lehrplans (Abschnitt 4).
- Die ODbL-Pflicht trifft auch Zwischenprodukte: Die AWMC-Daten (Abschnitt 2) stützen sich auf OSM-Änderungen und stehen deshalb unter ODbL.

### 1.4 Größen nach Vereinfachung (Gemessen)

Werkzeug: `mapshaper` 0.8.23 (Lizenz MPL-2.0 laut npm; es ist ein Bauwerkzeug, das nicht ausgeliefert wird. **Einschätzung:** Die dateiweise wirkende MPL-2.0 erfasst die erzeugten Daten nicht), `-simplify N% keep-shapes`, Ausgabe TopoJSON, Koordinaten auf 4 bis 5 Dezimalstellen.

| Karte | Daten | Rohgröße | gzip |
|---|---|---|---|
| Bundesländer Deutschlands (16) | Natural Earth 10 m, ungekürzt | 84 kB | 29,5 kB |
| dto., 20 % / 10 % / 5 % der Punkte | | 15 / 9,6 / 6,9 kB | 6,3 / 4,0 / 2,8 kB |
| Europa (51 Staaten, Ausschnitt) | NE 10 m, 20 % / 5 % / 2 % | 174 / 56 / 29 kB | 67 / 22 / 12 kB |
| Welt, alle Staaten | NE 10 m, 5 % | 310 kB | 108 kB |
| Flüsse Deutschland | NE 10 m, 20 % | 10 kB | 4,2 kB |
| Orte Deutschland (58) | NE Populated Places (simple) | 9 kB | 1,3 kB |
| 13 Landkreise Sachsens | GeoSN Stand 2025, ungekürzt / 10 % / 3 % | 46 / 7,7 / 4,2 kB | 18 / 3,3 / 1,8 kB |
| 418 Gemeinden Sachsens | GeoSN, ungekürzt / 10 % | 269 / 137 kB | 84 / 34 kB |
| Höhenlinien, ein Gradfeld (rund 70 × 110 km, N50 E013: Erzgebirge, Elbsandsteingebirge), Rasterzellen rund 480 m, alle 100 m | Copernicus-GLO-30-Kachel (29 MB), `d3-contour`, Pfade auf eine Dezimale | 159 kB | 46 kB (Brotli 31 kB) |
| dto., Zellen rund 240 m, alle 100 m | | 422 kB | 129 kB |
| dto., Zellen rund 240 m, alle 50 m | | 849 kB | 254 kB |
| dto., Zellen rund 720 m, alle 100 m | | 86 kB | 25 kB |

- **Einschätzung zu den Höhenlinien:** Sachsen berührt bis zu acht Gradfelder (viele nur zum Teil); bei 480 m Zellen und 100 m Abstand also höchstens rund 0,4 MB gzip, bei flachen Feldern deutlich weniger. Das genügt für "Höhenschichtkarte" und Profil (Lehrplan Klasse 7). Die Mittelung glättet Gipfel (im Gradfeld ergibt sich ein Höchstwert von 1078 m); für Karten mit Gipfelhöhen sind Höhenpunkte aus dem Modell DLM250 besser.
- **Rechenzeit** `d3-contour` je Gradfeld: 27 bis 250 ms in Node; ein Bauschritt, kein Laufzeitproblem.
- **Mängel der Natural-Earth-Daten (aus meiner Darstellung, gesehen):** Im Ausschnitt um Sachsen liefert die 10-m-Flussschicht nur Elbe, Main und Vltava (keine Mulde, Neiße, Spree); die Küstenlinie ist grob; Ortsnamen in der Datei `populated_places_simple` sind englisch ("Cologne", "Munich"). Die vollständige Datei `populated_places` hat ein Feld `NAME_DE` (Feldliste geprüft), `admin_1` hat `name_de`. Beschriftungen kollidieren (Wiesbaden und Frankfurt, Duisburg und Essen), also gehören Beschriftungsposition und Priorität ins Manifest (Abschnitt 3).
- **Sichtprüfung:** Ich habe Deutschland (mit Sachsen hervorgehoben, Flüssen, Städten) zu SVG gerendert und angesehen: lesbar, 8,5 kB gzip als fertiges SVG mit Beschriftung. Das ist ein Wegwerf-Test, kein Entwurf.

## 2. Historische Karten (Prüfpunkt 2)

### 2.1 Quellen und Lizenzen

| Quelle | Lizenz (Beleg) | Brauchbar? | Begründung |
|---|---|---|---|
| **historical-basemaps** (aourednik) | GPL-3.0 (GitHub-Lizenzdatei); 61 GeoJSON-Dateien, Weltmaßstab (Jahre: 100, 1000, 1100, 1200, 1279, 1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1871 bis 1873, 1878 bis 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000 bis 2012 und 18 Dateien vor Christus) | **nein** als Datenquelle, ja als Orientierung | Siehe 2.2. |
| **CShapes 2.0** (ETH) | CC BY-NC-SA 4.0 (Seite der ETH); 1886 bis 2019, Europa ab 1816 | nein | NC und SA. Der Fachartikel schreibt "freely available for academic and other non-commercial purposes" und nennt kommerzielle Atlanten als kaufpflichtig (S, Suchauszug). |
| **OpenHistoricalMap** | "Most OHM data is dedicated to the public domain under CC0"; einzelne Objekte CC BY oder CC BY-SA, im Tag `license=*`; "Contributors must never add data from copyrighted sources" | **prüfbar** | Je Objekt Lizenz-Tag lesen; Abdeckung für Sachsen und Epochen des Lehrplans **nicht geprüft**. Ein Weg für spätere Mitarbeit, kein Lieferant. |
| **AWMC** (Ancient World Mapping Center) GeoJSON | ODbL (README), "derived from the Barrington Atlas", nutzt "AWMC modifications to OpenStreetMap" | nein (Abschnitt 1.3) | ODbL mit OSM-Anteil; Grenzen und Straßen der Antike. |
| **Pleiades** (Ortsverzeichnis der Antike) | CC BY 3.0 (Suchauszug der Seite, Zenodo-Eintrag nennt cc-by-3.0) (S) | ja, **Namen und Orte**, keine Grenzen | Nennung der Beiträger nötig. |
| **DARE** (Digital Atlas of the Roman Empire) | CC BY-SA 3.0 ("All content ... is published under ... CC BY-SA 3.0", Seite gelesen); ein Sekundärartikel nennt CC BY 4.0, widerspricht dem Original | nein | Share-Alike. |
| **Wikimedia Commons** | je Datei; nur freie Lizenzen (NC, ND nicht zugelassen), viele historische Karten CC BY-SA | je Datei | Commons hat Kategorien mit Atlanten: Putzgers Schul-Atlas (80 Dateien), Spruners Atlas (66), Shepherd (211), Droysen 1886 (44 große Scans). Jede Datei einzeln prüfen. |
| **Digitale Sammlungen SLUB / Deutsche Fotothek** | Standard "Public Domain Mark 1.0", auch kommerziell; Ausnahmen je Objekt ("Free Access - Reserved Rights": nicht ändern, kommerziell nur mit Genehmigung); Quelle "SLUB Dresden" oder "SLUB/Deutsche Fotothek" nennen | **Vorlagen für Sachsen** | Im Katalog zu "Sachsen" und "Historische Karte" nach Suchauszug 48 Treffer mit Public Domain Mark, 8 mit CC BY-SA, 4 "In Copyright" (S): je Karte prüfen. Rechtehinweis der Meilenblätter nicht gesehen. |
| **Droysen, Allgemeiner historischer Handatlas** (1886) | Public Domain Mark in der Digitalen Bibliothek MV (S, Suchauszug); die Commons-Vorlage nennt als Todesjahr des Urhebers 1908 und "public domain where the term is life plus 100 years or fewer" (Commons verlangt zusätzlich eine Begründung für die USA) (S) | **Vorlage zum Nachzeichnen** | Siehe 2.3. |
| **MPIDR Population History GIS** (Gebietsstände Deutschland 1815 bis 1945) | nur nicht kommerziell, Anmeldung (S, Suchauszug; die Seite selbst war nicht abrufbar, 403) | nein | |
| **HGIS Germany** (1820 bis 1914) | nicht ermittelt | offen | Lizenz am Original klären. |
| **Euratlas, Centennia** | kostenpflichtig (laut CShapes-Artikel) | nein | |

### 2.2 `historical-basemaps`: Wirkung der GPL und Herkunft

- **Beleg:** Das README sagt, das Projekt sei "a collection of basemaps collected, adapted and converted from diverse sources", teils nur noch über das Internet Archive auffindbar, frühe Quellen darunter anonyme Schüler ("ThinkQuest Team C006628"). Es warnt, die Daten seien in Arbeit und vor wissenschaftlicher Nutzung gegenzuprüfen; Feld `BORDERPRECISION` 1 (ungefähr) bis 3 (völkerrechtlich bestimmt); die Genauigkeit sei auf Welt- und Kontinentmaßstab ausgelegt.
- **Gemessen (Stichprobe in Deutschland, Namen englisch):** 1000: 7 Objekte, darunter "Holy Roman Empire", "Duchy of Swabia", "Pomerania", alle Genauigkeit 1. 1815: 437 Objekte, in Deutschland u. a. "Saxony", "Prussia", "Hanover", "Baden", Genauigkeit 3. 1914: 178 Objekte, in Deutschland nur "German Empire". Für den Sachsen-Stoff (Wettiner, Kurfürstentum, SBZ) liefert das Projekt **keine** brauchbaren Zustände; das Raster der Zustände ist grob und ungleich.
- **Wirkung der GPL (Einschätzung, Rechtsfrage):** Die GPL ist für Programme geschrieben; ob sie auf eine Datensammlung wirkt, die in einer App mitgeliefert wird, und ob die ganze App dann unter GPL stünde, ist nicht eindeutig. Das Problem davor ist die **Herkunft**: Der Lizenzgeber gibt an, aus diversen, teils nicht mehr belegbaren Quellen zu schöpfen; dann kann er für diese Teile möglicherweise gar nicht unter GPL lizenzieren. Beides zusammen (GPL-Wirkung unklar, Rechtekette unklar) schließt die Übernahme aus, bis ein Mensch es klärt. Als Vergleichs- und Orientierungsquelle (Welche Zustände gibt es? Wie sähe ein Umriss aus?) ist sie unproblematisch, solange nichts übernommen wird.

### 2.3 Eigene Polygone nach dokumentierten Quellen: was trägt?

- **Beleg (Rechtstext):** § 2 Abs. 1 Nr. 7 UrhG nennt "Darstellungen wissenschaftlicher oder technischer Art" als Werke, dazu zählen Karten; § 2 Abs. 2: nur "persönliche geistige Schöpfungen"; § 64: Schutz endet 70 Jahre nach dem Tod des Urhebers.
- **Einschätzung (keine Rechtsberatung):** Eine Karte als Ausdruck ist geschützt, die zugrunde liegende Tatsache (Grenzverlauf) nicht. Nachzeichnen nach einer **gemeinfreien** Karte (Urheber vor mehr als 70 Jahren gestorben, in Deutschland und in den USA) ist unbedenklich; nach einer **modernen** Karte (Schulatlas, Westermann, Diercke u. ä.) nicht. Gemeinsame Vorlagen mehrerer Quellen verwenden und den Verlauf selbst vereinfachen. Für jede Karte im Manifest: Quellen mit Urheber und Sterbejahr, Abrufdatum, wie der Verlauf entstand, wer geprüft hat.
- **Zustand statt Jahr:** Historische Grenzen sind je Zustand **dokumentiert** (Wiener Kongress 1815, Reichsgründung 1871 ...), nicht je Jahr. Ein Zeitregler mit stufenlosem Jahr täuscht Genauigkeit vor; die Zustände der Datenbasis (`historical-basemaps` hat 61) sind selbst nicht gleichmäßig. **Vorschlag:** Der Regler springt zwischen **benannten Ständen** (Anzeige "Stand 1815, Wiener Kongress") und blendet bei Jahren dazwischen den Stand davor ein mit Hinweis "gültig seit". Das entspricht `time.states` im Szenenvertrag (Abschnitt 3.5).
- **Lücken (Einschätzung aus den Prüfungen oben):** Antike Reiche und Küsten (Pleiades-Orte ja, Grenzen nur ODbL/BY-SA); Mittelalter in Sachsen (Markgrafschaft, Wettiner); Ostkolonisation; Besatzungszonen und Sachsen in der SBZ; Weltkriegsverläufe. Gemeinfreie **Vorlagen** gibt es nur bis zum Erscheinungsjahr des jeweiligen Atlas (Droysen 1886; bei Putzger, Spruner, Shepherd habe ich Erscheinungsjahr und Rechtsstand der einzelnen Ausgaben nicht geprüft; SLUB-Karten je Karte). **Größte Lücke (Einschätzung): die Stoffe der Klassen 8 bis 10 ab 1914**, also Weltkriegsverläufe, Pariser Vorortverträge, Zweiter Weltkrieg, Besatzungszonen, Teilung. Atlanten dieser Zeit sind meist noch geschützt, solange der Urheber weniger als 70 Jahre tot ist. Ein Hinweis (S, Suchauszug, nicht an der Quelle geprüft): Die Karten des Department of History der US-Militärakademie sind als Werke der US-Bundesregierung in den USA gemeinfrei (17 U.S.C. § 105); ob und wie das für Deutschland und einen Verkauf in andere Länder trägt, muss ein Mensch klären. Sonst bleiben amtliche Quellen (Vertragskarten) und eigene Zeichnung nach Textbeschreibung (Verträge, Zonenaufteilung) mit Prüfung.
- **Aufwand (Einschätzung, nicht gemessen):** Lehrplan Geschichte Klasse 5 bis 10 nennt Karten- und Atlasarbeit an etwa 15 bis 25 Stellen (Abschnitt 4: Ägypten, Griechenland, römisches Reich und Limes, Frankenreich und Reichsteilung, Ostkolonisation, Wettiner, Entdeckungsfahrten, Wiener Kongress, Reichsgründung, Erster Weltkrieg, Pariser Vorortverträge, Zweiter Weltkrieg, Besatzungszonen, Teilung). Je Zustand grob 3 bis 8 Stunden (Vorlage georeferenzieren oder abmessen, Polygone zeichnen, vereinfachen, beschriften, Textalternative schreiben) und 0,5 bis 1 Stunde Fachprüfung. Ergibt 60 bis 200 Stunden; die Spanne ist breit, weil niemand das in diesem Projekt gemessen hat. **Vorschlag:** Pilot mit zwei Karten (römisches Reich um 117, Sachsen 1815), Zeit messen, dann hochrechnen.
- **Werkzeuge zum Nachzeichnen:** Inkscape (GPL, Teil C) für einfache Umrisse; für Georeferenzierung eines Scans ein GIS-Programm (zum Beispiel QGIS; Lizenz nicht geprüft). Ausgabe der Werkzeuge ist nicht lizenzbehaftet (Einschätzung, übliche Lesart der GPL).

## 3. Technik der Karten (Prüfpunkt 3)

### 3.1 Von der Quelle zum SVG

1. **Bauschritt (nur Entwicklung):** Shape oder GeoJSON → `mapshaper` (`-proj`, `-filter`, `-simplify keep-shapes`, `-clip`) → TopoJSON im Repository (mit Manifest: Quelle, Lizenz, Vermerk, Änderungsvermerk). Höhenlinien: Raster → `d3-contour` → vereinfachtes TopoJSON. Das Verfahren habe ich mit den Daten oben durchgespielt.
2. **Laufzeit:** `topojson-client` (ISC, 3.1.0, 2019) und `d3-geo` (ISC, 3.1.2, 2026-11) in Vue; die Projektion ist eine reine Funktion, Pfade werden als Inline-SVG gerendert. `d3-geo` 13 kB gzip (aus Teil C). Alternative: Beim Bauen mit `geoproject` (aus `d3-geo-projection`, ISC, 4.0.1) vorab projizieren; dann braucht die Laufzeit nur `geoPath()` ohne Projektion, was Code und Fehlerquellen spart. **Einschätzung:** Für feste Ausschnitte (Deutschland, Sachsen, Europa) ist Vorprojizieren einfacher; für eine Welt, die der Schüler schwenken soll, bleibt die Laufzeitprojektion.
3. **Lizenzen der Werkzeuge:** `d3-geo`, `d3-contour`, `d3-geo-projection`, `topojson-*` ISC; `geotiff` 3.0.5 MIT (nur für meinen Test); `mapshaper` MPL-2.0 (Bauwerkzeug).
4. **Kein WebGL, kein WASM, kein Worker**: nur SVG und JavaScript; läuft deshalb dort, wo auch die anderen Szenen laufen (Teil C, Abschnitt 2). MapLibre ist nicht nötig (Teil C, Abschnitt 5).

### 3.2 Projektionen (Einschätzung, Ergebnis eines Tests)

| Ausschnitt | Vorschlag | Beleg |
|---|---|---|
| Deutschland, Sachsen | `geoConicConformal` mit Parallelen 48,7 und 53,5, Drehung -10,5 (flächentreu nicht nötig, formtreu für Lagebeziehungen) | im Test gerendert, Form wie im Atlas |
| Europa | `geoAzimuthalEqualArea` mit Drehung (-10, -52), das ist die flächentreue Lambert-Projektion mit Mitte 52° N, 10° O (die europäische Norm ETRS89-LAEA) | im Test gerendert |
| Welt | `geoNaturalEarth1` (in `d3-geo` enthalten) oder `geoWinkel3` (`d3-geo-projection`) | nicht gerendert |
| Historische Karten | Projektion des Atlas, nach dem gezeichnet wird, nicht neu erfinden; Karten für Mittelalter in Europa mit der Europa-Projektion | |

### 3.3 Beschriftung, Themefähigkeit, Farbe

- **Beschriftung:** Namen aus dem Manifest per Schlüssel (de/en), Position und Priorität **von Hand** je Ausschnitt (Kollisionen im Test, siehe 1.4); SVG-`text` ist überall unterstützt (MDN: Safari 3), `paint-order` für einen Halo-Rand ab Safari 11, `vector-effect` (gleichbleibende Strichstärke beim Zoomen) ab Safari 5.1 (MDN-Kompatibilitätsdaten 8.1.13, 17.12.2026).
- **Theme:** Flächen und Linien über Klassen mit Tailwind-Rollen (`fill-chart-1` ... , `stroke-border`), keine Farbliterale (FR-040, Teil C Abschnitt 8). Reichs- und Länderflächen brauchen mehr unterscheidbare Rollen als bisher vorhanden: Muster (Schraffur) oder Beschriftung zusätzlich zur Farbe, weil WCAG 1.4.1 (Stufe A) verlangt, dass Farbe "not used as the only visual means of conveying information".
- **Hervorhebung:** Eine Fläche (zum Beispiel Sachsen) bekommt eine eigene Rolle, die in beiden Themes genug Kontrast zur Nachbarfläche hat (Kontrast prüfen wie bei den anderen Szenen).

### 3.4 WebKit und Frame

- Alles, was ich vorschlage, ist SVG, `d3-geo` und TopoJSON, ohne CSS-`d`-Morphing (in Safari nicht vorhanden, Teil C Abschnitt 2). Verhalten in WebKitGTK, WKWebView, WebView2 und der Vault-Frame **nicht geprüft**; die Karte ist kein Risiko wie WASM, sollte aber im selben Spike mitlaufen (Teil C, "Spikes").
- Größe (Einschätzung aus den Teilgrößen in 1.4): Eine Sachsen-Karte mit Kreisen, Flüssen und Orten bleibt unter 30 kB; eine Weltkarte mit Staaten 110 m: 38 kB (Teil C).

### 3.5 Karte als Szene im gemeinsamen Szenenvertrag (Vorschlag, Teil C Abschnitt 11)

`kind` bleibt `narrative` (Zeit = Stand) oder `illustration` (statisch); nur zwei Felder werden **fachlich** zugefügt, der Rest steht schon im Vertrag.

| Feld | Inhalt für eine Karte |
|---|---|
| `time` | Domäne "Stand": Liste `states[]` mit `id`, `label`, `validFrom`, `validTo`, `source`; kein Zwischenwert |
| `stage` | `projection` (Name und Parameter), `bounds`, `layers[]` |
| `layers[]` | je Ebene: `id`, `role` (Token-Rolle), Datenverweis `dataset` (Manifest), `validFrom/validTo`, `precision` (1 bis 3, wie bei `BORDERPRECISION`), `labelKey` |
| `actors` | Routen, Heere, Handelswege als Pfade mit Zeitbezug; Position aus dem Zustand |
| `annotations` | Beschriftung mit Weltkoordinaten, Priorität, Sichtbarkeit je Stand |
| `endState` | der Stand, der die Aussage trägt (zum Beispiel 1815), wenn Bewegung aus ist |
| `a11y` | Kurzbeschreibung; **Tabelle der Gebiete zum gewählten Stand** (Name, Zugehörigkeit, Lage) als Textäquivalent; Text je Stand |
| `provenance` | je Ebene: Quelle, Lizenz, Vermerk, Änderungsvermerk, Prüfer und Datum |
| `tests` | Stützpunkte: Stand, erwartete Zahl der Flächen, ein Punkt in einer Fläche (Projektion und Daten, ohne Browser testbar) |

- **Tastatur und Lesbarkeit:** Die Karte ist `role="img"` mit Titel und Beschreibung aus dem Manifest; **bedienbar** ist der Zeitregler (`<input type="range">`, nativ) und eine Liste der Gebiete (Auswahl hebt die Fläche hervor). Flächen im SVG selbst werden nicht einzeln fokussierbar gemacht (zu viele Tabstopps, bei 418 Gemeinden unbrauchbar).
- **Bewegung:** Ein Wechsel des Standes ist eine Einblendung (kurz, über Bewegungs-Tokens), bei abgeschalteter Bewegung ein Sprung (`motionAllowed`).

## 4. Lehrplanbezug (Prüfpunkt 4)

Quelle: Sächsische Lehrpläne Gymnasium **Geschichte** und **Geographie** (2004/2007/2009/2011/2019, in Kraft seit 01.08.2019), Schulportal Sachsen, am 17.12.2026 als PDF geladen und als Text durchsucht. **Veraltungsrisiko:** Sachsen überarbeitet nach einer Mitteilung des Medienservice "erstmals seit 2004 gleichzeitig alle 528 Lehrplandokumente aller Fächer und Schularten", Beginn im Schuljahr 2026/27, Abschluss bis 2030; die Reihenfolge nennt die Mitteilung nicht. Ob die hier gelesenen Fassungen noch gelten, ist nicht geprüft. Die Zuordnung unten ist ein Stand.

**Geographie (Gymnasium):**

- **Klasse 5:** Ziele: "thematische und physische Karten zu lesen und zu beschreiben", "Maßstabsleiste", "Profil als eine geographische Darstellungsform", "kartographische Skizzen und Profilskizzen"; "topographisches Grundwissen zu Deutschland"; Lernbereich 1 "Unsere Erde": Abbildungsarten (Globus, Weltkarte), Orientierung im Schulatlas; LB 2 "Orientierung in Deutschland": Bundesländer und Landeshauptstädte, "politisch-administrative Gliederung", Großlandschaften und Reliefformen, Karten und "digitale Karten großen Maßstabs"; LB 6 "Mittelgebirgsland": "topographische Karte", Kartierung, "kartographische Skizzen".
- **Klasse 6:** Europa im Überblick, Klima und Vegetation (Klimadiagramm), Staaten und Hauptstädte, Satellitenbilder, thematische Karten.
- **Klasse 7:** Lagebeschreibung mit Schulatlas und Gradnetz, Zeitzonen, "Profil mit Höhenschichtkarte" zeichnen (LB 1: "vereinfachtes Profil mit Höhenschichtkarte").
- **Klasse 8 bis 9:** Asien, Nordamerika, Lateinamerika (Lage, thematische Karten).
- **Klasse 10:** "Das Weltmeer und seine Nutzung", "Naturraum Sachsen" (10 Ustd.), "Wirtschaftsraum Sachsen" (20 Ustd.), "Europa im Wandel".
- **Folge:** Gebraucht werden politische, physische (Höhenschichten, Profil), thematische (Klima, Wirtschaft) und topographische Darstellungen; Fokus Deutschland und Sachsen, später Europa und Welt. Das deckt sich mit den Datenquellen aus Abschnitt 1.

**Geschichte (Gymnasium):**

- **Methode:** Klasse 5: "Informationen aus Geschichtskarten zu entnehmen"; Klasse 6: "Geschichtskarten selbstständig zu lesen und einfache historische Entwicklungen darzustellen"; Klasse 7: "historische Karten mit Geschichtskarten zu vergleichen", "mit dem Geschichtsatlas zu arbeiten"; Klasse 8: "mit dem Geschichtsatlas, insbesondere mit thematischen Karten, systematisch zu arbeiten".
- **Inhalte mit Kartenbezug (Textstellen):** Klasse 5 LB 2 "Methodenbewusstsein: Karten" (Rolle der Natur am Beispiel Ägyptens); Klasse 6 LB 1 Römische Zivilisation am Beispiel Germaniens ("Schlacht im Teutoburger Wald, Limes") mit "Anwenden der Kenntnisse über Geschichtskarten zur Rekonstruktion einfacher historischer Entwicklungen", LB 2 "Entstehung und Blüte des Frankenreichs: Völkerwanderung, Karl der Große", "Reichsteilung", "Ostkolonisation" ("Methodenbewusstsein: Karten"); Klasse 6, **Wahlbereiche** (nicht verpflichtend) "Regionalgeschichte – Besiedlung Sachsens" (Slawen, Mark Meißen, deutsche Ostsiedlung) und "Sachsens Weg zum Kurfürstentum" (Wettiner, Teilung, "Methodenbewusstsein: Karten"); Klasse 7 LB 1 "Entdeckungsfahrten und Eroberungen" ("1492 Entdeckung Amerikas", "Methodenbewusstsein: historische Karten"); Klasse 8 LB 1 "Umgestaltung Europas durch Napoleon und den Wiener Kongress" (Geschichtsatlas), Hochindustrialisierung (thematische Karten), Kolonialismus, "Kriegsverlauf 1914 bis 1918" (Geschichtsatlas); Klasse 9 "europäische Friedensordnung nach dem Ersten Weltkrieg", "Phasen des Zweiten Weltkriegs" (Geschichtsatlas); Klasse 10 LB 2 "Besatzungszonen", "Regionalgeschichte: Sachsen in der SBZ", "Überwindung der deutschen Teilung".
- **Folge:** Der Lehrplan verlangt **Geschichtskarten** (politische Gebietsstände), **thematische Karten** (Wirtschaft, Verlauf) und **Sachsen** als regionale Linie. Historische Grenzen, die über Gebietsstände hinausgehen, verlangt er nicht; Zustände nach Lehrplan-Ankerpunkten (Abschnitt 2.3) genügen.
- **Nicht im Lehrplan gefunden:** Eine Vorgabe zu Kleidung oder Kostümen (keine Treffer für Kleidung, Tracht, Kostüm, Mode); Musik kommt als **Quelle** vor ("politische Lieder", Klasse 8; "Plakate, Filme, Lieder, Tondokumente", NS-Zeit), nicht als Hintergrund.

## 5. Musik und Lernen: Wirkung (Prüfpunkt 5)

**Forschung (mit Quelle; Volltext nur bei Vasilev et al., Moreno und Mayer, Lehmann und Seufert gelesen, sonst Zusammenfassung):**

- **Moreno und Mayer (2000), zwei Experimente:** Zu einer erzählten Animation (Blitz, Bremse) wurde Hintergrundmusik, Geräusch oder beides hinzugefügt. "Groups receiving music performed worse than groups not receiving music" bei Behalten und Transfer; Erklärung: Auditive Zusätze "can overload the learner's auditory working memory". Die Teilnehmer waren Studierende, die Lektion war **vorgelesen**, nicht gelesen, die Musik konkurrierte also mit dem Sprecher. Effektgrößen schwanken je Quelle (Median 1,11 bei Mayer (S)); Mayers Mediane sind keine gepoolten Metaanalysen und neigen zu hohen Werten (Teil B, Abschnitt 5).
- **Vasilev, Kirkby und Angele (2018), Bayes-Metaanalyse, 65 Studien zu Hörstörungen beim Lesen:** Hintergrundmusik: g = -0,19 für Leseverständnis, Sprache -0,26, Rauschen -0,17; gesamt -0,21. Songs mit Text störten mit 95 % Wahrscheinlichkeit mehr als Musik ohne Text (Differenz g = -0,19); verständliche Sprache und Songs mit Text waren etwa gleich störend. Kein allgemeiner Unterschied zwischen Kindern und Erwachsenen. Die Effekte sind klein, aber verlässlich.
- **Kämpfe, Sedlmeier und Renkewitz (2011), Metaanalyse, 43 Studien (S):** Gesamt null, im Detail: Hintergrundmusik "disturbs the reading process", "small detrimental effects on memory", **positiv** bei emotionalen Reaktionen und im Sport; das Tempo der Musik beeinflusst das Tempo der Tätigkeit.
- **Lehmann und Seufert (2017), 81 Studierende, zwei Popsongs beim Lernen eines Textes:** kein Einfluss auf Merken; beim Verständnis ein Zusammenspiel mit dem Arbeitsgedächtnis: **wer wenig Kapazität hat, lernt mit Musik schlechter**; kein Vorteil für Stimmung oder Erregung als Vermittler. Ordnet das als Seductive-Detail-Effekt ein.
- **De la Mora Velasco et al. (2023), Metaanalyse (nur Auszug gelesen) (S):** kleiner positiver mittlerer Effekt (d = 0,314) für Hintergrundmusik; "positive and medium" wenn die Musik **vor** der Prüfung läuft, klein für Faktenbehalten, klassische Musik "small positive"; das Alter könnte moderieren. Widerspricht den obigen Befunden im Vorzeichen; ich habe nicht geprüft, ob das an Aufgaben, Studienqualität oder Stichproben liegt.
- **Mozart-Effekt (Pietschnig et al. 2010):** Kleiner Effekt auf räumliche Aufgaben (d = 0,37), kein Vorteil für Mozart gegenüber anderen Musikstücken (Differenz d = 0,15), Veröffentlichungsverzerrung; wenig Beleg für einen eigenen Mozart-Effekt. Kein Grund, Mozart zum Lernen zu empfehlen.

**Evidenz:** uneinheitlich; für **Lesen** und **Rechnen** (hohe Anforderung an Arbeitsgedächtnis) überwiegt der Befund "leicht schädlich", für Stimmung "leicht positiv", für Lernerfolg widersprüchlich. Überwiegend Laborstudien mit Studierenden; wenig mit Schülern der Sekundarstufe I; **keine Studie, die Epochenmusik im Geschichtsunterricht belegt** (nicht gefunden).

**Ableitung (Interpretation) für Merlin:**

- **Wo sinnvoll sein könnte:** beim **Epochen-Einstieg** (Karte oder Szene, kein Text zu lesen, kein Rechnen): eine kurze Hörprobe als *Quelle* ("Das hörten Menschen um 1000") mit Name, Werk, Jahr, Aufnahme und Bezug zur Epoche. Hier ist Musik **Inhalt**, nicht Tapete, und kein Seductive Detail im Sinn von Teil B. Zweitens als **Belohnung am Ende** einer Einheit (kurz, optional).
- **Wo nicht:** beim Lesen von Texten, beim Rechnen, bei Aufgaben, bei Rückmeldungen zu Rechenschritten (FR-036 verbietet dort dekorative Animation, dasselbe gilt für Ton); nie Musik **mit Gesang** im Hintergrund; nie als Dauer-Hintergrund.
- **Ausschaltbar und zurückhaltend:**
  - Einstellung `settings.sound_enabled` (Vorschlag, wie `animations_enabled`), **Standard: aus**; eine reine Funktion `soundAllowed` im Stil von `motionAllowed`. Eine Systemeinstellung "Ton reduzieren" gibt es nicht, `prefers-reduced-motion` darf den Ton nicht ersetzen.
  - Kein Autostart: Ton startet nur nach einem Klick auf "Hörprobe abspielen" (Benutzeraktion, deckt sich mit den Autoplay-Regeln, Abschnitt 7). Beginn und Ende leise ein- und ausgeblendet; Anfangslautstärke niedrig; immer Pause, Lautstärke und Stumm sichtbar (WCAG 1.4.2 verlangt bei Ton über drei Sekunden einen Mechanismus zum Anhalten oder für die Lautstärke unabhängig von der Systemlautstärke; Stufe A; die Erläuterung nennt Störung von Screenreadern als Grund).
  - Ton nie als einziger Träger einer Information; zu jedem Stück eine Textalternative (Titel, Beschreibung, was man hört).
  - Messen statt glauben: A/B-Test später (Prüfpunkt P10 aus Teil B): Wirkt eine Hörprobe auf Behalten der Epoche und auf die Verweildauer?

## 6. Quellen und Lizenzen für epochenpassende Musik (Prüfpunkt 6)

### 6.1 Die Falle: Werk gemeinfrei ist nicht Aufnahme frei

Es gibt zwei oder drei Rechte übereinander: Urheberrecht am Werk (Komposition), Recht des ausübenden Künstlers (Interpret), Recht des Tonträgerherstellers. Beleg (UrhG, Gesetzestext): Werk: 70 Jahre nach dem Tod (§ 64); ausübender Künstler: 70 Jahre nach dem Erscheinen des Tonträgers (§ 82 Abs. 1); Tonträgerhersteller: 70 Jahre nach dem Erscheinen (§ 85 Abs. 3). Eine Aufnahme, die 1955 erschien, wäre nach dem Gesetzestext in Deutschland seit Anfang 2026 frei (Einschätzung aus dem Text). Das Recht ist aber territorial und die App kann in mehrere Länder gehen; in den USA gelten für Aufnahmen andere Fristen (IMSLP nennt "1923 oder früher" als Grenze für dort gemeinfreie Aufnahmen (S); nicht am Gesetz geprüft). Also: **Jede Aufnahme einzeln** prüfen, nicht das Werk.

### 6.2 Quellen (alle am 17.12.2026 geprüft)

| Quelle | Lizenz (Beleg) | Brauchbar für | Hinweis |
|---|---|---|---|
| **Musopen Kickstarter Recordings** (Internet Archive, `MusopenKickstarterRecordings`) | Metadaten: **CC0 1.0**; Urheber Aaron Dunn; Veröffentlichung 2012-08-08; 2,4 GB ZIP; Orchester "Musopen Symphony Orchestra" (Tschechien), Streichquartett | Klassik und Romantik: Mozart, Haydn, Beethoven, Brahms, Mendelssohn, Dvorak, Grieg, Tchaikovsky u. a. (Titelliste aus den Einträgen der Sammlung `musopen`) | Auf Archive.org haben **nicht alle** Musopen-Einträge eine Lizenz im Metadatenfeld: von 34 Einträgen der Sammlung `musopen` führen 6 CC0 oder Public Domain Mark (drei CC0, drei Mark), 28 keines; die Seite von Musopen sagt selbst "does not warrant that all content is in the public domain" (S). Nur Dateien nehmen, deren Eintrag CC0 oder Public Domain Mark trägt. |
| **Open Goldberg Variations** (Kimiko Ishizaka) | Internet-Archive-Eintrag `OpenGoldbergVariations`: **CC0 1.0**; Projektseite: "free of copyright (all uses allowed)"; FLAC 24 Bit, MP3, Ogg (Variatio 4: 68,6 s, FLAC 20 MB, Ogg 0,8 MB) | **Barock**, Klavier (Bach, 1741) | Dieselbe Aufnahme liegt bei Jamendo unter **CC BY 3.0** und in Podcasts unter **BY-SA**: Lizenz **je Kopie** prüfen, die CC0-Kopie nehmen. |
| **Open Well-Tempered Clavier**, Buch 1 | Bandcamp-Seite: CC0; Partitur CC0 (MuseScore) (S) | Barock | Buch 2 nicht geprüft. |
| **Wikimedia Commons**, Gregorianik | Kategorie "Audio files of Gregorian chant": 43 Dateien; Lizenzen laut Schnittstelle: 22 CC BY-SA 3.0, 10 Public Domain, 3 CC0, 3 CC BY 3.0, 3 CC BY-SA 4.0, 2 "Copyrighted free use" | **Mittelalter** (Choral) | Nutzbar nach meiner Richtlinie: 10 PD, 3 CC0, 3 CC BY (nur diese 16). Qualität und Authentizität (Aussprache, Stil) unbekannt. |
| Commons, "classical music" | 9 Dateien: 6 CC0, 1 CC BY 3.0, 2 CC BY-SA | kleine Menge | Kategorien zu Renaissance, Barock, Bach, Mozart: bei meinen Abfragen leer oder nicht vorhanden; weitere Abfragen wurden gedrosselt. |
| **Free Music Archive** | je Titel; Filter nach Lizenz, CC0 und Public Domain einstellbar (S; die Rechtsseite lieferte 404) | Gegenwartsmusik im Stil, selten Epochenmusik | Nur CC0 und CC BY. |
| **Kevin MacLeod / incompetech** | CC BY 4.0, Nennung nötig ("Licensed under Creative Commons: By Attribution 4.0"); ausdrücklich "copyrighted, not public domain"; Standardlizenz ohne Nennung kostenpflichtig | Stimmungsstücke "im Stil von" | **Moderne Kompositionen**, nicht epochenecht. Die FAQ äußert sich nicht zur Weitergabe der Dateien in einer App und nicht zum Verkauf: am Lizenztext prüfen. |
| **IMSLP** (Noten) | je Werk und Ausgabe; Aufnahmen nur gemeinfrei oder frei lizenziert; laut IMSLP-Seiten Kanada mit Lebenszeit plus 70 Jahre (seit 2023); "both" Rechte der Aufnahme müssen abgelaufen sein (S, Suchauszug) | Noten für eigene Wiedergabe | Ausgaben (Satz, Bearbeitung) haben eigene Rechte; Urtext und moderne Ausgaben nicht kopieren, sondern **alte Erstdrucke oder Mutopia** nehmen. |
| **Mutopia** (Noten) | je Stück Public Domain, CC BY oder CC BY-SA | Noten (LilyPond) für eigene Wiedergabe | Nur Public Domain und CC BY. |
| **Library of Congress, Internet Archive "Great 78", National Jukebox** | nicht geprüft | alte Aufnahmen vor 1925 | Lizenz je Eintrag prüfen. |
| **Musik zur Epoche aus Museen** (zum Beispiel Rijksmuseum) | nicht geprüft | | |

**Lücke:** Epochenmusik bis etwa 1600 (Mittelalter, Renaissance) ist über freie Aufnahmen **dünn** (Gregorianik: 16 nutzbare Dateien). Barock bis Romantik ist gedeckt (Musopen, Open Goldberg und WTC). Für Antike (Klasse 5 und 6) gibt es keine belegte Musik; sie ist ohnehin kaum überliefert, jede "antike Musik" wäre Rekonstruktion und wäre als solche zu kennzeichnen.

### 6.3 Eigene Wiedergabe mit offenen Werkzeugen

- **FluidSynth** (LGPL, Version 2.6.3 lokal) wandelt MIDI und eine Klangbank (SoundFont) in Audio. **Getestet:** Eine gemeinfreie Melodie (Beethoven, "Freude, schöner Götterfunken") als MIDI von Hand erzeugt, mit `FluidR3Mono_GM.sf3` gerendert: 11 s WAV, 1,95 MB; als Opus 48 kbit/s 86 kB; die Pipeline `MIDI → WAV → Opus` läuft ohne Netz und ohne Konto. **Den Klang habe ich nicht beurteilt**; Orgel, Cembalo, Chor aus einer Allzweck-Klangbank klingen erfahrungsgemäß synthetisch (Einschätzung, kein Beleg).
- **Klangbanken (Lizenz an der Quelle gelesen):**

| Klangbank | Lizenz | Größe | Bemerkung |
|---|---|---|---|
| **FluidR3 (Mono, SF3)** im MuseScore-Repository | MIT (Frank Wen, 2000 bis 2002 und 2008), Mono-Umwandlung Michael Cowgill; MuseScore-Lizenzdatei: "The acknowledgements and copyright notices above must be included in any derivative work" | 23,7 MB | Hinweise mitliefern. Das Ausgangsmaterial nennt "samples found in the public domain" und eigene Aufnahmen. |
| **MuseScore General ("MS Basic", SF3)** | MIT (Lizenzdatei im Repository); nach Lizenzdatei "work-in-progress", Quellen der Samples in einer CSV | 51,3 MB | Hinweise mitliefern. |
| **GeneralUser GS** v2.0.3 | eigene Lizenz: "You may use GeneralUser GS without restriction for your own music creation, private or commercial"; erlaubt Verwendung in Software und Ändern; **aber:** "I cannot be 100% sure where all of the samples originated" (Urheber über die Herkunft einzelner Samples unsicher) und das **Urheber warnt** selbst, das könne bei kommerzieller Software stören | 32,3 MB | Wegen der eingeräumten Unsicherheit **nicht** für ein verkauftes Paket, bis ein Mensch es klärt. |

- **Folge:** Für Mittelalter, Renaissance und Antike lohnt eine eigene Wiedergabe nur mit Noten aus gemeinfreien Quellen (Mutopia, IMSLP-Erstdrucke) und mit Klangbanken, die Instrumente der Zeit haben; eine General-MIDI-Bank hat sie kaum. Das kostet Zeit und gibt **keine** Epochentreue (Instrumentation, Stimmung, Aufführungspraxis).

### 6.4 KI-Musik (nur belegte Rechtslage)

- **Nutzungsbedingungen (Veraltungsrisiko hoch):** Suno (Bedingungen gelesen): Gratis- und Basis-Tarif nur "lawful, personal and non-commercial purposes"; Pro und Premier: Suno überträgt seine Rechte am Ergebnis, schreibt aber "no representation or warranty ... that any copyright will vest in any Output"; kommerziell nur für **zulässige Downloads** je nach Tarif; Remixe nur nicht kommerziell. Udio laut Sekundärquellen: Nutzung nur persönlich, Downloads abgeschaltet (S, nicht am Original geprüft).
- **Rechtsprechung:** Landgericht München I, Urteil vom 31.07.2026 (Az. 42 O 763/25, GEMA gegen Suno), **nicht rechtskräftig**: Das Training mit geschützten Werken und wiedererkennbare Ausgaben verletzen das Urheberrecht; die Haftung liegt bei Suno; die Ausnahme zum Text- und Data-Mining (§ 44b UrhG) greife wegen Memorierung nicht (Zusammenfassung von LTO; die Urteilsgründe lagen dort noch nicht vor; Folgen für Nutzer behandelt der Artikel nicht).
- **Urheberschutz des Ergebnisses:** US Copyright Office (Teil 2, 29.01.2025, schon in Teil C): reine KI-Ausgabe nicht schutzfähig. Deutsches und EU-Recht habe ich nicht geprüft.
- **Folge (Einschätzung):** KI-Musik für ein verkauftes Paket nicht verwenden, bis Rechtslage (Nutzer, Training, Schutzfähigkeit) und Tarif geklärt sind; zusätzlich ist sie **nicht epochenecht**.

## 7. Technik für Ton (Prüfpunkt 7)

### 7.1 Formate

**Gemessen** an einem 68,6-s-Klavierstück (Open Goldberg, Variatio 4, 24 Bit, 96 kHz Quelle), Kodierung mit `ffmpeg`; reale Größen **je Minute** (KiB; echtes Material, aber nur ein Stück und keine Hörprobe):

| Format und Einstellung | KiB je Minute |
|---|---|
| Opus 32 kbit/s (Ziel) | 291 |
| Opus 48 | 428 |
| Opus 64 | 582 |
| Opus 96 | 860 |
| AAC (m4a) 64 | 567 |
| AAC 96 | 726 |
| MP3 96 | 825 |
| MP3 128 | 1059 |
| Vorbis q3 | 822 |

- **Budget (Einschätzung):** 8 Epochen mit je 90 s Schleife in Opus 48 kbit/s: rund 5 MiB; als MP3 128: rund 12 MiB. Opus ist am kleinsten.
- **Unterstützung (MDN-Audiocodec-Leitfaden und `caniuse-lite` 1.0.30001834, 17.12.2026):** MP3: Safari ab 3.1, Chrome, Firefox (Linux über GStreamer ab 26, ab 71 eigene Dekodierung), Edge: überall. **Opus**: Chrome 33, Edge 14, Firefox 15, **Safari: nur teilweise ab 11** (laut MDN nur im CAF-Container; Opus in Ogg oder WebM in Safari ist nach `caniuse` nur bei iOS ab 18.4 "voll", macOS-Safari nicht als voll ausgewiesen). **Vorbis**: Chrome, Firefox, Edge 17, Safari ab 27 voll (teilweise ab 15). **AAC in MP4**: überall außer Firefox ohne Betriebssystem-Dekoder; MDN nennt AAC in MP4 als die in allen großen Browsern unterstützte Wahl.
- **Linux (WebKitGTK):** WebKitGTK spielt über GStreamer. Nach Foren und Projektbeschreibungen (S, nicht in dieser Umgebung geprüft): WebM, Opus, Vorbis, WAV laufen mit `gst-plugins-good`; **AAC und H.264 brauchen `gst-libav` oder `gst-plugins-bad`**; ohne den Dekoder **verstummt** die Wiedergabe ohne Fehlermeldung; Web Audio braucht `base` und `good`.
- **Folge (Einschätzung):** Zwei Dateien je Stück anbieten, **Opus in Ogg** (klein, freie Standards) und **MP3** (überall, Patente abgelaufen) mit `<source>`-Fallback und `canPlayType`-Prüfung; AAC nicht zum Standard machen, weil WebKitGTK es nicht ohne Zusatzpaket spielt. Falls Safari kein Opus in Ogg abspielt, greift MP3. Beides am Ende in den Ziel-Webviews testen (Spike).

### 7.2 Autoplay und Frame

- **Beleg (MDN, Autoplay-Leitfaden):** Hörbare Wiedergabe ohne Benutzeraktion ist gesperrt, es sei denn muted, vorherige Interaktion, Positivliste oder **Permissions Policy** `autoplay` für den `<iframe>` (Standard `self`, also in einer fremden Frame gesperrt, bis die einbettende Seite `allow="autoplay"` setzt); `play()` liefert `NotAllowedError`; Web Audio: Start ohne Benutzeraktion gelten dieselben Regeln. Safari braucht für stummen Autostart zusätzlich `playsinline`.
- **WebKit (S):** Standard der Website-Richtlinie ist "stumm erlaubt, hörbar nur mit Geste"; in WebKitGTK entscheidet nicht nur die Einstellung `media-playback-requires-user-gesture` (Standard falsch), sondern die Website-Richtlinie der Navigation (Quelle: Pull-Requests eines Drittprojekts, nicht Tauri selbst).
- **Vault-Frame:** Der Projektcode sagt, der Tresor zeigt die Erweiterung in einer Frame mit `sandbox="allow-scripts"` und **ohne** `allow-same-origin` (Kommentar in `memoryStorage.ts`). Ob die Frame `allow="autoplay"` trägt und ob Ton dort läuft, steht **nicht im Repository**; ich habe es nicht geprüft. Für Merlin spielt das keine Rolle, weil der Ton ohnehin nur nach einem **Klick** in der Frame startet; ob dieser Klick in der Frame als Benutzeraktion zählt, ist im Spike zu prüfen (zusammen mit WASM, Teil C).
- **Lautstärke, Stumm, Medienschnittstellen:** `<audio>` mit `volume` und `muted` (Safari 3.1; auf iOS ist `volume` nur teilweise unterstützt), Web Audio (`AudioContext` Safari 14.1) für Ein- und Ausblenden. Einfacher Weg: `<audio>` mit eigenem Regler und Ausblenden über `volume`; Web Audio nur, wenn Schleifen ohne Lücke nötig sind (Lücken bei `loop` in manchen Formaten).
- **Barrierefreiheit:** Kein Autostart; sichtbare Pause und Stumm; tastaturbedienbar; Textalternative zu jedem Stück (WCAG 1.2.1, Stufe A, verlangt für aufgezeichneten reinen Ton eine "alternative ... that presents equivalent information"; die Erläuterung sagt nichts zu Musik, ich lese es so, dass ein Text zum Stück nötig ist: Titel, Komponist, Jahr, Aufnahme, was zu hören ist); keine Information **nur** im Ton.
- **Offline-Paket:** Dateien im Paket, kein Streaming; Größe je Stück in das Manifest, Gesamtbudget (zum Beispiel 10 MiB) und ein Test, der überschrittenes Budget meldet.

## 8. Figuren im passenden Outfit (Prüfpunkt 8)

### 8.1 Das Risiko: Anachronismen

- **Beleg (Benchmark "Synthetic History", ICLR 2026, Abstract gelesen):** 30 000 synthetische Bilder aus drei Diffusionsmodellen; "systematic inaccuracies": Die Modelle stereotypisieren frühere Epochen durch unausgesprochene Stilmerkmale, **führen Anachronismen ein** und bilden plausible Bevölkerungsmuster nicht ab. Nach Sekundärbericht (S) sind Kleidungs-Anachronismen häufig, die Modelle folgen eher der Tätigkeit als der Epoche (Beispiel "Musik hören" führt zu Kopfhörern), und die Bewertung von Kleidung durch Modelle ist unsicherer als bei klaren Gegenständen.
- **Folge (Einschätzung):** KI-Bilder höchstens als **Layout-Entwurf**, nie als Quelle der Kleidung. Auch die gemeinfreien Tafeln sind nicht automatisch richtig.

### 8.2 Gemeinfreie Quellen für Kostüme

| Quelle | Lizenz (Beleg) | Hinweis |
|---|---|---|
| **Racinet, "Le Costume historique" (1888)**, Internet Archive, Smithsonian Libraries, Getty | Racinet 1825 bis 1893; Commons: 271 Dateien in der Kategorie; Smithsonian Libraries: Band 1 CC0 und Public Domain; Commons verlangt zusätzlich eine Begründung für die USA | 500 Tafeln; **eine Rekonstruktion und Zusammenstellung des 19. Jahrhunderts**, nach heutigem Stand in Teilen ungenau (Einschätzung, ohne Beleg): als **Sekundärquelle** behandeln. Die Ausgabe von Taschen (2015) ist neu und urheberrechtlich geschützt (nicht übernehmen). |
| **Hottenroth, "Handbuch der deutschen Tracht"** (1896) und ähnliche | nicht ermittelt (Suche ohne Treffer) | prüfen, ob als Scan mit klarer Lizenz vorhanden |
| **Metropolitan Museum of Art, Open Access** | alle Bilder gemeinfreier Werke seit 2017-02-07 **CC0** (Presseseite des Museums); Schnittstelle liefert `isPublicDomain` (geprüft) | **Primärquellen**: erhaltene Kleidung, Gemälde und Plastik der Zeit; besser als Tafeln des 19. Jahrhunderts |
| **Rijksmuseum, Europeana, Wikimedia Commons** | je Objekt | Lizenz je Datei prüfen; Rijksmuseum und Europeana nicht abgefragt |
| **Wikimedia Commons**, Kategorien "Costume" | je Datei, viele CC BY-SA | nur CC0, PD, CC BY |

### 8.3 Prüfverfahren (Vorschlag)

1. **Quellenstufe je Figur** (im Manifest): **A** = zeitgenössische Darstellung oder erhaltenes Stück (Primärquelle, Museum); **B** = wissenschaftliche Rekonstruktion eines Museums oder einer Publikation; **C** = Illustration des 19. Jahrhunderts (zum Beispiel Racinet); **D** = freie Gestaltung ohne Beleg (nicht zulässig für "authentisch" gekennzeichnete Figuren, stattdessen "Figur nach Vorstellung").
2. **Mindestens eine Quelle der Stufe A oder B** je Epochenfigur; Stufe C allein reicht nicht.
3. **Prüfliste je Figur** (Anachronismen): Schnitt und Material, Färbung (leuchtende Farben, Synthetik), Knöpfe, Schuhwerk, Kopfbedeckung, Schmuck, Taschen, Brillen, Haar, Gebrauchsgegenstände in der Hand; Region (Sachsen oder Mittelmeer) und Stand (Bauer, Bürger, Adel).
4. **Fachprüfung:** Eine Fachperson (Lehrkraft Geschichte, Kostümhistorikerin oder Museum) prüft die Quellenangabe und die Liste und trägt Name, Rolle, Datum, Ergebnis ein. Ohne Prüfung Status `ungeprüft`; die App kennzeichnet ungeprüfte Figuren nicht als historisch belegt.
5. **Herstellung dokumentieren:** Art (nachgezeichnet nach Vorlage / eigene Zeichnung / KI-Entwurf als Layout), Werkzeug, Vorlagen mit Lizenz. KI-Entwürfe werden nachgezeichnet, nicht übernommen (Teil C Abschnitt 6 und 12).
6. **Persönlichkeitsrechte und Merlin:** keine Fotos echter Personen; Merlin selbst bleibt eine eigene Figur (Teil C Abschnitt 12, Punkt 7).

### 8.4 Felder im Symbol-Manifest (Vorschlag, ergänzt Teil C Abschnitt 8)

Zusätzlich zu `id`, Name, Fachbereich, SVG-Datei, Quelle, Autor, Lizenz, Abrufdatum, Änderungen, Alternativtext, feste Farben, Prüfstand:

| Feld | Inhalt |
|---|---|
| `kind` | `figure`, `costume`, `object`, `map-layer`, `audio` |
| `epoch` | Epochen-Kennung (zum Beispiel `mittelalter-hochmittelalter`), `period` (von, bis, Jahr oder Jahrhundert), `region` |
| `role` | Rolle der Figur (zum Beispiel `bauer`, `ritter`, `kaufmann`), `status` (Stand) |
| `outfit[]` | Teile: Name, Beschreibung, Material, Farbrollen (Token), je Teil `evidence` (A bis D) |
| `evidenceSources[]` | je Quelle: Art (`artefakt`, `zeitgenoessische-darstellung`, `rekonstruktion`, `illustration-19jh`), Titel, Urheber, Sterbejahr, URL, Lizenz, Abrufdatum |
| `madeBy` | `redrawn`, `original`, `ai-layout` (nur Vorlage), Werkzeug |
| `review` | `status` (`ungeprueft`, `geprueft`, `abgelehnt`), `reviewer` (Name oder Rolle), `date`, `notes` |
| `anachronismChecklist` | die Punkte aus 8.3 mit Ergebnis ja, nein, nicht betroffen |
| `credit` | der Vermerk, der in der Quellenübersicht stehen muss |
| Für `audio` | `work`, `composer` (mit Sterbejahr), `performer`, `recording` (Aufnahmejahr, Tonträger), `rightsChain` (Werk / Künstler / Hersteller), `license`, `sourceUrl`, `durationSec`, `loop`, `epoch`, Hörhinweis (Textalternative), Dateien (Opus, MP3) mit Größe |

**Prüfregel (CI, Vorschlag):** Ein Manifest ohne Lizenz, mit Lizenz außerhalb der Liste (CC0, Public Domain, MIT/ISC/BSD, CC BY), ohne `evidenceSources` bei `figure` oder ohne `rightsChain` bei `audio` lässt den Bau fehlschlagen.

## 9. Empfehlung und Reihenfolge (Einschätzung)

1. **Gegenwartskarten zuerst:** Natural Earth plus BKG/GeoSN, Pipeline mit `mapshaper` und `d3-geo`, Quellenübersicht mit Vermerken und Änderungsvermerk. Erste Karte: Deutschland mit Bundesländern und Sachsen hervorgehoben (Klasse 5, Lehrplan).
2. **Relief:** Sachsen aus BKG-DLM250 (Höhenlinien, Gewässer) oder GMTED2010/SRTM; Weltkarte aus ETOPO 2022.
3. **Historische Karten nach Pilot:** zwei Karten, Zeit und Qualität messen, Prüfperson festlegen, dann Umfang entscheiden. Reihenfolge nach Lehrplan: Römisches Reich (Klasse 6), Sachsen (Wettiner), Wiener Kongress, Besatzungszonen.
4. **Musik zuletzt und klein:** Einstellung, `soundAllowed`, Hörprobe je Epoche aus CC0-Aufnahmen (Barock bis Romantik); Mittelalter erst nach Klärung der Quellen. Kein Hintergrund.
5. **Figuren:** erst Manifest und Prüfregel, dann Figuren mit Stufe A oder B.

## 10. Was ein Mensch klären muss

1. **`historical-basemaps`:** Wirkt die GPL auf mitgelieferte Daten, und trägt die Rechtekette (diverse, teils nicht belegbare Quellen)? Bis dahin nicht übernehmen.
2. **ODbL:** Wenn OSM- oder AWMC-Daten gebraucht würden: Reichweite für ein mitgeliefertes TopoJSON und SVG in der App. Bis dahin ausgeschlossen.
3. **Namensnennung:** Wortlaut des Quellenvermerks für BKG (`© BKG (Jahr) dl-de/by-2-0`, `© GeoBasis-DE / BKG`), GeoSN, Pleiades (CC BY), SRTM-Danksagung, Copernicus (Haftungssatz und Weitergabepflicht), Änderungsvermerke; mit einem Juristen abstimmen.
4. **Nachzeichnen:** Trägt die Annahme, dass ein Nachzeichnen nach gemeinfreien Atlanten und amtlichen Quellen unbedenklich ist? Reichweite der Gemeinfreiheit (70 Jahre nach dem Tod, Länder, USA).
5. **Musik:** Rechtekette je Aufnahme; Zweifel bei Archive.org-Einträgen ohne Lizenzfeld; Weitergabe von CC BY-Musik (Kevin MacLeod) in einer verkauften App; GeneralUser GS wegen der Aussage zur Herkunft der Samples; KI-Musik (Nutzungsbedingungen, Urteil, Schutzfähigkeit).
6. **Prüfpersonen:** Wer prüft Karten (Geschichtslehrkraft) und Kostüme (Fachperson), und mit welchem Aufwand?
7. **Lehrplan:** Gilt der Stand 2019 noch, oder ist 2026/27 schon ein neuer Lehrplan für Geschichte und Geographie in Kraft?
8. **Musik im Produkt:** Soll Musik überhaupt Teil der App sein (Kosten gegen Nutzen: Rechteklärung, Größe, Wirkung unklar)? Mein Vorschlag steht in Abschnitt 5.

## 11. Risiken

| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| Karten und Kostüme sind inhaltlich falsch | falsche Inhalte in der Schule | Quellenstufe, Prüfstand, Pilot |
| Rechtekette bei Musik und historischen Daten lückenhaft | Abmahnung, Rückruf | nur CC0 und Public Domain; Lizenz je Datei geprüft und im Manifest; CI-Regel |
| Lizenz ändert sich (Suno, Udio, Copernicus-Bedingungen) | Nacharbeit | Lizenz je Datei mit Abrufdatum; Abhängigkeiten gekapselt |
| Lehrplan wechselt ab 2026/27 | Karten passen nicht mehr | Zuordnung als Manifest-Eintrag, leicht änderbar |
| Ton in der Vault-Frame oder unter WebKitGTK funktioniert nicht | Funktion fehlt | Ton ist optional; Spike vor dem Bau |
| Musik senkt das Lernen | Schaden für Schüler | standardmäßig aus, nur Einstieg, nie beim Lesen oder Rechnen, später A/B-Test |
| Dateigröße steigt (Höhenlinien, Musik) | Tablet, Offline | Budget je Karte und je Stück, Prüfung im Bau |

## Wo ich nichts Belastbares fand

- **Ton in der echten Vault-Frame**, ob die Frame `allow="autoplay"` trägt, ob ein Klick in der Frame als Benutzeraktion zählt; Codec-Verhalten in WebKitGTK, WKWebView, WebView2 (nur Forenberichte (S), MDN-Tabellen und `caniuse`).
- **Opus in Ogg unter macOS-Safari:** `caniuse` zeigt "teilweise ab 11"; MDN nennt nur CAF; die genaue Lage für die WKWebView der Ziel-Systeme habe ich nicht festgestellt.
- **Epochenmusik im Geschichtsunterricht** und Musik bei Schülern der Sekundarstufe I in der Lernforschung: keine Studie dazu gefunden; Befunde stammen überwiegend von Erwachsenen im Labor.
- **Authentizität** der freien Gregorianik-Aufnahmen und der FluidSynth-Wiedergabe: nicht beurteilt (keine Hörprobe, keine Fachperson).
- **Lizenz von OpenHistoricalMap-Objekten** zu Sachsen und zu den Lehrplan-Epochen: nicht geprüft; HGIS Germany: Lizenz nicht ermittelt; Rechtehinweis der Meilenblätter (SLUB) nicht gesehen.
- **Hottenroth** und andere deutsche Tafelwerke: keine Treffer.
- **Rijksmuseum und Europeana** als Quelle für Kostüme: nicht abgefragt.
- **GeoSN-DGM, Gewässer (WMS):** Lizenz nur aus Suchauszug; Datensatz-Lizenz nicht an der Quelle gesehen.
- **ETOPO-2022-Download:** Server antwortete mit 503; die Lizenzangabe stammt aus den Metadaten, den Download habe ich nicht getestet.
- **Höhenlinien Sachsens** insgesamt: nur ein Gradfeld gemessen; der Gesamtwert ist hochgerechnet.
- **QGIS und andere GIS-Programme:** Lizenz nicht geprüft.
- **Aufwand historischer Karten:** keine Messung; die Spanne ist meine Schätzung.
- **Urteilsgründe GEMA gegen Suno:** nicht gelesen (laut LTO noch nicht veröffentlicht).

## Quellen

Alle Abrufe am 2026-12-17. (S) = Sekundärquelle. Messungen: eigene, Wegwerfverzeichnis.

### Karten: Daten und Lizenzen
- Natural Earth, Nutzungsbedingungen: https://www.naturalearthdata.com/about/terms-of-use/
- Natural Earth, Daten (Version 5.1.1): https://naciscdn.org/naturalearth/ (Dateien `ne_10m_admin_0_countries`, `admin_1_states_provinces`, `lakes`, `rivers_lake_centerlines`, `populated_places`, `populated_places_simple`)
- Datenlizenz Deutschland, Namensnennung 2.0: https://www.govdata.de/dl-de/by-2-0
- BKG VG250, Nutzungsbedingungen (PDF, Lizenzverweis lesbar, Text nicht): https://sgx.geodatenzentrum.de/web_public/gdz/lizenz/deu/nutzungsbedingungen_vg250.pdf
- BKG VG250, Metadaten (S, Suchauszug): https://gdz.bkg.bund.de/index.php/default/verwaltungsgebiete-1-250-000-stand-01-01-vg250-01-01.html
- BKG DLM250, Metadaten (Lizenz, Quellenvermerk, Inhalt): https://mis.bkg.bund.de/trefferanzeige?docuuid=fe53b281-fc8c-4f42-bee5-dc1d27acc2b0
- GeoSN, Rechtsgrundlagen und Nutzungsbedingungen: https://www.geodaten.sachsen.de/rechtsgrundlagen-und-nutzungsbedingungen-4509.html
- GeoSN, Verwaltungsgrenzen (Download, Stand 01.01.2025): https://www.geodaten.sachsen.de/downloadbereich-verwaltungsgrenzen-4344.html
- GeoSN Open Data, OSM-Wiki (S): https://wiki.openstreetmap.org/wiki/GeoSN_Open_Data
- OpenStreetMap, Urheberrecht: https://www.openstreetmap.org/copyright
- ODbL 1.0, Volltext: https://opendatacommons.org/licenses/odbl/1-0/
- ODbL, Zusammenfassung: https://opendatacommons.org/licenses/odbl/summary/
- OSMF, Produced Work Guideline: https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline
- ETOPO 2022, Produktseite: https://www.ncei.noaa.gov/products/etopo-global-relief-model
- ETOPO 2022, Metadaten (CC0): https://data.noaa.gov/metaview/page?xml=NOAA/NESDIS/NGDC/MGG/DEM//iso/xml/etopo_2022.xml&view=getDataView&header=none
- GMTED2010 (USGS): https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-global-multi-resolution-terrain-elevation
- USGS EROS, Datennutzung und Zitat: https://www.usgs.gov/centers/eros/science/usgs-eros-archive-data-use-and-citation
- Copernicus WorldDEM-30, Lizenz (PDF): https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf
- Copernicus DEM, Kacheln (zum Messen): https://copernicus-dem-30m.s3.amazonaws.com/ (`Copernicus_DSM_COG_10_N50_00_E013_00_DEM`)
- npm-Registry, Lizenz und Version von `mapshaper` (MPL-2.0, 0.8.23), `d3-geo` (ISC), `d3-contour` (ISC), `d3-geo-projection` (ISC), `topojson-client` (ISC), `geotiff` (MIT): https://registry.npmjs.org/
- MDN-Kompatibilitätsdaten 8.1.13 und `caniuse-lite` 1.0.30001834: https://www.npmjs.com/package/@mdn/browser-compat-data und https://www.npmjs.com/package/caniuse-lite

### Historische Karten
- historical-basemaps: https://github.com/aourednik/historical-basemaps (README, Lizenz, Dateiliste über die GitHub-Schnittstelle)
- CShapes (ETH): https://icr.ethz.ch/data/cshapes/ ; Artikel: https://journals.sagepub.com/doi/10.1177/00220027211013563 (S, Suchauszug)
- OpenHistoricalMap, Urheberrecht: https://www.openhistoricalmap.org/copyright
- AWMC GeoData: https://github.com/AWMC/geodata
- Pleiades (S): https://pleiades.stoa.org/ und https://zenodo.org/records/15540082
- DARE, Lizenz: http://imperium.ahlfeldt.se/print.php?doc=info_api
- Wikimedia Commons, Lizenzen: https://commons.wikimedia.org/wiki/Commons:Licensing
- Commons, Kategorie Historische Atlanten: https://commons.wikimedia.org/wiki/Category:Historical_atlases
- Commons, Droysen 1886: https://commons.wikimedia.org/wiki/Category:Professor_G._Droysens_Allgemeiner_historischer_Handatlas_(1886) (S, Suchauszug)
- SLUB Dresden, Nutzungshinweise: https://nutzungshinweis.slub-dresden.de/en
- MPIDR / Mosaic, Historical GIS (S, Seite nicht abrufbar): https://mosaic.ipums.org/historical-gis-datafiles
- UrhG § 2, § 64, § 82, § 85: https://www.gesetze-im-internet.de/urhg/

### Lehrpläne
- Lehrplan Gymnasium Geschichte (2019): https://www.schulportal.sachsen.de/lplandb/lehrplan/65
- Lehrplan Gymnasium Geographie (2019): https://www.schulportal.sachsen.de/lplandb/lehrplan/74
- Medienservice Sachsen, Lehrpläne ab 2026/27: https://www.medienservice.sachsen.de/medien/news/1099302

### Musik: Lernwirkung
- Moreno und Mayer 2000, Journal of Educational Psychology 92(1): https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf
- Vasilev, Kirkby und Angele 2018, Perspectives on Psychological Science 13(5): https://eprints.bournemouth.ac.uk/29995/9/1745691617747398.pdf
- Kämpfe, Sedlmeier und Renkewitz 2011, Psychology of Music 39(4) (S, Abstract bei ERIC): https://eric.ed.gov/?id=EJ944201
- Lehmann und Seufert 2017, Frontiers in Psychology 8: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2017.01902/pdf
- De la Mora Velasco et al. 2023, Psychology of Music 51(6) (S, Auszug): https://journals.sagepub.com/doi/10.1177/03057356231153070
- Pietschnig, Voracek und Formann 2010, Intelligence 38(3) (S, Auszug): https://eric.ed.gov/?id=EJ882611
- WCAG 2.2, Audio Control: https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html
- WCAG 2.2, Audio-only and Video-only: https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html
- WCAG 2.2, Use of Color: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html

### Musik: Quellen und Technik
- Musopen Kickstarter Recordings (Internet Archive, CC0): https://archive.org/details/MusopenKickstarterRecordings
- Sammlung Musopen (Internet Archive): https://archive.org/details/musopen
- Open Goldberg Variations: https://opengoldbergvariations.org/ ; Internet Archive: https://archive.org/details/OpenGoldbergVariations
- Kimiko Ishizaka, Bandcamp (S): https://kimikoishizaka.bandcamp.com/
- Wikimedia Commons, Gregorian chant: https://commons.wikimedia.org/wiki/Category:Gregorian_chant (Lizenzen über die Commons-Schnittstelle gezählt)
- Kevin MacLeod, Lizenzfragen: https://incompetech.com/music/royalty-free/faq.html
- IMSLP, Lizenzrichtlinien (S): https://imslp.org/wiki/IMSLP:Licensing_Policy_and_Guidelines
- Mutopia, Lizenzen: https://www.mutopiaproject.org/legal.html
- Free Music Archive (S): https://freemusicarchive.org/
- FluidSynth: https://github.com/FluidSynth/fluidsynth
- FluidR3 und MuseScore General, Lizenzdateien: https://github.com/musescore/MuseScore/tree/main/share/sound
- GeneralUser GS, Lizenz: https://github.com/mrbumpy409/GeneralUser-GS/blob/main/documentation/LICENSE.txt
- Suno, Nutzungsbedingungen: https://suno.com/terms
- KI-Musik Tarife (S): https://blog.dubspot.com/ai-music-licensing-explained-2026
- LG München I, GEMA gegen Suno (LTO): https://www.lto.de/recht/hintergruende/h/landgericht-muenchen-i-gema-suno-ki-modell-training-songs-musikkomposition-urheberrechte
- MDN, Audiocodecs: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs
- MDN, Autoplay: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- WebKitGTK Einstellung `media-playback-requires-user-gesture`: https://webkitgtk.org/reference/webkit2gtk/stable/property.Settings.media-playback-requires-user-gesture.html
- WebKitGTK, GStreamer und Tauri, Foren und Projektberichte (S): https://github.com/tauri-apps/tauri/issues/3725 und https://github.com/struklabs/harness-studio/pull/67
- WebKit, Autoplay-Richtlinie (S): https://bugs.webkit.org/show_bug.cgi?id=184845

### Figuren und Kostüme
- Synthetic History, ICLR 2026: https://arxiv.org/abs/2505.17064
- Racinet, Le costume historique (Commons): https://commons.wikimedia.org/wiki/Category:Le_costume_historique,_1888
- Smithsonian Libraries, Racinet Band 1: https://library.si.edu/digital-library/book/lecostumehistori01raci
- Metropolitan Museum of Art, Open Access (Presseseite 2017): https://www.metmuseum.org/press-releases/open-access-2017-news ; Schnittstelle: https://collectionapi.metmuseum.org/public/collection/v1/objects/45734
