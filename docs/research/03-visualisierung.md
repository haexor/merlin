# Teil C: Grundlage für ein fächerübergreifendes Visualisierungssystem

Stand: 17.12.2026

Siehe auch: [Zusammenfassung](00-zusammenfassung.md), [Lernapps-Analyse](01-lernapps-analyse.md) und [Lernwissenschaft](02-lernwissenschaft.md). Bezug zur Lernforschung: dynamische Darstellungen helfen, wenn sie die Struktur des Konzepts zeigen (Thema 14 in Teil B); dekorative Details schaden (Thema 13). Daraus folgt die Projektregel FR-004: keine Bewegung ohne fachliche Funktion.

## Methodik und Grenzen

- **Vorgehen:** Lizenzen, Versionen und Releasedaten aus den Paketen der npm-Registry (Feld `license`, Tarball), Größen durch eigenes Herunterladen der Pakete und `gzip -9` auf die ausgelieferten Dateien (außerhalb des Projekts, nichts installiert). Browserunterstützung aus den MDN-Kompatibilitätsdaten (`@mdn/browser-compat-data` 8.1.13). Lizenztexte, Preise und Nutzungsbedingungen von den Anbieterseiten, soweit abrufbar. Quellen mit Abrufdatum am Ende.
- **Nicht getan:** Keine Kandidaten im echten haex-vault-Frame oder in WebKitGTK ausprobiert. Keine Rechtsberatung. Keine Produkte (Brilliant, Higgsfield) selbst getestet.
- **Lesehilfe:** **Beleg** = Aussage mit Quelle. **(S)** = nur aus Sekundärquelle, vor Verwendung am Original prüfen. **Einschätzung** = meine Ableitung, kein Beleg. **Veraltungsrisiko** = Version, Preis oder Bedingung, die sich schnell ändert.
- **Größen** sind gzip der vollständigen, nicht per Tree-Shaking verkleinerten Dateien, Stand der genannten Version. Was ich nicht gemessen habe, steht als "nicht gemessen".

## 1. Randbedingungen, die schon feststehen (Beleg aus dem Projekt)

- Die Vault-Frame hat eine undurchsichtige Herkunft (Opaque Origin), `localStorage` wirft dort; das Projekt ersetzt ihn durch einen Speicher im Arbeitsspeicher (`app/lib/sandbox/memoryStorage.ts`).
- Themefarben kommen als Tokens aus haex-ui; bestehende SVG-Darstellung (`ParabolaExplorer`) färbt über Tailwind-Rollen wie `stroke-chart-1` und `fill-muted-foreground`, ohne Farbliterale. Die Tokens stehen als `oklch(...)` (`theme.css` in haex-ui).
- Bewegung: Dauer und Easing als Tokens in `motion.css`, abschaltbar über Einstellung und `prefers-reduced-motion`; die Entscheidung trifft `motionAllowed` (`app/lib/motion/useMotion.ts`).
- Berechnungen liegen schon als reine Funktionen mit Tests vor (`app/lib/parabola/model.ts`, `plot.ts`). Das Muster "Modell rein, Darstellung dünn" ist im Projekt etabliert.
- WCAG 2.2: 2.2.2 "Pause, Stop, Hide" (Stufe A) verlangt für automatisch startende Bewegung über fünf Sekunden einen Mechanismus zum Anhalten; 2.3.3 "Animation from Interactions" (Stufe AAA) verlangt, dass durch Interaktion ausgelöste Bewegung abschaltbar ist. Der Plan (Regler, Endzustand, Abschaltbarkeit) erfüllt beides.

## 2. Was die Webplattform nativ kann (Prüfpunkt 1)

**Beleg (MDN-Kompatibilitätsdaten, Safari-Version des Erstauftretens):**

| Merkmal | Safari | Bemerkung |
|---|---|---|
| `Element.animate()`, `Animation.currentTime` (Scrubbing) | 13.1 | in Chrome 75, Firefox 48; Baseline "widely available" laut MDN |
| `offset-path` | 15.4 | Funktion `path()` und `ray()` ab 16, `url()` ab 17, Basisformen (`circle()` usw.) ab 18 |
| `offset-distance`, `offset-rotate` | 16 | |
| `translate`, `rotate`, `scale` als eigene Eigenschaften | 14.1 | |
| `@property` (animierbare CSS-Variablen) | 16.4 | |
| CSS-Eigenschaft `d` (Pfadform per CSS animieren, Morphing) | **nein** | in Chrome 52, Firefox 97, **nicht in Safari** |
| `animation-timeline` (scrollgesteuert) | 26 | für Zeitregler nicht nötig |
| SMIL (`<animate>`, `setCurrentTime`) | 3 bis 3.1 | seit langem überall, Scrubbing per `setCurrentTime` |
| `OffscreenCanvas` | 16.4 | |

- **Linux:** Tauri nennt für WebKitGTK 2.36 die WebKit-Version 614 (Ubuntu 22.04) und sagt selbst, genaue Angaben je Distribution seien "very hard to compile". macOS: WKWebView der Systemversion; Windows: WebView2 (Chromium, wird aktualisiert). **Einschätzung:** als Mindestziel Safari 16 annehmen. Dann sind `offset-path: path()` und WAAPI sicher, die CSS-Eigenschaft `d` und `offset-path: url()` sind es nicht.
- **Einschätzung zur Reichweite:**
  - **A (Formelszenen):** Reicht ohne Bibliothek. Jede Darstellung ist eine Funktion von t. Der Schieberegler setzt t, die Szene rendert neu. Kein Pfad-Entlang-Bewegen im Browser nötig, die Position kommt aus der Formel.
  - **B (Prozesse):** Schrittfolge und Einblenden reichen. Morphing (Zellteilung, Pflanzenzelle) geht in Safari nicht über CSS `d`; es geht aber über eigene Interpolation der Pfadzahlen, wenn beide Formen dieselbe Knotenstruktur haben (so zu zeichnen). Das ist reine Zahlenrechnung und ohne Browser testbar. Für Formen mit unterschiedlicher Knotenzahl gibt es Bibliotheken: `flubber` (MIT, letzte Version 0.4.2 von 2018-03) und `d3-interpolate-path` (BSD-3-Clause, 2.3.0 von 2022-08); beide nicht in WebKit geprüft, `flubber` wirkt ungepflegt (Einschätzung aus dem Releasedatum).
  - **C (Figuren):** Posenwechsel per CSS-Transform (Gelenke als Gruppen) geht. Aufwendige Charakteranimation (Gesicht, Mischen von Bewegungen) ist handgemacht mühsam; hier liegt die Grenze des nativen Weges.
  - Eigenes Zeitmodell (Uhr mit t) statt WAAPI als Kern: WAAPI ist an Elemente gebunden und schwer ohne Browser zu testen; ein eigener Takt über `requestAnimationFrame` (im Projekt ist `@vueuse/core` schon vorhanden) liefert die Zeit, die reine Funktion die Positionen.

## 3. Vergleich der Laufzeit-Kandidaten (Prüfpunkte 2 bis 5)

Eignung für A bis D: ++ gut, + brauchbar, o nur mit Aufwand, - unpassend, bezogen auf Merlins Randbedingungen. Das ist Einschätzung.

| Kandidat | Lizenz (Beleg) | gzip | Offline / Frame / WebKit | Theme | Scrubbing, Endzustand | Testbarkeit | Eignung A / B / C / D |
|---|---|---|---|---|---|---|---|
| **Eigener Kern** (Vue, SVG, reine Funktionen, Uhr) | eigener Code | nicht gemessen (Code, keine Bibliothek) | kein WASM, kein Worker, keine `eval`; ohne Netz | Tailwind-Rollen und `currentColor` direkt | t ist Zustand: Regler, Schritte, Endzustand trivial | Positionen zum Zeitpunkt t sind reine Funktionen, Vitest ohne Browser | ++ / + / o / ++ |
| **WAAPI/CSS** (Ergänzung) | Webstandard | 0 | siehe Abschnitt 2 | CSS-Variablen | `currentTime` setzbar | nur im Browser | für kleine Übergänge |
| **GSAP 3.15.1** (2026-11-04) | proprietär, "Standard 'no charge' license" (Webflow), nicht OSI; wirksam ab 30.04.2025, geändert 30.05.2025 | Kern 28,4 kB; MorphSVG 9,6; MotionPath 9,7; DrawSVG 2,2 | keine `eval`, kein WASM; kein Befund zu WebKit-Problemen, nicht getestet | Farben als Strings, Brücke nötig | Timeline mit `progress()`; MorphSVG morpht Pfade mit unterschiedlicher Knotenzahl | Zustand liegt im Element, nicht in reiner Funktion | + / ++ / + / o |
| **Motion 15.0.3** (2026-12-15) und motion-v 2.14.1 (Vue) | MIT | Dokumentation: Mini 3,3 kB (nur WAAPI), Hybrid 23 kB; Gesamtbündel von mir gemessen 72 kB | WAAPI-Pfad ohne WASM | wie WAAPI | `animation.time` lesen und setzen, Sequenzen | wie WAAPI | + / + / + / o |
| **anime.js 5.1.0** (2026-12-16) | MIT (Julian Garnier, 2025) | Gesamtbündel 45,5 kB (modular nutzbar, einzelne Module nicht gemessen) | kein `eval`, kein WASM | Strings | Timeline mit `seek()`; Hilfen zu `morphTo`, `createMotionPath` in der Navigation, nicht einzeln geprüft | wie GSAP | + / + / + / o |
| **Rive** (Laufzeit 2.60.0, 2026-12-14) | Laufzeit MIT; Editor proprietär; **Free-Exporte spielen einen Rive-Splash** | `canvas-lite`: WASM 385 kB + JS 132 kB; `canvas`: WASM 1.008 kB + JS 166 kB | **WASM nötig**; die Standardeinstellung lädt es von unpkg bzw. jsDelivr, muss selbst gehostet werden (`setWasmUrl`); Verhalten in der Vault-Frame ungeprüft | Farben nur über im Editor angelegte Data-Binding-Eigenschaft (32-Bit-ARGB), Tokens sind `oklch` und brauchen Umrechnung | State Machines eingebaut; freies Scrubbing nicht belegt | Zustand im binären `.riv`, nicht aus Formel | - / + / ++ / o |
| **Lottie** `lottie-web` 5.13.0 (2025-05-21) | MIT | 46 kB (`light`) bis 76 kB (voll, enthält `eval`) | JS ohne WASM; `light` ohne `eval` | Farben nur per Nachbearbeitung der JSON | Wiedergabe, Frames steuerbar; kein Zustand aus Formel | keine reine Funktion | - / + / + / o |
| **dotLottie** `dotlottie-web` 0.84.0 (2026-12-15) | MIT | JS 32 kB + WASM 492 kB | **WASM**; Standard lädt von jsDelivr bzw. unpkg, `setWasmUrl` vorhanden; optional Worker mit `OffscreenCanvas` | Themes und Slots für Farben zur Laufzeit; Umrechnung `oklch` nötig | `setFrame` im Code vorhanden (nicht in Dokumentation belegt) | wie Lottie | - / + / + / o |
| **matter.js 0.20.0** | MIT | 25,8 kB | rein JS | | Engine ist zeitschrittbasiert: Zurückspulen heißt neu berechnen | nicht gleich der Formel, Rundung hängt vom Schritt ab | Wurf: unnötig; **letztes Release 2024-06-23** |
| **planck.js 1.5.1** (2026-10-12) | MIT | 54,8 kB | rein JS | | wie matter | wie matter | nur für Stoß- und Vielkörperversuche |
| **MapLibre GL JS 6.22.0** (2026-12-10) | BSD-3-Clause | Hauptdatei 305 kB + Worker 150 kB (CSS nicht gemessen) | WebGL; laut Dokumentation in einer Frame mit undurchsichtiger Herkunft zusätzlich `data:` in `worker-src` nötig; Kacheln, Schriften und Stile müssten mitgeliefert werden | Stil-JSON | Kamera, kein Zeitmodell | | - / - / - / o (Karte) |
| **d3-geo 3.1.2** + `world-atlas` 2.0.2 (TopoJSON, Natural Earth) | ISC; Daten gemeinfrei | d3-geo 13 kB; Länder 110m 38 kB, 50m 230 kB | reines SVG, kein WebGL | `fill`/`stroke` per Klasse | Zeit ist ein Parameter | Projektion ist reine Funktion | Karte: ++ |
| **Theatre.js** (`@theatre/core` 0.7.2, 2024-05) | Core Apache-2.0, **Studio AGPL-3.0** | nicht gemessen | | | Keyframe-Editor | | nicht weiter geprüft |

**Belege zu Lizenzlage der Zeitleisten-Bibliotheken (Prüfpunkt 2):**

- **GSAP:** Die Preisseite sagt, die gesamte Bibliothek sei kostenlos, ausdrücklich mit DrawSVG, MorphSVG, MotionPath. Die Lizenz ("Standard 'no charge' license", Webflow) erlaubt Nutzung auf Websites, Web-Apps und digitalen Oberflächen auch kommerziell. Untersagt ist u. a. Nutzung, die Webflows visuelle Animationswerkzeuge nachbildet (zustimmungspflichtig), und Reverse Engineering dafür. **Die Lizenzseite sagt nichts** zu Weitergabe, Einbettung in verkaufte Apps oder öffentlichen Repositories. Ich habe im Repository `greensock/GSAP` keine `LICENSE`-Datei am erwarteten Pfad gefunden (404). GSAP ist nicht Open Source; die Lizenz gehört Webflow und kann sich ändern (Veraltungsrisiko). Siehe Abschnitt 12.
- **Motion** (MIT, Motion B.V.) und **anime.js** (MIT) sind lizenzseitig unproblematisch. Beide haben innerhalb weniger Jahre neue Hauptversionen (Motion 15, anime.js 5); **Einschätzung:** Versionssprünge deuten auf schwankende Schnittstellen hin, was für ein Paket, das Jahre halten soll, ein Wartungsrisiko ist.
- **Rive-Preise (Veraltungsrisiko, Seite vom 2026-12-08):** Free 0 $, 3 Dateien, Exporte mit Splash. Cadet 9 $ je Sitz und Monat (jährliche Zahlung; 17 $ bei monatlicher Zahlung laut Sekundärquelle (S)), höchstens 3 Sitze, ohne Splash. Rive änderte den Free-Plan laut Sekundärquelle am 2025-10-20 (S). Die Runtimes sind laut Preisseite MIT ohne Gebühren. Der Editor läuft im Browser oder als Desktop-App; Linux ist in der Dokumentation unklar (Dokumentation nennt macOS und Windows, Werbeseiten zusätzlich Linux). `.riv` ist ein auf die Laufzeit optimiertes Binärformat; bearbeitbar ist nur die Sicherung `.rev`.
- **Lottie-Erstellung:** After Effects ist nicht zwingend. Lottie Creator (LottieFiles): kostenlos, Export in der Gratisstufe laut Sekundärquellen auf fünf Animationen beschränkt (S), kostenpflichtige Pläne ab 19,99 $ (S). Freie Alternative: **Glaxnimate** (GPL-3.0 laut KDE-Seite; liest und schreibt Lottie und SVG laut Sekundärquellen (S); Version 0.6.0 laut nixpkgs). Das Ausgabeformat ist JSON ohne Bezug zur Formel.
- **GeoGebra und Desmos** (Vergleich, nicht als Baustein): GeoGebra erlaubt Nutzung nur nicht kommerziell, für kommerziellen Zweck "requires a special license"; der Quelltext steht unter EUPL 1.2, die Nutzung im Produkt bleibt aber nicht kommerziell begrenzt. Desmos-API: kommerzielle Nutzung ist laut Desmos-Hilfe kostenpflichtig (ab 100 $ im Monat, (S) für Einzelwerte); Selbsthosting und Offline-Betrieb nur im Enterprise-Tarif (S). Beide scheiden für Offline und Verkauf aus.

## 4. Physik: Formel oder Engine (Prüfpunkt 4)

**Einschätzung:** Für Schulphysik der Sekundarstufe I und II reicht fast durchweg die geschlossene Formel oder ein kleiner Integrator in reiner Funktion.

| Versuch | Berechnung ohne Engine |
|---|---|
| Wurf (schräg, mit Starthöhe) | x(t) = v0 cos(α) t, y(t) = h0 + v0 sin(α) t - g t²/2; Bahn ist eine Parabel, direkt im Bezug zur Merlin-Einheit "quadratische Funktionen" |
| Feder (harmonisch) | x(t) = A cos(ω t + φ) |
| Pendel | kleiner Winkel geschlossen; großer Winkel mit einem Integrator (z. B. Runge-Kutta 4) als reine Funktion, deterministisch |
| Stromkreis | Ohm und Kirchhoff, Lösung eines kleinen Gleichungssystems |
| Optik | Brechungsgesetz, Linsengleichung, Strahlen als Geraden |

Eine Engine (matter.js, planck.js) braucht man **nur**, wenn der Schüler frei bauen oder viele Körper stoßen lassen soll (Sandbox). Dann gilt: Rückwärtsscrubben bedeutet Neuberechnung ab Start, das Ergebnis hängt vom Zeitschritt ab, und es gibt keine Formel, gegen die man prüfen kann. matter.js hat seit Juni 2024 kein Release (Beleg: npm), planck.js (Box2D-Portierung) ist aktiv. **Empfehlung:** Engine zurückstellen; erst bei einem konkreten Sandbox-Versuch prüfen.

## 5. Karten für Geschichte (Prüfpunkt 5)

- **Beleg:** Natural Earth ist laut Nutzungsbedingungen gemeinfrei ("in the public domain"), ohne Namensnennungspflicht, auch kommerziell. `world-atlas` (ISC) liefert Natural Earth 4.1.0 als TopoJSON (Länder 110m: 38 kB gzip, 50m: 230 kB gzip, Stand der Veröffentlichung 2019).
- **Beleg:** Historische Grenzen liefert das Projekt `aourednik/historical-basemaps` (GeoJSON, **Lizenz GPL-3.0**, Karten u. a. für 1492, 1880, 1938; mit Feld `BORDERPRECISION` 1 bis 3; Projekt warnt, es sei in Arbeit und für wissenschaftliche Nutzung gegenzuprüfen). Ob die GPL für Daten in einer verkauften App Pflichten auslöst, ist unklar (Abschnitt 12).
- **Einschätzung:** Für Wege, Grenzen und Zeitachse reicht **SVG mit d3-geo** (Projektion als reine Funktion), eigene Pfade für Routen und eigene, vereinfachte Grenzpolygone je Epoche, gezeichnet nach Quellen. Die Zeit ist dann der Parameter t (Jahr). MapLibre bringt Kacheln, Schriften, Stile und WebGL mit und kostet rund 455 kB gzip allein für den Code; für Schulgeschichte mit wenigen Kartenausschnitten nicht verhältnismäßig. Fachlich ist bei historischen Grenzen die Genauigkeit das Problem, nicht die Technik.

## 6. Erstellung von Illustrationen und Figuren (Prüfpunkt 6)

| Werkzeug | Lizenz (Beleg) | Ausgabe | Eignung |
|---|---|---|---|
| **Inkscape** 1.4.4 (nixpkgs) | GPL (GitLab-Seite), nixpkgs: GPL-3.0-or-later | SVG nativ | Hauptwerkzeug für D und die Figur in C; über Nix verfügbar (Version 1.4.4 im lokalen nixpkgs); Ausgabe unterliegt nicht der Programmlizenz (**Einschätzung**, übliche Lesart der GPL; Inkscape-Seite war nicht abrufbar, 403) |
| **Penpot** | MPL-2.0, selbst hostbar | SVG | Browser-Werkzeug, für Teamarbeit denkbar; Desktop/Offline nicht belegt |
| **Blender** 5.3.1 (nixpkgs) | GPL (v2 oder später laut Sekundärquelle) | Bilder, Video; Grease Pencil als **SVG** (Menü *Export ‣ Grease Pencil as SVG*, auch Einzelbilder oder Animation, Blender-5.3-Handbuch) | gut für Entwurf von Posen und Standbildern. Laut Blenders "GPL for artists" gehört die Ausgabe dem Nutzer. Fallstricke: SVG-Export nur aus der Ansicht, Striche abgetastet (viele Knoten), Ergebnis braucht Nachbearbeitung |
| **Glaxnimate** 0.6.0 | GPL-3.0 | Lottie, SVG | nur falls Lottie nötig wird |
| **Rive-Editor** | proprietär, Konto | `.riv` | nur falls Rive gewählt wird |
| **KI-Entwürfe (Higgsfield u. ä.)** | Nutzungsbedingungen, siehe unten | Bild und Video | nur Entwurf und Vorlage zum Nachzeichnen |

**KI-Entwürfe, soweit öffentlich belegt (Veraltungsrisiko hoch):**

- **Higgsfield, Nutzungsbedingungen (Stand 2026-12-16):** Higgsfield beansprucht kein Eigentum an Ein- und Ausgaben und schränkt die kommerzielle Nutzung der Ausgaben nicht ein (4.4). Gleichzeitig räumt der Nutzer Higgsfield Rechte ein, auch zum Training der eigenen Modelle (4.4); Ausgaben können "nicht einzigartig für alle Nutzer" sein; Higgsfield darf maschinenlesbare Wasserzeichen einbetten (6.4); Ausgaben dürfen nicht zum Training konkurrierender Modelle dienen (5.2); die Bedingungen ändern sich ohne gesonderte Mitteilung (19.6). Das Hilfezentrum sagt, die Rechte hingen nicht am Tarif; die **Preisseite** führt laut Sekundärquelle (S) im Vergleich kommerzielle Nutzung bei Free als "nicht enthalten". Widerspruch, ungeklärt. Free-Ausgaben tragen sichtbare Wasserzeichen (S).
- **Format:** Die öffentlichen Seiten beschreiben Bild- und Videoausgabe; **ein Vektorformat habe ich nicht gefunden** (Aussage zur Abwesenheit, keine Gewähr). Pixel- und Videoausgaben sind weder themefähig noch scrubbar und eher groß.
- **Stilkonsistenz** über viele Bilder: dazu habe ich keine belastbare Quelle gefunden. **Einschätzung:** Konsistenz erreicht man über eine festgelegte Vorlage (Figurenblatt, Farbpalette aus Tokens) und Nachzeichnen in Inkscape, nicht über wiederholtes Erzeugen.
- **Urheberrecht an KI-Ausgaben (nur US-Recht belegt):** Das US Copyright Office (Teil 2, 29.01.2025) kommt zu dem Schluss, reine KI-Ausgabe sei nicht schutzfähig, "prompts do not alone provide sufficient control", Schutz entstehe für menschliche Beiträge, kreative Auswahl und Änderungen. Deutsches und EU-Recht habe ich nicht geprüft. Konsequenz (Einschätzung): Was nur erzeugt und nicht überarbeitet wird, kann das Projekt womöglich nicht schützen; das spricht für Nachzeichnen.

## 7. Quellen freier Illustrationen (Prüfpunkt 7)

| Quelle | Lizenz (Beleg) | Pflichten | Brauchbar für | Hinweis |
|---|---|---|---|---|
| **Bioicons** | je Icon: CC0, MIT, CC BY, CC BY-SA, BSD (3.0 und 4.0 Varianten) | je nach Icon; Autor und Lizenz stehen am Icon | Biologie, Chemie, Laborgeräte (2.829 Icons laut Seite, SVG) | nur Icons mit CC0, MIT, BSD, CC BY übernehmen |
| **Servier Medical Art** | CC BY 4.0 (laut Sekundärquelle (S) mit Bezug auf die Nutzungsbedingungen); Seite verbietet automatisiertes Herunterladen | Namensnennung, Lizenzlink, Änderungshinweis | Medizin, Anatomie | Nutzungsbedingungen-URL lieferte 404; am Original prüfen |
| **PhyloPic** | je Bild: CC0, Public Domain Mark, CC BY 3.0/4.0, CC BY-SA 3.0, CC BY-NC 3.0, CC BY-NC-SA 3.0 | je Bild; Nennung an PhyloPic selbst nie nötig | Tiersilhouetten | NC und SA-Bilder ausschließen; Filter "kein ShareAlike" |
| **Openclipart** | CC0 | keine | einfache Clipart-Formen | Qualität und Stil uneinheitlich; Hinweis auf `pd_issue` bei zweifelhafter Herkunft |
| **Wikimedia Commons** | je Datei, meist CC BY, CC BY-SA, GFDL oder gemeinfrei | je Datei; Urheber nennen; Persönlichkeitsrechte beachten | Tiere, Pflanzen, historische Karten und Bilder | jede Datei einzeln prüfen; die Seite sagt, Wikimedia gebe keine Gewähr |
| **OpenMoji** | CC BY-SA 4.0 | Nennung, **Weitergabe abgewandelter Grafiken unter gleicher Lizenz** | Symbole, Emoji-Stil | Share-Alike-Reichweite unklar |
| **Twemoji** (Grafiken) | CC BY 4.0, Code MIT | Nennung (README oder About genügt laut Projekt) | Symbole | Stil ist Emoji, nicht Lehrbuch |
| **Noun Project** | kostenlos CC BY 3.0 mit Nennung; kostenpflichtig lizenzfrei ohne Nennung (S) | siehe Abschnitt 12 | Symbole | Weitergabe von Rohdateien in einem öffentlichen Repository: Lizenztext nicht gelesen |

**Einschätzung (Richtlinie, Vorschlag):** Aufnehmen nur CC0, Public Domain, MIT/ISC/BSD und CC BY; **CC BY-SA und alle NC-Varianten ausschließen** (Share-Alike und öffentliches Repository plus mögliche Weitergabe vertragen sich schlecht, NC schließt Verkauf aus). Jede Grafik trägt Quelle, Autor, Lizenz, Abrufdatum im Manifest; die App zeigt eine Quellenübersicht (Namensnennung).

**Stilfrage:** Zusammengesammelte Grafiken sehen verschieden aus (Strichstärke, Perspektive, Farbigkeit). **Einschätzung:** Fremde Vorlagen dienen als Vorlage zum Nachzeichnen und werden auf Projektstil gebracht (Strichstärke, Palette aus Tokens), statt unverändert zu übernehmen. Das kostet Zeit; hier liegt der größte Aufwand des Gesamtsystems, nicht beim Code.

## 8. SVG-Pipeline (Prüfpunkt 8)

- **SVGO 4.1.0** (MIT, 2026-08-24; in nixpkgs 4.1.0): Die Standardvoreinstellung `preset-default` umfasst u. a. `cleanupIds`, `convertColors`, `removeUnknownsAndDefaults`, `removeHiddenElems`, `collapseGroups`, `mergePaths`, `removeDesc`. Einzelne Plugins lassen sich in `overrides` abschalten. `removeViewBox` ist nicht in der Voreinstellung (laut Dokumentation); die Plugin-Option `convertColors.currentColor` ersetzt Farben durch `currentColor`.
- **Fallstricke (Einschätzung, aus der Plugin-Liste abgeleitet, nicht einzeln getestet):**
  - `cleanupIds` benennt oder entfernt IDs, auf die Szenencode oder CSS zugreift: **für Szenen-SVG abschalten** oder gezielt IDs schützen. Mehrere SVG im selben Dokument vertragen kollidierende IDs nicht; dafür `prefixIds` (nicht geprüft).
  - `removeDesc` entfernt `<desc>`: **gewollte Beschreibungen gehen verloren**, also abschalten oder Beschreibung aus dem Manifest statt aus dem SVG nehmen.
  - `removeHiddenElems`, `collapseGroups`, `mergePaths` können Gelenkgruppen und Pfade zerstören, die animiert werden sollen: Figuren und Szenen-Akteure nicht oder nur mit angepasstem Profil optimieren; reine Symbole (D) mit vollem Profil.
  - `convertColors.currentColor` allein macht Grafiken einfarbig; mehrfarbige Symbole brauchen Rollen.
- **Konvention themefähiger SVG (Vorschlag):** Keine Farbliterale im Quelltext (außer Illustrationen mit bewusst fester Farbe, im Manifest als "feste Farben" gekennzeichnet). Linien und Flächen tragen Klassen, die auf Tailwind-Rollen oder CSS-Variablen abbilden (`stroke-chart-1`, `fill-muted-foreground`, `currentColor`). Inline einbetten statt `<img>`, weil nur Inline-SVG die CSS-Variablen der Seite erbt. Je SVG ein `viewBox`, keine festen Breiten. `role="img"` plus `<title>`/`aria-labelledby` oder Beschreibung aus dem Manifest.
- **Symbol-Bibliothek mit Metadaten (Vorschlag):** je Symbol: `id`, Name, Fachbereich, SVG-Datei, Quelle (URL), Autor, Lizenz (SPDX oder CC-Kürzel), Abrufdatum, Änderungen, Alternativtext (de/en), feste Farben ja/nein, Prüfstand. Eine Prüfung in CI lehnt Symbole ohne Lizenz oder mit Lizenz außerhalb der Liste ab und baut die Quellenübersicht daraus.

## 9. Muster in bestehender Praxis (Prüfpunkt 9)

**Belege:**

- **PhET:** Die Seite "HTML Licensing" nennt für den **historischen Bestand** (Veröffentlichung vor 2026-03-29) CC BY 4.0 (frei, auch kommerziell, mit Namensnennung); für nach dem 2026-03-29 veröffentlichte Simulationen gilt dieses Abkommen ausdrücklich nicht. Dass diese jetzt CC BY-NC 4.0 tragen, belegt nur eine Sekundärquelle (ein GitHub-Pull-Request, der die Seite zitiert) (S); die aktuelle Lizenzseite lädt ihren Inhalt per JavaScript und war für mich nicht auslesbar. Der Quelltext der Simulationen steht laut Sekundärquellen unter GPL-3.0, gemeinsame Bibliotheken unter MIT (S). **Konsequenz:** Ideen und Bedienmuster sind frei verwendbar; Code und Grafiken nicht übernehmen.
- **Explorable Explanations** (Bret Victor, 2011-03-10): Leser sollen Annahmen des Autors ändern und die Folgen sehen; Beispiele zum Ausprobieren; Erkundung in die Erklärung eingebaut, nicht als getrennte Spielwiese. Passt zu Merlins Vorhersage-Muster im `ParabolaExplorer`.
- **Distill** ist seit 2021-07-02 pausiert (Hiatus-Mitteilung); die Seite nennt keine Lizenz.
- **Brilliant, GeoGebra, Desmos:** Interna der Szenenarchitektur sind nicht öffentlich belegt; GeoGebra und Desmos sind in Abschnitt 3 behandelt (nicht offline, nicht frei verkaufbar).

**Einschätzung (übertragbare Architekturidee):** Allen Lösungen gemeinsam ist, dass eine Szene aus einem **Modell** (Zustand als Funktion von Parametern und Zeit), einer **Darstellung** dieses Zustands und einer **einheitlichen Steuerung** besteht; die Fächer unterscheiden sich im Modell und den Symbolen, nicht im Player. Einen dokumentierten gemeinsamen Szenenvertrag bei den untersuchten Produkten habe ich nicht gefunden; der Vorschlag in Abschnitt 11 ist meine Ableitung.

## 10. Empfehlung: eine Kombination (Einschätzung, begründet)

**Leitidee: Zustand ist eine reine Funktion der Zeit. Alles andere hängt daran.** So ist Scrubben, Wiederholen, Schrittfolge, Endzustand ohne Bewegung und Test ohne Browser ein und derselbe Mechanismus, und kein Fach braucht eine eigene Zeitleiste.

| Schicht | Aufgabe | Werkzeug | Zuerst oder später |
|---|---|---|---|
| 1 Modell | Zustand zum Zeitpunkt t aus Formeln (A), Schrittfolge und Keyframes als Daten (B, C), Projektion und Zeit der Karte (C) | reine TypeScript-Funktionen, Vitest; Integratoren für Sonderfälle | **zuerst** (Wurf-Szene) |
| 2 Uhr und Steuerung | ein Player: Abspielen, Wiederholen, Regler, Schritt vor und zurück, Tempo; Endzustand bei abgeschalteter Bewegung (`motionAllowed`); Tastaturbedienung; Live-Ansage der Schritte | eine Vue-Komponente und ein Composable, `@vueuse/core` | **zuerst** |
| 3 Darstellung | Bühne mit Koordinaten, Akteure, Beschriftungen, Hotspots als Inline-SVG; Farben aus Rollen | Vue plus SVG; Kartenbühne mit `d3-geo` | zuerst (A), danach B, Karte |
| 4 Übergänge | kleine Zustandswechsel (Pose, Einblenden) | CSS-Transitions mit Bewegungs-Tokens; WAAPI nur wo nötig | mit Figur |
| 5 Morphing | Formänderung (Zellteilung) | eigene Interpolation bei gleicher Knotenstruktur; bei Bedarf eine geprüfte Bibliothek | mit erster Prozessszene |
| 6 Inhalte | Symbole, Figuren, Karten, Beschriftung | Inkscape, SVGO mit eigenem Profil, Manifest mit Lizenz, CI-Prüfung | parallel, früh |
| Zurückgestellt | Rive, Lottie/dotLottie, GSAP, Physik-Engine, MapLibre | nach Bedarf nach Prüfung | nach den Spikes unten |

**Begründung:**
- Der Kern hat keine Laufzeitabhängigkeit, keine Lizenzfrage, keine WASM- oder CSP-Frage, ist themefähig wie das bestehende `ParabolaExplorer` und erfüllt die harte Anforderung "aus der Formel, ohne Browser testbar", die keine der fertigen Bibliotheken von sich aus erfüllt.
- GSAP wäre bei Morphing und Zeitleisten technisch am stärksten (MorphSVG, Timelines), aber die Lizenz ist proprietär, nennt Weitergabe nicht und liegt bei Webflow (Abschnitt 12). Für den Kern der falsche Anker; als später ersetzbares Detail nur nach Klärung.
- Rive und Lottie lösen Kategorie C (Figuren mit Mimik), aber: WASM in der Vault-Frame ungeprüft, 0,5 bis 1,2 MB gzip, Farbtheming nur über Brücke und Umrechnung von `oklch`, bei Rive ein Konto, ein proprietärer Editor, Binärdateien und ohne Bezahltarif ein Splash. Für Formelszenen (A) unbrauchbar, weil der Zustand nicht aus der Formel kommt.
- Eine Engine ist nur für Sandbox-Versuche gerechtfertigt (Abschnitt 4).
- Karten: SVG reicht für Wege und Grenzen; die Schwierigkeit sind Inhalt und Lizenz der Grenzdaten, nicht die Technik.

**Spikes vor jeder Festlegung auf Rive, Lottie oder GSAP (Vorschlag):**
1. WASM-Datei laden und starten **in der echten Vault-Frame** (undurchsichtige Herkunft; das SDK nennt `'wasm-unsafe-eval'` für seine eigenen WASM-Module, ob die Frame es erlaubt, ist hier ungeprüft).
2. Die gleiche Szene unter WebKitGTK (Ubuntu 22.04 mit 2.36 als Untergrenze), WKWebView und WebView2 ansehen.
3. Eine Pose-Figur als SVG-Puppe (Gruppen) gegen dieselbe Figur in Rive vergleichen: Aufwand, Größe, Theme, Lizenzbedingungen.

**Reihenfolge:** (1) Szenenvertrag, Uhr, Player, erste Szene "Wurf wird Parabel". (2) Symbol-Manifest, Lint für Lizenz und Alternativtext, SVGO-Profil. (3) Prozessszene mit Schrittfolge (Verdunstung) und eigenem Morphing (Zellteilung). (4) Karte mit Weg und Zeitregler. (5) Figur Merlin als SVG-Puppe; Entscheidung zu Rive nach Spike. (6) Physikszenen aus Formeln (Pendel, Feder, Stromkreis).

## 11. Vorschlag für einen gemeinsamen Szenenvertrag (Felder, kein Code)

Eine Szene ist ein Datensatz plus ein Modell. Zeit ist allgemein: Sekunden (Physik), Jahr (Geschichte) oder Schrittnummer (Prozess).

| Feld | Inhalt |
|---|---|
| `id`, `version`, `kind` | Kennung, Version, Art: `simulation`, `process`, `narrative`, `illustration` (entspricht A bis D) |
| `subject`, `curriculumRef` | Fach, Verweis auf Lehrplan-Lernziel (wie in Teil B Abschnitt "Datenmodell der Einheiten") |
| `purpose` | **Pflicht:** fachliche Funktion der Bewegung in einem Satz (setzt FR-004 durch; ohne Funktion keine Animation) |
| `params` | Liste: Name, Einheit, Bereich, Schritt, Standard, Beschriftung; vom Schüler steuerbar ja/nein |
| `model` | Verweis auf die reine Funktion `Zustand(params, t)`; bei Prozessen eine Liste von Schritten mit je einem Zustand |
| `time` | Domäne (Start, Ende, Einheit), Dauer der Standardwiedergabe, Tempostufen |
| `steps` | optional: Schritte mit Name, Zeitspanne oder Zeitpunkt, Merktext (für Schrittfolge und Live-Ansage) |
| `endState` | Zeitpunkt `t*`, der als Standbild gezeigt wird, wenn Bewegung aus ist; muss die Aussage der Szene tragen |
| `stage` | Koordinatensystem (Weltkoordinaten auf `viewBox`), Ebenen, Achsen oder Kartenprojektion |
| `actors` | Liste: `id`, Symbolverweis, Abbildung von Zustand auf Position, Drehung, Sichtbarkeit; Rolle für Farbe (Token-Name, kein Literal) |
| `annotations` | Beschriftungen und Hotspots: Position in Weltkoordinaten, Textschlüssel, ab wann sichtbar |
| `controls` | festgelegt vom Player: Abspielen, Pause, Wiederholen, Regler, Schritt zurück, Schritt vor, Tempo; Tastenbelegung einheitlich |
| `a11y` | Kurzbeschreibung (Textalternative), ausführliche Beschreibung, Text je Schritt, optional Werte-Tabelle zum gewählten t |
| `tests` | Stützpunkte: Parameter, t, erwarteter Zustand (aus der Formel hergeleitet; Grundlage der Vitest-Tests) |
| `provenance` | Quellen, Lizenzen, Autoren der verwendeten Symbole; Prüfstand durch einen Menschen |
| `i18n` | alle Texte als Schlüssel (de, en) |

Beispiel Wurf (nur zur Illustration der Felder): Parameter Abwurfgeschwindigkeit, Winkel, Starthöhe; Zustand: Ort des Balls und Spur der bisherigen Bahn; Endzustand: Aufprall mit fertig gezeichneter Parabel; Test: x(t), y(t) aus den Formeln aus Abschnitt 4 an drei Zeitpunkten.

## 12. Offene Lizenzfragen, die ein Mensch klären muss

1. **GSAP:** Erlaubt die "Standard 'no charge' license" die Weitergabe in einer verkauften oder weitergegebenen App und die Abhängigkeit in einem öffentlichen Repository? Die Lizenzseite schweigt dazu; der Volltext und eine Rückfrage bei Webflow stehen aus. Solange offen, GSAP nicht einbauen.
2. **Rive:** Brauchbar nur mit Bezahlplan (Cadet) wegen des Splash; Nutzungsbedingungen des Editors für verkaufte Produkte, Konto-Pflicht und Aufbewahrung der `.rev`-Quelle (Binärdatei im Repository) sind nicht geprüft.
3. **Share-Alike** (CC BY-SA bei OpenMoji, Bioicons und Wikimedia-Dateien, PhyloPic): Greift die Pflicht auf die ganze Szene oder App durch oder nur auf die abgewandelte Grafik? Rechtsfrage; bis zur Klärung ausschließen.
4. **Noun Project und andere Bezahlquellen:** Erlaubt die Lizenz, die Datei in einem **öffentlichen** Repository abzulegen (Weitergabe der Rohdatei)? Lizenztext nicht gelesen.
5. **Historische Grenzdaten** (`historical-basemaps`, GPL-3.0): Wirkt die GPL auf eine App, die die Daten mitliefert? Alternativ eigene Grenzpolygone, gezeichnet nach dokumentierten Quellen, plus fachliche Prüfung gegen den Lehrplan.
6. **KI-erzeugte Bilder:** Rechte nach deutschem und EU-Recht; Widerspruch bei Higgsfield zwischen Nutzungsbedingungen (keine Tarifbindung) und Preisseite (kommerzielle Nutzung bei Free nicht enthalten); Bedingungen der von Higgsfield angebundenen Fremdmodelle (nicht belegt); Training mit eigenen Ausgaben; Wasserzeichen und Herkunftskennzeichnung. Und: **keine Fotos echter Kinder oder Personen hochladen.**
7. **Figur Merlin:** Die Sagenfigur ist frei, aber bekannte Filmfiguren sind geschützt. Ein Entwurf (auch ein KI-Entwurf) darf keiner geschützten Gestalt gleichen. Das prüft ein Mensch.
8. **PhET:** Ideen übernehmen ist frei; für Code oder Grafiken aus neueren PhET-Ständen sollte die aktuelle Lizenz (angeblich CC BY-NC 4.0) am Original bestätigt werden.
9. **Namensnennung:** Eine App-Seite "Quellen" mit allen Pflichtangaben; Wortlaut je Lizenz (CC BY 4.0, CC BY 3.0 für kostenlose Noun-Project-Icons) mit einem Juristen abstimmen.

## 13. Risiken

| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| Inhaltsaufwand (Zeichnen, Prüfen, Beschriften) übersteigt den Codeaufwand deutlich (Einschätzung) | Szenen kommen langsam | früh Symbolbibliothek, Nachzeichnen statt Neuerfinden, wenige Fächer zuerst |
| Stilbruch durch gemischte Quellen | uneinheitlicher Eindruck | Stilleitfaden, Rollen statt Farben, Nachzeichnen |
| WASM, Worker, `eval` in der Vault-Frame unklar | Rive und dotLottie laufen nicht | Kern ohne WASM; Spike vor Festlegung |
| Ältere WebKitGTK-Versionen (Safari 16 als Untergrenze) | `d`-Morphing und `offset-path: url()` fehlen | nur Funktionen aus der Tabelle in Abschnitt 2 nutzen; auf allen drei Webviews prüfen |
| Lizenzänderung einer Fremdkomponente (GSAP, PhET, Rive-Preise haben sich zuletzt geändert) | Nacharbeit, Rechtsrisiko | Kern ohne proprietäre Abhängigkeit; Abhängigkeiten über eine eigene Schnittstelle kapseln |
| Wartung (matter.js seit 2024-06 ohne Release; Motion 15 und anime.js 5 mit kurzer Versionsfolge) | Ausfall oder Umbau | nur nutzen, wo die Alternative teurer ist |
| Barrierefreiheit komplexer Szenen | Schüler ohne Sehen oder Maus ausgeschlossen | Beschreibung, Schrittliste und Werte-Tabelle als Textäquivalent, Regler per Tastatur, Prüfung gegen `purpose` |
| Geschichtliche und fachliche Richtigkeit der Karten und Figuren | falsche Inhalte | Prüfstand je Szene, Quellenangabe |
| Paketgröße durch Bilder | Tablet, Offline | SVG statt Pixelbild, Größenbudget je Szene |
| Dekorative Bewegung schleicht sich ein | Verstoß gegen FR-004 | Pflichtfeld `purpose`, Prüfregel wie in DESIGN.md vorgesehen (Lint- oder Testregel) |

## Wo ich nichts Belastbares fand

- Verhalten von WASM, Web Workern und `eval` in der **echten Vault-Frame**; nur das SDK-Hinweis auf `'wasm-unsafe-eval'` für eigene Module.
- Stilkonsistenz KI-erzeugter Bilder über viele Bilder; Vektorausgabe bei Higgsfield; Bedingungen der angebundenen Fremdmodelle.
- Szenenarchitektur von Brilliant; Tests mit Schülern zu diesem Szenenvertrag (er ist ein Vorschlag).
- Lizenztext von Noun Project (Weitergabe), Servier-Bedingungen im Original, aktuelle PhET-Lizenzseite im Original.
- GSAP-Zeitleisten (`progress()`) und anime.js-Zeitleisten (`seek()`) habe ich nicht in Funktion getestet, nur den Methodenhinweis in der Dokumentation und Beispielcode gesehen.
- Größe des eigenen Kerns und tatsächliche Größe nach Tree-Shaking: nicht gemessen.

## Quellen

Alle Abrufe am 2026-12-17. Preise und Versionen verändern sich schnell. Quellen mit (S) sind Sekundärquellen.

### Pakete und Versionen (npm-Registry, Tarballs eigenhändig gemessen)
- gsap, motion, motion-v, animejs, matter-js, planck, @rive-app/canvas(-lite), lottie-web, @lottiefiles/dotlottie-web, maplibre-gl, svgo, d3-geo, world-atlas, flubber, d3-interpolate-path, @theatre/core, @theatre/studio, jsxgraph: https://registry.npmjs.org/ (Feld `license`, `dist.tarball`, `time`)
- MDN Browser Compat Data 8.1.13: https://www.npmjs.com/package/@mdn/browser-compat-data
- MDN, Animation.currentTime: https://developer.mozilla.org/en-US/docs/Web/API/Animation/currentTime
- MDN, offset-path: https://developer.mozilla.org/en-US/docs/Web/CSS/offset-path
- Tauri, Webview-Versionen: https://v2.tauri.app/reference/webview-versions/
- WCAG 2.2, Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- WCAG 2.2, Animation from Interactions: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html

### Animation und Laufzeiten
- GSAP Standard License: https://gsap.com/community/standard-license/
- GSAP Preise: https://gsap.com/pricing/
- GSAP MorphSVG: https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/
- Motion, animate(): https://motion.dev/docs/animate
- Motion, Bundle-Größe: https://motion.dev/docs/react-reduce-bundle-size
- Motion Lizenz: https://github.com/motiondivision/motion/blob/main/LICENSE.md
- anime.js Lizenz: https://github.com/juliangarnier/anime/blob/master/LICENSE.md
- anime.js Timeline: https://animejs.com/documentation/timeline
- Rive Preise: https://rive.app/pricing
- Rive, Export für die Laufzeit: https://rive.app/docs/editor/exporting/exporting-for-runtime
- Rive, Web-Laufzeit: https://rive.app/docs/runtimes/web/web-js
- Rive, WASM vorladen und selbst hosten: https://rive.app/docs/runtimes/web/preloading-wasm
- Rive, Parameter (Data Binding, Farbe) (S, Suchauszug): https://rive.app/docs/runtimes/web/rive-parameters
- Rive, Laufzeit-Repository: https://github.com/rive-app/rive-wasm
- dotLottie-Web: https://github.com/LottieFiles/dotlottie-web
- Lottie Creator, Preise (S): https://www.exodeui.com/questions/is-lottiefiles-free/
- Glaxnimate (KDE): https://invent.kde.org/graphics/glaxnimate
- Glaxnimate, Funktionen (S): https://sourceforge.net/projects/glaxnimate/
- GeoGebra Lizenz: https://www.geogebra.org/license
- Desmos API (S): https://www.desmos.com/api-terms und https://help.desmos.com/hc/en-us/articles/49078363315725

### Karten
- Natural Earth, Nutzungsbedingungen: https://www.naturalearthdata.com/about/terms-of-use/
- world-atlas: https://github.com/topojson/world-atlas
- historical-basemaps: https://github.com/aourednik/historical-basemaps
- MapLibre GL JS Dokumentation (CSP): https://maplibre.org/maplibre-gl-js/docs/
- PMTiles: https://docs.protomaps.com/pmtiles/

### Erstellung und Quellen von Illustrationen
- Inkscape (GitLab): https://gitlab.com/inkscape/inkscape
- Penpot: https://github.com/penpot/penpot
- Blender 5.3 Handbuch, SVG und Grease Pencil: https://docs.blender.org/manual/en/latest/files/import_export/grease_pencil_svg.html
- Blender, GPL für Künstler: https://archive.blender.org/www/education-help/faq/gpl-for-artists/index.html
- Higgsfield, Nutzungsbedingungen: https://higgsfield.ai/terms
- Higgsfield, Eigentum und kommerzielle Nutzung: https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially
- Higgsfield, Preisseite und Wasserzeichen (S): https://www.neuralminute.com/tutorials/can-you-use-higgsfield-commercially/
- US Copyright Office, Copyright and Artificial Intelligence, Part 2: https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf
- Bioicons: https://bioicons.com/
- Servier Medical Art (S, Suchauszug aus den Nutzungsbedingungen): https://smart.servier.com/terms-of-use/
- PhyloPic, Nutzung der Bilder: https://www.phylopic.org/articles/image-usage
- Openclipart: https://openclipart.org/share
- Wikimedia Commons, Nachnutzung: https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- OpenMoji: https://openmoji.org/about/
- Twemoji: https://github.com/twitter/twemoji
- Noun Project, Lizenzen (S, Suchauszug): https://thenounproject.com/legal/

### SVG-Pipeline und Praxis
- SVGO, preset-default: https://svgo.dev/docs/preset-default/
- SVGO, convertColors: https://svgo.dev/docs/plugins/convertColors/
- PhET, historische HTML-Lizenz: https://phet.colorado.edu/en/licensing/html
- PhET, Lizenzwechsel nach 2026-03-29 (S): https://github.com/sethmgibson/faradays-electromagnetic-lab/pull/1
- Bret Victor, Explorable Explanations (2011): https://worrydream.com/ExplorableExplanations/
- Distill, Hiatus (2021-07-02): https://distill.pub/
