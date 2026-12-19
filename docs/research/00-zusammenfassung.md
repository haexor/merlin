# Merlin: Zusammenfassung der Recherche

Stand: 16.12.2026

Details: [Teil A, Lernapps-Analyse](01-lernapps-analyse.md) und [Teil B, Lernwissenschaft](02-lernwissenschaft.md).

**Methodik in Kürze:** Websuche und Abruf von Anbieterseiten, amtlichen Seiten (Sachsen), Metaanalysen und Stellungnahmen. 21 Produkte betrachtet, 17 Forschungsthemen. Keine Produkte selbst getestet; Studienkennzahlen überwiegend über Abstracts und Suchauszüge geprüft, Volltexte nicht systematisch gelesen. Was Forschung ist und was meine Ableitung, ist in den Teilen jeweils getrennt gekennzeichnet.

## Die wichtigsten Erkenntnisse

1. **bettermarks ist in Sachsen für Schulen kostenlos** (Schuljahr 2026/27, Klasse 5 bis 12, über Schullogin). Sachsenspezifische Inhalte sind laut Kultusministerium erst "geplant", Eltern haben keinen eigenen Zugang. Merlin braucht deshalb einen klaren Mehrwert (eigenes Unterrichtsmaterial, lokal/offline, Realitätsbezug).
2. **Kein untersuchtes Produkt bildet den sächsischen Gymnasiallehrplan bis auf Lernziel-Ebene ab.** Serlo nur Bayern, sofatutor liefert Stoffverteilungspläne als Lehrer-Material. Der Lehrplan ist öffentlich, in Lernbereiche mit Zeitrichtwerten gegliedert und verlangt Lebensweltbezug sowie ein ausgewogenes Verhältnis von Aufgaben mit und ohne Hilfsmittel.
3. **Am besten belegt sind Abrufübung, verteiltes Üben und gelöste Beispiele mit Ausblenden der Hilfe** (Klassenzimmer-Effekte etwa g = 0,5; Interleaving mittel, g = 0,34 für Mathematik). Das sind die Kern-Mechanismen für Merlin.
4. **Feedback wirkt nur, wenn es informativ ist.** Elaboriertes Feedback schlägt "richtig/falsch" deutlich (0,49 vs. 0,05), und mehr als ein Drittel aller Feedback-Interventionen verschlechtert Leistung. Hattie-Zahlen (0,79) sind überhöht, neuere Metaanalyse: 0,48.
5. **Gamification ist ein unsicheres Feld.** Durchschnittlich positive, aber in strengen Teilmengen instabile Effekte, Neuheitseffekt, Gegenbefunde (Ranglisten). Duolingos Streak-Wirkung ist laut eigenem Ex-Produktchef großteils Korrelation. Für Kinder ist Verzicht auf Streak-Zwang, Herzen und Ranglisten die vorsichtigere Wahl (meine Ableitung).
6. **Wachstumsdenken ist kein Hebel:** Metaanalysen finden d ca. 0,05 bis 0,09, mit Replikations- und Publikationsbias-Problemen.
7. **KI ohne Leitplanken kann Lernen schaden:** Im PNAS-Feldversuch (Mathematik, Oberschule) lagen Schüler nach Wegfall eines freien Chatbots 17 % unter der Kontrolle; Tutor mit Leitplanken milderte das. Dazu kommt Fehleranfälligkeit von Sprachmodellen. Die KMK-Kommission SWK empfiehlt Schüler-Einsatz frühestens gegen Ende der Sek I. Studien sind überwiegend kurz oder Preprints.
8. **Realitätsbezug hilft nur mit Tiefe:** Notwendiger, authentischer Kontext hilft, dekorative Details schaden (Seductive Details), Textaufgaben leiden unter Sinnverlust. Concreteness Fading (konkret, dann abstrakt) ist plausibel, aber mit dünner Direktevidenz.
9. **Dynamische Visualisierung (GeoGebra-artige Werkzeuge) zeigt moderate Effekte** (g ca. 0,6; ältere Schätzungen um 1,0 sind überhöht). Wirksam ist Interaktion, die die Struktur des Konzepts sichtbar macht.
10. **Offline und Datenschutz sind bei kommerziellen Schulprodukten meist Premium-Funktionen** (z. B. Anton Plus, Quizlet Plus). Lokale Datenhaltung (Anki, Lumi, GeoGebra Desktop, Kolibri) ist als Vertrauensmerkmal belegt.

## Größte Chancen für Merlin (Einschätzung)

- **Lehrplan-genaue Einheiten (Sachsen) aus dem Material der eigenen Lehrkraft**, mit Zuordnung zu Lernbereich und Lernziel.
- **Einheitliche Struktur:** Theorie mit manipulierbarer Darstellung, gelöstes Beispiel, Ausblenden, geführte und gemischte Übung, Abschlussabruf, zeitversetzte Wiederholung.
- **Lokale, offene Wiederholungs- und Lernstandslogik** ohne Konto und Server, mit gleicher Sicht für Kind und Eltern.
- **Motivation ohne Mechaniken, die für Kinder riskant sind:** Fortschritt je Lehrplanbereich statt Streaks.
- **KI nur zur Inhaltserstellung mit automatischer Prüfung**, nicht als Antwortautomat.

## Offene Fragen und nächste Klärungen

1. **Klassenstufe und Schulart festlegen.** Die Lernbereiche unterscheiden sich stark (Beispiel: "Funktionen und lineare Gleichungssysteme" liegt im Gymnasiallehrplan in Klasse 8, nicht in Klasse 7, wie einige Sekundärquellen angeben; Oberschule hat andere Lernbereiche). Daran hängen Kontexte, Sprachniveau, Hilfsmittel (TR ab 5, GTR/CAS ab 8).
2. **Lehrplan-Quellen für Sachsen:** Lehrplandatenbank (schulportal.sachsen.de) ist die amtliche Quelle; offen sind die gültige Fassung je Klassenstufe (Einführungsjahre 2019 bis 2021, Dateistand 2024), maschinenlesbare Aufbereitung und Nachnutzungsrechte des Lehrplantexts.
3. **Datenmodell der Einheiten** entwerfen: Einheit, Lernziel (Lehrplan-ID, Hilfsmittelhinweis), Voraussetzungen, Theorie-Segmente, gelöste Beispiele, parametrisierte Aufgaben mit automatischer Prüfung und hinterlegten typischen Fehlern, Hinweisleiter, Kontextbeschreibung, Wiederholungsstatus, Quelle und Prüfstand. Zu klären: Format (portabel, versionierbar), Aufgabenprüfung (symbolisch), Aufbau der Darstellungen (eigene Komponenten oder Fremdbibliothek mit Lizenzprüfung).
4. **Rechtliches zum Ausgangsmaterial:** Urheberrecht am Unterrichtsmaterial (privat nutzen vs. weitergeben), Lizenz freier Quellen (Serlo steht unter CC BY-SA 4.0, verlangt Weitergabe unter gleichen Bedingungen), Lizenz eingebetteter Werkzeuge (GeoGebra: nicht-kommerziell). Nicht geprüft, keine Rechtsberatung.
5. **Abgrenzung zu bettermarks** (Schule nutzt es ggf. bereits): Wo ergänzt Merlin, wo überschneidet es sich?
6. **Erfolgsmessung festlegen:** Behalten nach 1 und 4 Wochen ohne Hilfe, nicht Nutzungszeit. Mit dem Kind früh erproben (Einheitenlänge, Aufgabenzahl, Wiederholungsintervalle sind Hypothesen).
7. **KI in der Erstellung:** Wie wird mathematische Richtigkeit automatisch und pädagogische Eignung durch Menschen geprüft? Welche Modelle und wie lokal?
8. **Datenschutz-Rahmen:** Bei rein lokaler Nutzung wenig Verarbeitungspflichten; sobald Weitergabe an andere Familien, Sync oder Eltern-Konten kommen, sind Einwilligung der Eltern (Art. 8 DSGVO, in Deutschland Altersgrenze 16) und Auftragsverarbeitung zu klären.

## Wo die Quellenlage dünn ist

Preise und Funktionen mehrerer Apps stammen aus Drittquellen und widersprechen sich teils. Duolingo, Photomath, simpleclub und Duden Learnattack wurden nur oberflächlich geprüft. Zu KI-Tutoren gibt es kaum Studien mit Jugendlichen. Die Evidenz zu festen Einheitenlängen und konkreten Wiederholungsintervallen für Schulmathematik fehlt; die Werte in den Designprinzipien sind ausdrücklich Annahmen.

## Nachtrag 19.12.2026: Stoffaufbau und Lehrplanrouten (Teil C)

Details: [Teil C](06-lernapps-stoffaufbau-und-lehrplanrouten.md). Diesmal ging es darum, wie Duolingo, Brilliant, Khan Academy, Math Academy, Mathigon, Desmos, Oak, Seneca, ANTON und andere ihren Stoff aufbauen, einführen und zeigen, und wie sich Lehrpläne aus Modulen bauen lassen.

1. **Drei Ebenen:** Bibliothek (Fertigkeiten mit Voraussetzungen, darüber Module ohne Bundesland und Klasse), Lehrpläne als geordnete Auswahl von Modulen, Route wird daraus berechnet.
2. **Sichtbare Route mit Ausgängen:** eine Hauptlinie mit „Du bist hier“, wenige Abstecher, Sprungtest für Vorwissen. Duolingo hat 2022 die freie Wahl gegen einen Pfad getauscht, weil Lernende nicht wussten, was als Nächstes dran ist.
3. **Fester Modulablauf:** Frage und Ziel, Anknüpfen, Erkunden, Ordnen (Merksatz), Üben, Weiterdenken. Begriffe erst erkunden (Problem vor Unterricht, g ≈ 0,36), Verfahren erst vormachen (Lösungsbeispiele, g ≈ 0,48).
4. **Unterhaltung trägt die Mathematik:** Spiel und Geschichte sind die Aufgabe selbst; dekorative Details schaden im Mittel (g ≈ −0,33 bzw. −0,16).
5. **Datenmodell:** schlankes CASE (stabile IDs, feste Kantentypen) plus AMB-Feldnamen; eigene Versionierung, Signatur und drei Vertrauensstufen (Merlin geprüft, Schule, selbst gebaut). Sachsens Lehrplan gibt es nur als PDF; die FWU-Lehrplan-Ontologie (CC BY-SA 4.0) bietet IRIs für Land und Klassenstufe.

**Entscheidung des Nutzers (19.12.2026):** Merlin gibt Wege vor. Schüler und Schulen können zusätzlich eigene Lehrpläne erstellen, die dann genauso als Route abgearbeitet werden. Damit entfällt die bisherige Regel „Merlin schreibt keine Reihenfolge vor“ (Spec 001, FR-005 und FR-016) für künftige Features.

## Quellen

Siehe die Quellenverzeichnisse am Ende von [Teil A](01-lernapps-analyse.md) und [Teil B](02-lernwissenschaft.md). Hauptquellen dieser Zusammenfassung: [Kultusministerium Sachsen zu bettermarks](https://www.bildung.sachsen.de/blog/index.php/2026/08/21/kultusministerium-verlaengert-lizenz-fuer-bettermarks/), [Lehrplan Gymnasium Mathematik Sachsen](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/121/galmOUYkLcTVJh8Sk6g9), [Dunlosky et al. 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/), [Bastani et al. 2025](https://www.pnas.org/doi/10.1073/pnas.2422633122), [SWK 2024](https://www.kmk.org/fileadmin/Dateien/pdf/KMK/SWK/2024/SWK-2024-Impulspapier_LargeLanguageModels.pdf).
