# Teil D: Werkzeuge und Lizenzen für Figur, Szenen und Laufzeit (offener Arbeitsablauf)

Stand: 17.12.2026

Siehe auch: [Visualisierung (Teil C)](03-visualisierung.md), besonders Abschnitte 3, 6, 10 und 12. Diese Datei prüft die dort offen gebliebenen Lizenzfragen (GSAP, Rive, Higgsfield) gegen die neuen Vorgaben des Auftraggebers und ergänzt freie Alternativen und die Frage nach WebAssembly (WASM) in der Vault-Frame.

## Zusammenfassung

- **GSAP: unter Vorgabe 1 ausgeschlossen.** Die Lizenz ist kostenlos auch für Verkauf und braucht kein Konto, aber sie ist proprietär (Webflow), nicht OSI-anerkannt, einseitig änderbar und kündbar. Eine Regel zu Weitergabe in verkauften Apps oder Bildungsprodukten steht nicht im Text.
- **Rive: als Arbeitsablauf ausgeschlossen.** Der Editor ist proprietär und verlangt ein Konto; freie Exporte tragen einen Splash. Nur die Laufzeit (MIT) und das Format `.riv` (öffentlich beschrieben) sind offen; ein dritter, junger Editor (OpenRive, MIT) existiert, ist aber unerprobt.
- **Empfohlener Ablauf für Merlin:** Kunst in Inkscape (SVG, GPL-3.0 oder später), Entwurf optional in Blender oder mit Higgsfield (nur als Vorlage), Rigging als benannte Gelenkgruppen mit Pivot-Markierungen, Pose als reine Funktion von Zeit und Zustand, Darstellung als Inline-SVG mit Farbrollen. Der bisherige Kern reicht dafür; eine eigene Figuren-Bibliothek ist nicht nötig.
- **WASM ist erlaubt und lief im Nachbau:** Die CSP der Frame enthält `'wasm-unsafe-eval'` (belegt im Quelltext von haex-vault). Ein Nachbau dieser CSP mit sandboxed iframe lief mit ThorVG und Rapier in Chromium 159 und WebKitGTK 2.54.5; die echte Vault-Frame ist ungeprüft.
- **Rolle von WASM:** Nur dort, wo es Arbeit spart, die Formeln nicht leisten: Rapier (Apache-2.0) für freie Physik-Sandboxen, ThorVG nur falls Lottie-Dateien mit Farbplätzen (Slots) gebraucht werden. Für Wurf, Pendel und Figur: nein.
- **Higgsfield:** nur als optionale Entwurfs- und Vorlagenhilfe; Konto und Cloud, Ausgaben sind Pixel und Video, die trainierte Figur ist nicht exportierbar.
- **Offen für Menschen:** Entscheidung, ob Vorgabe 1 bei GSAP wörtlich (proprietär) gilt; Lauf der vorhandenen WASM-Probe in der echten Vault-Frame; Rechte an der Figur und an KI-Entwürfen (Abschnitt 7).

## Methodik und Grenzen

- **Vorgehen:** Lizenztexte und Seiten direkt von den Anbietern abgerufen (Rohtext, soweit möglich, nicht nur Zusammenfassung), Pakete aus der npm-Registry heruntergeladen und gemessen (`gzip -9`, außerhalb des Projekts), Quelltext von haex-vault, haextension und `@haex-space/vault-sdk` gelesen, ein Nachbau der Frame-CSP in Chromium und WebKitGTK ausgeführt. Nichts wurde ins Projekt installiert.
- **Lesehilfe:** wie in Teil C. **Beleg** = Aussage mit Quelle. **(S)** = nur Sekundärquelle. **Einschätzung** = meine Ableitung. **Veraltungsrisiko** = Preis, Version oder Bedingung, die sich schnell ändert.
- **Nicht getan:** Keine Rechtsberatung. Keine Anfrage bei Webflow oder Rive. Keine Anbieter-Software installiert oder ausgeführt (Rive-CLI, Rive-Editor, Glaxnimate, Synfig). Keine Higgsfield-Anmeldung, keine Eingabe von Projektdaten bei einem Fremddienst. Die Prüfung in der echten Vault (Release-Build, Schema `haex-ext`) fand nicht statt.
- **Maßstab Vorgabe 1:** "Keine proprietäre Software und kein Cloud-, Abo- oder Konto-Zwang, weder zum Bauen noch im Betrieb." Ich lese "proprietär" als: Quelltext nicht unter einer von der OSI oder FSF anerkannten freien Lizenz, oder Nutzung an Bedingungen eines einzelnen Anbieters geknüpft, die dieser einseitig ändern kann. Das ist eine Lesart, keine Rechtsauskunft; Abschnitt 2 zeigt, was bei GSAP anders aussähe, wenn der Auftraggeber nur "kostenlos und ohne Konto" meint.

## 1. Was die bestehende Planung schon festlegt (Beleg aus dem Projekt)

- DESIGN.md Abschnitt 10 hat die Vorgabe 1 bereits als Regel ("Offene Werkzeuge") und plant Merlin als `MerlinPuppet`: eine Figur aus benannten SVG-Gruppen (Hut, Bart, Robe, Arme, Beine, Stab), deren Pose eine Funktion von Zeit und Zustand ist. Der Entwurf kommt aus Blender, optional Higgsfield, und wird in Inkscape in dieselben Gruppen gezeichnet.
- Im Projekt gibt es eine Entwicklungsseite `app/pages/dev/wasm.vue` (Aufgabe T129), die in der Vault WASM im Fenster und in einem Worker (aus `blob:`) prüft. Sie war beim Schreiben noch nicht in der echten Vault ausgeführt.

## 2. GSAP (Aufgabe A)

### 2.1 Belegter Wortlaut

Quelle: Lizenzseite `gsap.com/community/standard-license` (Rohtext der Seite abgerufen am 2026-12-17), Webflow-Ankündigung, GSAP-Blog zur Version 3.13, npm-Paket `gsap` 3.15.1 (2026-11-04).

- **Titel und Stand:** "Standard "No Charge" GSAP License", wirksam ab 30.04.2025, zuletzt geändert 30.05.2025, "Copyright (©) 2025, Webflow".
- **Erlaubt (II. Grant of License):** "Webflow grants you a non-exclusive, worldwide license to use, reproduce, display, and implement GSAP Products solely for Permitted Uses." Die Verben sind *use, reproduce, display, implement*. *Distribute*, *modify* und *sublicense* kommen im Text nicht vor.
- **Permitted Uses:** "the implementation and/or use of GSAP Products on any website, web application, or digital interface by any person or entity". GSAP Products sind laut Definition jede Software von gsap.com "including but not limited to the GSAP animation library and related plugins, tools, or extensions". Die Plugins (MorphSVG, ScrollTrigger usw.) fallen damit unter dieselbe Lizenz.
- **Prohibited Uses:** nur "any implementation and/or use of GSAP Products in tools that allow users to build visual animations without code that encourages, induces, or materially assists in creating a solution that competes with Webflow's visual animation building capabilities". Dazu "Competitive Products" (Werkzeuge, mit denen Nutzer Animationen "through a visual interface or builder similar to Webflow" erstellen).
- **Restrictions (III):** keine Prohibited Uses ohne schriftliche Zustimmung; kein Reverse Engineering, um Competitive Products zu bauen; keine Entfernung von Hinweisen oder Marken.
- **Kündigung (V):** "Webflow may terminate this GSAP License and revoke your access in its discretion if you fail to comply"; dann alle Kopien vernichten.
- **Änderungen (VI):** Webflow darf die Lizenz "at any time" ändern; wer die neue nicht annimmt, darf spätere Versionen nicht nutzen, "you may continue using previous versions ... under the applicable terms licensed to you prior to the effective date".
- **Eigentum (IV):** alle Rechte bleiben bei Webflow. Die Lizenz ist Teil von Webflows Nutzungsbedingungen und geht ihnen bei Widerspruch vor.
- **FAQ auf der Seite:** KI-erzeugter GSAP-Code ist keine "Prohibited Use". Niche-Werkzeuge mit visueller Oberfläche: Rückfrage bei GSAP empfohlen. "Can I really use GSAP in commercial projects without paying anything? Yes, really! Commercial usage is covered under the standard license. All of GSAP including the plugins that were formerly "members-only" like SplitText and MorphSVG can be used in commercial projects at no charge."
- **Webflow-Ankündigung:** "GSAP is now 100% free to all users", "We're also expanding the standard license to cover commercial use." Die Plugins liegen laut GSAP-Blog 3.13 jetzt im öffentlichen npm-Paket und im öffentlichen GitHub-Repository.
- **Frühere Bedingung:** Die Seite enthält im Quelltext eine auskommentierte "Plain English Summary" der Vorgängerlizenz: kostenlos, "as long as end users are not charged a fee of any kind"; sonst "Business"-Mitgliedschaft. Sie steht nur noch als HTML-Kommentar, nicht im sichtbaren oder bindenden Text. Wer ältere Aussagen zu "Nutzer zahlen" liest, liest die alte Lizenz.
- **Paket:** Das npm-Paket 3.15.1 enthält keine `LICENSE`-Datei; das Feld `license` lautet "Standard 'no charge' license: https://gsap.com/standard-license.", jede Quelldatei trägt "Subject to the terms at https://gsap.com/standard-license" und die README verweist auf dieselbe Seite. Im GitHub-Repository `greensock/GSAP` gibt es keine `LICENSE` am erwarteten Pfad (404), und GitHub erkennt keine Lizenz.
- **Alter Hintergrund (GSAP-Blog 2016):** GreenSock wählte bewusst keine Open-Source-Lizenz wie MIT; der Quelltext ist öffentlich lesbar.

### 2.2 Beantwortung der Fragen

| Frage | Antwort | Grundlage |
|---|---|---|
| In einer **öffentlichen** Repository-Abhängigkeit (`package.json`, Lockfile)? | **Der Text verbietet es nicht.** Das Repository enthält dann nur den Paketnamen; den Code holt jeder Entwickler selbst von npm. Legt man GSAP-Dateien selbst ins Repository, ist das "reproduce"; ob das Weitergabe in diesem Sinn ist, sagt der Text nicht. | Grant-Verben, keine Aussage zu Repositories (Beleg); Auslegung ist Einschätzung |
| In einer **kostenlos weitergegebenen** App? | **Nutzung ja** ("web application ... by any person or entity"). Die Weitergabe der GSAP-Dateien selbst als Teil des App-Pakets nennt der Text nicht ausdrücklich; sie fällt am ehesten unter "reproduce". | Beleg für Permitted Uses; Weitergabe: Einschätzung |
| In einer **verkauften** App? | **Ja für die eigene Nutzung**: "Commercial usage is covered ... at no charge", die frühere Bedingung "Endnutzer zahlen nichts" steht nicht mehr im bindenden Text. Eine ausdrückliche Aussage zu Weiterverkauf einer App, die GSAP enthält, fehlt. | Beleg (FAQ, Ankündigung); Reichweite: Einschätzung |
| In einem **Bildungsprodukt**? | **Nicht ausgeschlossen**, nicht eigens erwähnt. Permitted Uses sind jede Website, Web-App oder digitale Oberfläche. | Beleg (keine Ausnahme im Text) |
| **Einschränkung** "nicht für ein Konkurrenzprodukt"? | **Ja, eng gefasst:** keine Werkzeuge, mit denen Nutzer ohne Code visuelle Animationen bauen, die Webflows Animationsbau Konkurrenz machen; kein Reverse Engineering dafür. **Folgerung (Einschätzung):** Merlin als Lernapp liegt weit davon; ein späterer Szenen- oder Animationseditor für Lehrkräfte läge in der Grauzone und müsste vorher bei GSAP angefragt werden. | Beleg (Definitionen, FAQ) |
| **Open Source im Sinn der OSI?** | **Nein.** Die Liste der OSI-Lizenzen (abgerufen 2026-12-17) enthält die Lizenz nicht; sie schränkt zudem den Anwendungsbereich ein, was nicht zu OSD 6 ("must not restrict anyone from making use of the program in a specific field of endeavor") passt, und enthält kein Recht zur Weitergabe von Kopien an Dritte (OSD 1). Letzteres ist meine Auslegung. | Beleg (OSI-Liste, OSD); Auslegung: Einschätzung |
| Rücknahme- oder Änderungsrisiko? | **Ja:** Webflow darf die Lizenz jederzeit ändern und bei Verstoß nach eigenem Ermessen kündigen. Wer eine künftige Änderung nicht annimmt, darf frühere Versionen unter den vorher geltenden Bedingungen weiter nutzen (ohne spätere Updates). | Beleg (V, VI) |

### 2.3 Ergebnis gegen Vorgabe 1

**Nicht erfüllt, soweit "proprietär" wörtlich gilt.** Gründe: Lizenzgeber und Eigentümer ist ein einzelnes Unternehmen, die Lizenz ist keine freie, der Anbieter kann sie einseitig ändern und kündigen, und die Weitergabe an Dritte ist nicht geregelt. **Erfüllt** sind dagegen die Teile "kein Konto zum Bauen" (npm-Paket ohne Anmeldung), "keine Cloud im Betrieb" und "kein Abo" (keine Gebühr, keine Phone-Home-Funktion; der Blog von 2016 sagt das für die Vorgängerlizenz, für die heutige habe ich keine Aussage dazu gefunden). **Empfehlung:** GSAP nicht verwenden. Wer die Vorgabe so liest, dass "kostenlos, ohne Konto" genügt, kann GSAP als später ersetzbares Detail zulassen, aber erst nach schriftlicher Bestätigung von Webflow zu Weitergabe in verkauften Apps und Bildungsprodukten. Technisch bringt GSAP für Merlin nichts, was der eigene Kern nicht auch kann (Teil C, Abschnitt 10).

## 3. Rive (Aufgabe B)

Quellen: Rive-Preisseite, Dokumentation (Editor, CLI, `.riv`-Format), Nutzungsbedingungen, GitHub-Repositories `rive-app/rive-runtime` und `rive-app/rive-wasm`, abgerufen am 2026-12-17. **Veraltungsrisiko hoch**: die Preisseite hat sich seit Teil C geändert (CLI neu).

| Punkt | Befund | Beleg oder Einschätzung |
|---|---|---|
| **Editor, Konto** | "To get started, sign up for a Rive account." Nutzungsbedingungen A.2: "in order to use most functions of the Service, you must create an Account." | Beleg |
| **Editor, Plattform** | Desktop-App für macOS und Windows; im Browser ohne Installation. Linux-Desktop-Editor in der Dokumentation nicht genannt. | Beleg (Downloadseite, Dokumentation) |
| **Editor, Offline** | Kein Offlinebetrieb des Editors belegt; eine Drittseite nennt Internet für Synchronisation und Updates (S). | Beleg der Abwesenheit, keine Gewähr |
| **Lizenz Editor** | Proprietär. Nutzungsbedingungen: Der Nutzer besitzt seine Inhalte ("you own your User Content"); Rive erhält eine weltweite, unterlizenzierbare, nicht exklusive Lizenz zum Speichern und Anzeigen. | Beleg (über Suchauszug der Bedingungen, Wortlaut nicht vollständig gelesen) |
| **Preise (2026-12-17)** | Free 0 $: 3 gemeinsame Dateien, Exporte mit Splash. Cadet 9 $ je Sitz und Monat (höchstens 3 Sitze): Exporte ohne Splash, unbegrenzt Dateien. Voyager 32 $, Enterprise 120 $. "Free exports play a Rive splash screen. Upgrade to remove it." | Beleg |
| **CLI (neu)** | Läuft auf macOS (Apple Silicon), Linux x86_64 und Windows. "You don't need to sign in to create, preview, or build projects locally"; lokale Builds unbegrenzt, ohne Konto, ohne Netz. Konto nötig für `--publish` (signierte `.riv`, bei Free mit Wasserzeichen, ab Cadet ohne) und `--rev` (Export für den Editor). Kontingent Free: 50 Veröffentlichungen und Pushes je Monat. | Beleg |
| **CLI, Lizenz** | Eine Lizenz für die CLI habe ich nicht gefunden; unter den ersten 100 Repositories des Rive-Kontos auf GitHub fand ich keines mit freiem CLI-Quelltext. Ob ein lokal gebauter, nicht signierter `.riv` einen Splash oder ein Wasserzeichen trägt, steht nicht in den gelesenen Seiten. | Abwesenheit, nicht geprüft |
| **Format `.riv`** | Öffentlich beschrieben (Dokumentation "`.riv` File Format": Binärformat, Header, Inhaltsverzeichnis, Referenzleser in C++). Eine Laufzeit versteht nur eine Hauptversion (derzeit 7). Eine Norm einer Standardisierungsstelle gibt es nicht; praktisch gilt der C++-Quelltext. | Beleg |
| **Format `.rev`** | Sicherungsformat mit allen Editordaten, alle Tarife dürfen es exportieren. Eine offene Spezifikation habe ich nicht gefunden; die CLI wandelt eine `.rev` in Textdateien (`scene.rml`, Skripte, Assets) um, ohne Anmeldung. | Beleg (Dokumentation); Format: Abwesenheit |
| **Laufzeit** | `rive-app/rive-runtime` (C++) und `rive-app/rive-wasm` (Web): MIT (GitHub, 2026-12-17). Preisseite: "No revenue share, no runtime fees, no royalties, and MIT open-source runtimes." Größen aus Teil C: `canvas-lite` WASM 385 kB + JS 132 kB gzip, `canvas` 1.008 kB + 166 kB. | Beleg |
| **WASM** | Ja, die Web-Laufzeit braucht WebAssembly; der Standard lädt die Datei von einem CDN, sie muss selbst gehostet werden (Teil C Abschnitt 3). Siehe Abschnitt 5 für das Verhalten in einer Frame mit dieser CSP. | Beleg (Teil C) |
| **Theming zur Laufzeit** | Farben nur über im Editor angelegte Data-Binding-Eigenschaften; die Token-Farben (`oklch`) müssten umgerechnet werden (Teil C). | Beleg (Teil C) |
| **Drittes, freies Werkzeug** | **OpenRive** (`UpstandPlatform/OpenRive`): MIT, "local-first, login-free", schreibt und liest `.riv`, rendert mit der offiziellen Rive-WASM-Laufzeit; GitHub: angelegt 2026-09-22, letzter Push 2026-12-02, Version 0.2.14 (2026-11-23), 119 Sterne, Installer für Linux. Es ist kein Produkt von Rive. Ob es eine Figur wie Merlin (Rigging, Mimik) in brauchbarer Qualität erlaubt, habe ich nicht geprüft; die Selbstbeschreibung ist keine Prüfung. | Beleg (GitHub, Projektseite); Reife: Einschätzung, unerprobt |

### Ergebnis gegen Vorgabe 1

**Nicht erfüllt als Arbeitsablauf.** Der Rive-Editor ist proprietär und verlangt ein Konto, der Free-Plan spielt einen Splash, die signierte Veröffentlichung hängt am Konto und an Kontingenten. Ohne Konto geht nur: die CLI lokal benutzen (Lizenz unklar) oder OpenRive (frei, aber jung). Offen und zulässig sind einzeln die **Laufzeit** (MIT) und das **Format `.riv`** (dokumentiert). **Einschätzung:** Rive lohnt nur, wenn ein reifes freies Werkzeug für `.riv` bereitsteht; heute ist das nicht belegt. Für Merlin würde Rive außerdem die Pose aus einer Formel von Zeit und Zustand durch einen Zustandsautomaten in einer Binärdatei ersetzen (Teil C Abschnitt 10).

## 4. Offene Alternativen für Figur und Szenen (Aufgabe C)

Bewertung gegen Vorgabe 1 (offen, kein Konto), 2 (WASM nur wo nötig) und 3 (Merlin animierbar, themefähig). Alle Versionen und Lizenzen vom 2026-12-17, aus Paketregistern, GitHub, nixpkgs (lokale Version) oder Herstellerseiten.

### 4.1 Werkzeuge zum Erstellen (Editoren)

| Werkzeug | Lizenz | Version, Reife | Erstellung und Ausgabe | Eignung für Merlin |
|---|---|---|---|---|
| **Inkscape** | GPL-3.0-oder-später (nixpkgs) | 1.4.4 | SVG nativ, Gruppen, Ebenen, IDs | **Kunst: ja.** Standardwerkzeug für die Figur und die Symbole |
| **Blender** (Grease Pencil) | GPL-2.0-oder-später (nixpkgs) | 5.3.1 | 2D-Zeichnen, Posen-Entwurf; Export Grease Pencil als SVG (Teil C Abschnitt 6) | **Entwurf: ja.** SVG-Export tastet Striche ab (viele Knoten), Nachbearbeitung in Inkscape nötig |
| **Glaxnimate** | laut nixpkgs mehrere freie Lizenzen (u. a. GPL-3.0-oder-später, GPL-2.0-oder-später, BSD-2-Clause, CC-BY-SA-4.0, CC0) | 0.6.0 (2026-03-01, KDE) | Vektoranimation mit Interpolation, unterstützt Lottie, animiertes SVG, GIF, WebP (Herstellerseite; ob Import oder Export, steht dort nicht); **kein Rigging, keine Knochen** (Seite nennt keine); Linux, Windows, macOS | Brauchbar für kleine handgemachte Bewegungen (Hut wippt, Stern funkelt) als Lottie. Ob die Datei Farbplätze (Slots) schreibt, habe ich nicht belegt |
| **Synfig Studio** | GPL-3.0 | 1.5.5 (2026-03-22) | Knochensystem ("bone system"), Export Lottie über Plugin; **Knochenanimation wird beim Lottie-Export nicht übertragen** (Dokumentation), Regionen und Umrisse Bild für Bild | Für Merlin als Lottie-Quelle ungeeignet (gerade die Gelenke fehlen); als Filmwerkzeug möglich |
| **Pencil2D** | GPL-2.0 | 0.7.2 (2026-03-13) | Zeichentrick Bild für Bild | Ausgabe: Bilder und Video (nicht geprüft); nicht themefähig, nicht Vektor-Laufzeit |
| **OpenToonz** | Modifizierte BSD (`LICENSE.txt`) | 1.8.0 (2026-06-19) | Zeichentrick Bild für Bild | wie Pencil2D; Ausgabeformate nicht geprüft |
| **Godot** | MIT (nixpkgs) | 4.7.2 | Voller Spielemotor mit 2D-Skelett (nicht geprüft) | **Zu schwer:** Web-Export braucht WebGL 2 und eine eigene Leinwand; Gewicht nicht gemessen. Gegen Vue, Themes und Barrierefreiheit gebaut |
| **Spine** | proprietär, 379 $ (Professional), ab 500.000 $ Jahresumsatz Enterprise | | Standardwerkzeug für 2D-Skelette | **Ausgeschlossen unter Vorgabe 1** (nur als Ausschlussbeispiel). Beleg: Preisseite, "Each named person using Spine Professional requires their own license." |
| **Theatre.js** | Core Apache-2.0, **Studio AGPL-3.0** | 0.7.2 (2024-05-19) | Keyframe-Editor für JS-Objekte | Nicht nötig; letzte Version von 2024 |

### 4.2 Laufzeiten

| Laufzeit | Lizenz | Größe gzip (gemessen oder aus Teil C) | WASM | Themefähigkeit | Reife |
|---|---|---|---|---|---|
| **Eigener Kern** (Vue, Inline-SVG, reine Funktionen) | eigener Code | nicht gemessen | nein | CSS-Variablen, `currentColor`, Tailwind-Rollen direkt | im Projekt etabliert (Teil C) |
| **lottie-web** 5.13.0 (2025-05-21) | MIT | 46 kB (`light`) bis 76 kB (voll, mit `eval`) | nein | nur über Nachbearbeitung der JSON | ausgereift, letzte Version 2025-05 |
| **dotlottie-web** 0.84.0 | MIT | JS 32 kB + WASM 492 kB | ja | Themes und Slots (dotLottie 2.0) | jung, schnelle Versionsfolge |
| **ThorVG** `@thorvg/lottie-player` 1.1.4 (2026-11-19) und `@thorvg/webcanvas` 1.1.4 | MIT | `sw-lite`: WASM 117 kB + JS 16 kB; `sw`: WASM 270 kB + JS 16 kB; `webcanvas` voll: WASM 375 kB + JS 124 kB. **Gemessen** an den Tarballs. | ja (WebAssembly-SIMD) | Farben zur Laufzeit über Lottie-Slots (`gen`/`apply` in der Typdatei); `frame(n)` setzt eine Bildnummer | Projekt aktiv (Push 2026-12-16), 1,9 k Sterne |
| **Rive** (Laufzeit 2.60.0) | MIT | WASM 385 bis 1.008 kB (Teil C) | ja | nur über Data Binding | siehe Abschnitt 3 |
| **Rapier** `@dimforge/rapier2d(-compat)` 0.21.0 | Apache-2.0 | `rapier2d`: WASM 906 kB + JS 30 kB; `-compat` (WASM eingebettet): 1.289 kB | ja | entfällt (nur Rechnung) | aktiv (Push 2026-11-01) |

**Wichtige Befunde zur Verwendung (gemessen und gelesen):**

- **ThorVG lädt standardmäßig vom CDN.** Der Code von `@thorvg/webcanvas` 1.1.4 setzt ohne eigene Angabe `locateFile` auf `https://unpkg.com/@thorvg/webcanvas@1.1.4/dist/thorvg.wasm`. Selbst gehostet muss `locateFile` übergeben werden (Beleg: Paketcode). In der Frame-CSP ist der CDN-Abruf blockiert (Test, Abschnitt 5.3).
- **Die Thread-Varianten von ThorVG und Godot brauchen Cross-Origin-Isolation** (Beleg: README `@thorvg/webcanvas`, Godot-Dokumentation: `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`). In meinem Frame-Test war `crossOriginIsolated` false und `SharedArrayBuffer` nicht vorhanden; Thread-Builds sind dort nicht nutzbar (Einschätzung: auch in der echten Vault, ungeprüft).
- **Lottie ist ein offener Standard:** Die Lottie Animation Community (Linux Foundation, Joint Development Foundation) veröffentlichte die Spezifikation 1.0 am 2024-09-17 (S); sie enthält `slots` zum Ersetzen von Eigenschaften. Reine Lottie-JSON hat ohne Slots kein Theming; dotLottie 2.0 ergänzt Themes (S).

### 4.3 Der eigene SVG-Puppen-Ansatz

**Was gemeint ist (Einschätzung, Vorschlag):**

- Die Figur ist ein Inline-SVG aus verschachtelten Gruppen, eine Gruppe je Gelenk (Rumpf, Oberarm, Unterarm, Hand, Stab, Hut, Bart, Kopf, Beine). In Inkscape legt die Künstlerin je Gelenk einen Pivot-Marker an (Kreis mit ID `joint-…`). Ein Bauschritt liest die Mittelpunkte und schreibt eine kleine Rig-Datei (Gelenk, Eltern, Pivot).
- Eine **Pose** ist ein Satz Winkel (und Verschiebungen, Sichtbarkeiten) je Gelenk. Eine **Bewegung** ist eine reine Funktion `pose(zustand, t)`, die zwischen Posen mit Easing aus den Bewegungs-Tokens mischt. Gerendert wird per `transform="rotate(winkel pivotX pivotY)"` an den Gruppen. Der SVG-Attributweg vermeidet Unterschiede bei `transform-origin` und `transform-box` zwischen Engines.
- Für Wurf und Schuss: Ellbogen und Schulter über zwei-gliedrige inverse Kinematik (Kosinussatz, geschlossene Formel), damit die Hand zum Ball geführt wird; die Wurfbahn kommt aus der Formel der Aufgabe (Teil C Abschnitt 4). Gesichtsausdruck, Blinzeln: Gruppen ein- und ausblenden oder tauschen.
- **Browserlage (Beleg, MDN-Kompatibilitätsdaten 8.1.13, Safari-Version des Erstauftretens):** `transform-box` 11, `transform-origin` 9, `translate`/`rotate`/`scale` als eigene Eigenschaften 14.1, `Element.animate` 13.1. Die Attributform `transform="rotate(…)"` ist Grundfunktion von SVG; sie braucht keine dieser Eigenschaften.
- **Farben:** `fill`/`stroke` über Klassen auf Tailwind-Rollen (`fill-muted-foreground` usw.) oder CSS-Variablen; eigene Figurenfarben als bewusste Ausnahme (DESIGN.md Abschnitt 10), aber ebenfalls als Variablen mit je einem Wert für Hell und Dunkel, damit Merlin in beiden Themes sichtbar bleibt.
- **Test ohne Browser:** `pose(zustand, t)` und die Vorwärtskinematik sind reine Zahlenfunktionen; Vitest prüft Winkel und Handposition an Stützpunkten (Einschätzung, im Muster von `app/lib/parabola/model.ts`).

**Reicht das? Einschätzung:**

| Anforderung an Merlin | Reicht der Kern? |
|---|---|
| Posen (steht, wirft, schießt, zeigt, freut sich, überlegt) | Ja, Gelenkgruppen und Mischen der Winkel |
| Kleine Bewegungen (Atmen, Bart und Robe wehen, Hutspitze wippt, Blinzeln) | Ja, Nebenbewegung per Sinus oder gedämpfter Feder auf eigenen Gruppen (Rotation, Skalierung, Scherung) |
| Ball in der Hand, Abwurf im richtigen Frame | Ja, Ballposition aus der Formel; Hand per Vorwärtskinematik; Übergabe zum Zeitpunkt t* |
| Hell und Dunkel | Ja, Farbvariablen |
| Verformung des Gewandes oder Bartes wie bei Stoffsimulation | Nein, nur mit Mühe (Netzverformung); bei Bedarf Lottie über Glaxnimate (Abschnitt 4.4) |
| Von Hand gezeichnete Bild-für-Bild-Szenen, Lippensynchronisation | Nein; bei Bedarf Video aus Blender, aber ohne Themes |
| Viele Figuren mit eigener Physik | Nein; dafür Rapier (Abschnitt 5.4) |

**Nicht prototypisiert:** Ich habe keine Puppe gebaut; "reicht" ist eine Einschätzung aus der Aufgabenliste von DESIGN.md. Der Aufwand liegt in der Kunst (Gruppenzerlegung, Überlappungen an Gelenken), nicht im Code.

### 4.4 Empfohlener vollständig offener Arbeitsablauf

1. **Entwurf:** Skizze auf Papier oder in Blender (Grease Pencil) für Gestalt, Pose-Satz und Farbpalette. Optional Konzeptbilder und Figurenblatt von Higgsfield (Abschnitt 6), nur als Vorlage zum Nachzeichnen; die Datei wird eingecheckt, der Dienst ist nicht nötig. Prüfung der Gestalt gegen geschützte Filmfiguren durch einen Menschen (Teil C Abschnitt 12 Punkt 7).
2. **Kunst:** Zeichnen in Inkscape, Gruppen je Gelenk, Pivot-Marker, Farben als Klassen auf Rollen. SVGO nur mit eigenem Profil (keine Gruppenauflösung, IDs schützen; Teil C Abschnitt 8).
3. **Rigging:** Bauskript liest Pivot und Hierarchie, schreibt die Rig-Datei; Posen als Daten (Winkel je Gelenk). Optional eine Entwicklungsseite mit Reglern, um Posen zu setzen und als Daten zu speichern. Alles im Repository, alles Textdateien.
4. **Laufzeit:** `MerlinPuppet` als Vue-Komponente, Inline-SVG, Zeit vom Player (`ScenePlayer`); keine WASM-Abhängigkeit.
5. **Eskalation, nur bei echtem Bedarf:** (a) kleine handgemachte Bewegungen: Glaxnimate zu Lottie, abgespielt mit `lottie-web` (`light`, JS, ohne `eval`, kein WASM); (b) Lottie mit Farben zur Laufzeit: ThorVG (WASM) mit Slots; (c) Rive-Dateien aus einem freien Editor: OpenRive plus MIT-Laufzeit, erst nach einem Test mit einer echten Merlin-Pose.

**Wo ein offenes WASM-Werkzeug sich lohnt (Einschätzung):** Für die Figur selbst: nicht. Für **Lottie-Dateien mit Laufzeitfarben**: ThorVG, weil für lottie-web in Teil C ein Farbwechsel zur Laufzeit nur über Nachbearbeitung der JSON belegt ist (Slot-Unterstützung von lottie-web habe ich nicht geprüft); dafür 133 bis 286 kB gzip und ein Canvas ohne DOM-Inhalte, also ohne Textalternative und Hochkontrast. Für **freie Physik**: Rapier (Abschnitt 5.4).

## 5. WASM in der Vault-Frame (Aufgabe D)

### 5.1 Was in den Quellen belegt ist

Quellen: Repository `haex-vault` (Dateien im Repository: `src-tauri/src/extensions/protocol/csp.rs`, `csp_tests.rs`, `src/components/extensions/ExtensionFrame.vue`, `specs/017-extension-host/research.md` R12), `haextension` (`specs/020-haex-doom`), `vault-sdk` 6.4.1 (ISC, README, im Worktree unter `node_modules`).

- **Einbettung:** Jede Erweiterung läuft in einem `<iframe>` mit `sandbox="allow-scripts allow-pointer-lock"` und `allow="fullscreen"`, **ohne** `allow-same-origin`, `allow-popups`, `allow-forms`, `allow-downloads`, `allow-modals`, `allow-top-navigation`. Die Seite kommt über das Schema `haex-ext` (`haex-ext://localhost/<id>/<datei>`, unter Windows `http://haex-ext.localhost/…`). Folge laut Forschungsnotiz: eigener undurchsichtiger Ursprung; Browser-Speicher, Cookies, IndexedDB und Service Worker gibt es nicht.
- **CSP (als Antwort-Header, `policy()` in `csp.rs`):**
  `default-src 'none'; script-src <Präfix> 'wasm-unsafe-eval' <Hashes>; style-src <Präfix> 'unsafe-inline'; img-src <Präfix> data: blob:; font-src <Präfix> data:; media-src <Präfix> data: blob:; connect-src <Präfix>; worker-src <Präfix> blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors <Vault>`.
  Das Präfix ist der Pfad der Erweiterung. Ein `'unsafe-eval'` fehlt absichtlich: WebAssembly darf übersetzt werden, JavaScript nicht ausgewertet. Die Notiz begründet `'wasm-unsafe-eval'` "für alle Erweiterungen" mit haex-doom und sagt, eine Berechtigung je Erweiterung brächte keine Abschottung. Die Zeile kam am 2026-10-22 in den Hauptzweig (Commit `f018f45dc`).
- **Folgen für Merlin:** WASM-Dateien müssen im Erweiterungspaket liegen (`connect-src` nur Präfix, kein CDN). `.wasm` wird als `application/wasm` ausgeliefert (`mime.rs`). Die CSP erlaubt Worker aus `blob:` oder aus dem Präfix (`worker-src`); `blob:` und `data:` gelten auch für Bilder und Medien. In meinem Nachbau (Abschnitt 5.3) scheiterte allerdings der Worker aus dem Präfix. `script-src` nennt kein `blob:`. Ein inline-`<script>` ist nur mit Hash erlaubt, den haex-vault nach der Signaturprüfung berechnet.
- **SDK:** Das SDK liefert WASM-Module selbst (Autofill, Passwortgenerator) und sagt: "A page that runs them needs `'wasm-unsafe-eval'` in its `script-src`." Zusätzlich kann eine Erweiterung eine **Backend-Komponente** (`backend/backend.wasm`, Komponentenmodell, Build für `wasm32-unknown-unknown`, `wasi:` wird abgelehnt) mit Grenzen für Zeit, Speicher und Brennstoff (`fuel`) im Host ausführen. Das ist eine andere Einrichtung als WASM im Frame.
- **Größen:** Die haex-doom-Aufgabe T078 nennt für `haex sign` höchstens 25 MiB je Datei und 64 MiB insgesamt (Notiz im Projekt, nicht im Quelltext nachgeprüft).
- **WASM tatsächlich in der Frame:** haex-doom kompiliert eine Spiel-Engine nach WebAssembly und lädt sie in der Frame; der Vertrag `contracts/host-frame.md` nennt die Prüfung (`WebAssembly.instantiateStreaming(fetch('x.wasm'))` läuft, `eval('1')` wirft). Der Lauf auf einer veröffentlichten Version mit echter Vault ist dort noch als Betreiberaufgabe offen (T080).

### 5.2 Was ungeprüft bleibt

- Die Frame der echten Vault (Release, `haex-ext`-Schema) für Merlin: keine Ausführung. Die Entwicklungsseite `app/pages/dev/wasm.vue` (T129) prüft Fenster und `blob:`-Worker; ihr Ergebnis steht aus.
- Die Frame einer Erweiterung im Entwicklungsmodus (kommt vom Dev-Server; die Notiz sagt, sie zeige die Konsole unter dem Rahmen): ob dort dieselbe CSP gilt, habe ich nicht geprüft.
- Alle Webviews unterhalb der aktuellen Version (WebKitGTK 2.36 als Untergrenze aus Teil C), WKWebView und WebView2.
- Cross-Origin-Isolation und Threads: kein Beleg, dass der Vault sie setzt; die CSP enthält nichts dazu.
- Worker aus Dateien des Präfix (`new Worker(url)` mit Skript im Paket) und `type: 'module'`: siehe nächster Abschnitt.

### 5.3 Eigener Test: Nachbau der Frame in Chromium und WebKitGTK

**Aufbau (Einschätzung der Aussagekraft: Nachbau, nicht die echte Frame):** Ein kleiner lokaler Server lieferte unter dem Pfad `/x/` die Dateien mit **genau dieser CSP** (Präfix `http://127.0.0.1:<port>/x/`, `frame-ancestors` die Hostseite) und `Access-Control-Allow-Origin: *`, wie es die Forschungsnotiz für `haex-ext` beschreibt. Die Hostseite bettete sie in `<iframe sandbox="allow-scripts allow-pointer-lock" allow="fullscreen">` ein. Geprüft wurden Chromium 159.0.8154.58 (Headless) und WebKitGTK 2.54.5 (über PyGObject, Fenster ohne Anzeige). Der Server lief nur kurz auf einem freien Port und ist beendet.

| Prüfpunkt | Chromium 159 | WebKitGTK 2.54.5 |
|---|---|---|
| Ursprung | `http://127.0.0.1:<port>` laut `location.origin`, aber Skripte laufen unter undurchsichtigem Ursprung (Worker-Fehler "origin 'null'") | gleiche Gestalt |
| `eval('1')` | blockiert, Verletzung `script-src eval` gemeldet | blockiert |
| `WebAssembly.instantiate` (kleines Modul) | ok | ok |
| Auslieferung `.wasm` | `application/wasm` | `application/wasm` |
| ThorVG `init` mit `locateFile` aus dem Präfix, Lottie laden, `frame(n)` | ok; Bild bei Bildnummer 0, 10, 30, 59 an den erwarteten Stellen; Rückspringen auf 30 liefert dasselbe Bild | ok; Bilder verschieden und bei Rückkehr auf 30 gleich. Das Quadrat war dort 1,375-fach groß (55 statt 40 Pixel), vermutlich wegen der Geräteskalierung des Bildschirms (Einschätzung, nicht weiter untersucht). Wer Pixelmaße braucht, muss das bedenken |
| Rapier 0.21.0 (`-compat`), Welt mit einem Ball, 60 Schritte à 1/60 s | ok; y nach 1 s = 5,0746 (Formel 10 − g·t²/2 = 5,095) | gleich (5,0746) |
| Worker aus `blob:` | ok | ok |
| WASM im `blob:`-Worker | ok | ok |
| Worker aus Datei des Präfix (`type: 'module'`) | **Fehler** "Script … cannot be accessed from origin 'null'" | **Fehler** |
| Abruf von `https://unpkg.com/…` | blockiert (`connect-src`) | blockiert |
| `crossOriginIsolated` / `SharedArrayBuffer` | false / nicht vorhanden | false / nicht vorhanden |

**Aussagen daraus (Einschätzung):**

- Die vorhandene CSP genügt für WASM im Fenster, WASM in einem `blob:`-Worker, ThorVG und Rapier. Das gilt für den Nachbau; es ersetzt die Probe in der echten Vault nicht (anderes Schema `haex-ext`, anderes Laufzeitumfeld).
- Worker müssen aus `blob:` entstehen (Skript als Text im Bündel). Ob die Bündelung des Projekts (Nuxt, Vite) das ohne Zusatzaufwand kann, habe ich nicht geprüft. Der `haex-ext`-Schemahandler schickt `Access-Control-Allow-Origin: *`; ob Worker aus Paketdateien dort laufen, ist ungeprüft (in meinem Nachbau mit demselben Header liefen sie nicht).
- Rapier weicht von der geschlossenen Formel ab (5,0746 gegenüber 5,095 nach einer Sekunde, 60 Schritte): die Engine rechnet im Zeitschritt, die Formel nicht. Für "Wurf wird Parabel" gilt die Formel (Teil C Abschnitt 4).
- Nicht getestet: Rive-WASM, dotlottie-web, Leistung auf einem Tablet, Speicherbedarf.

### 5.4 Sinnvolle Einsatzfälle von WASM in Merlin (Einschätzung)

| Einsatz | Werkzeug | Lohnt sich? |
|---|---|---|
| **Freie Physik-Sandbox** (Billard, Stöße, viele Körper, Feder-Ketten), wo es keine Formel gibt | Rapier (Apache-2.0); Dokumentation: Version für JavaScript ist plattformübergreifend deterministisch, wenn die Startwerte es sind | **Ja, aber erst** bei einem konkreten Sandbox-Versuch. 0,9 bis 1,3 MB gzip. Gegen matter.js/planck.js (JS, kleiner) abwägen; Vorteil von Rapier ist die Pflege und die Bestimmtheit |
| **Lottie-Dateien mit Laufzeitfarben** (Szenen aus Glaxnimate) | ThorVG, Variante `sw-lite` oder `sw` | **Nur falls** Lottie gebraucht wird und Farben dem Theme folgen müssen. Sonst `lottie-web light` (JS) |
| **Figur Merlin** | kein WASM | **Nein.** Der Kern (Abschnitt 4.3) reicht |
| **Wurf, Pendel, Feder, Stromkreis, Optik** | kein WASM | **Nein**, geschlossene Formeln oder kleiner Integrator in TypeScript (Teil C Abschnitt 4) |
| **Algebra, Gleichungen prüfen** | nicht untersucht | **Nicht belegt.** Brüche und Terme der Schulstufe sind in TypeScript machbar; WASM nur bei messbarem Engpass |
| **Rive-Laufzeit** | Rive WASM | **Nein** (Abschnitt 3) |
| **Backend-Komponente im Host** (SDK) | eigene Komponente | **Nein** für Merlin heute; schwerer Werkzeugweg (Rust, Komponentenbau), kein Bedarf belegt |

**Wann es sich nicht lohnt:** Größe (0,1 bis 1,3 MB gzip je Baustein) gegen wenige Zeilen Formel; Ausgabe in eine Leinwand (kein DOM: Textalternative, Hochkontrast, Textmarkierung fehlen, Themes brauchen eine Brücke, bei `oklch`-Tokens eine Umrechnung); Reaktivität in Vue und Tests ohne Browser werden schwieriger; zusätzliche Last bei Prüfung der Webviews (Safari-Untergrenze) und bei der Signierung (Datei mehr). **Vorschlag:** WASM nur hinter einer eigenen kleinen Schnittstelle einbinden, damit Rapier oder ThorVG ersetzbar bleiben.

## 6. Higgsfield (Aufgabe E)

Quellen: Nutzungsbedingungen (Stand laut Seite 2026-12-16), Hilfezentrum (Eigentum und kommerzielle Nutzung; Soul ID, aktualisiert 2026-11-11), MCP-Seite, API-Dokumentation, abgerufen am 2026-12-17. **Veraltungsrisiko hoch.** Anmeldung und Aufruf der Dienste fanden nicht statt; Projektdaten gingen nicht an den Dienst.

- **Kommerzielle Nutzung:** Nutzungsbedingungen 4.4: "Company does not claim ownership of any of your Inputs or Outputs, nor does it restrict your commercial use of Outputs", Weitergabe und Unterlizenz an Dritte erlaubt. Hilfezentrum: "The Terms of Use do not tie commercial use rights to a specific plan." Aber: wasserzeichenfreie Downloads gehören zu Bezahlplänen, und die Bedingungen erlauben Higgsfield, maschinenlesbare Wasserzeichen und Herkunftssignale einzubetten (6.4, ohne Gewähr, dass sie bleiben). Der Widerspruch aus Teil C (Preisseite gegen Bedingungen) ist nicht aufgelöst; die Preisseite habe ich nicht erneut gelesen.
- **Training mit Inhalten:** 4.4: "Your Content, Inputs, and Outputs may be used by Company to train, develop, enhance, evolve, and improve its (and its affiliates') AI models"; Widerruf nur durch Löschen von Inhalt oder Konto (16.5); Ausnahme: Unternehmensverträge. Verbot (5.1): mit Ausgaben konkurrierende Modelle zu entwickeln, zu feinabzustimmen oder zu destillieren. Änderungen der Bedingungen jederzeit durch Veröffentlichung (19.6).
- **Ausgabeformate:** Bild und Video; die MCP-Seite nennt Bild, Video, Bearbeitung, Videoübersetzung und GPU-Rendern, die API-Dokumentation sagt nur, Ausgabedateien seien "at least seven days" abrufbar. **Ein Vektorformat habe ich nicht gefunden.** Formate (PNG, JPG, MP4) sind nicht ausdrücklich genannt.
- **Konsistenz der Figur:** "Soul ID" trainiert eine Identität aus **20 oder mehr Fotos einer Person** (bis 80), erfordert einen **Bezahlplan**, gilt in den Soul-Modellen und, als "Element", in Seedance-Videos; "Expect 'clearly the same person' rather than a pixel-identical face"; ein Soul ID enthält **eine** Person; **nicht exportierbar** ("not exportable as a standalone file"). Für erfundene Figuren: erst Porträts erzeugen, dann trainieren. **Eine Figur über viele Szenen im Stil eines Lehrbuchs** ist damit nicht belegt (Soul ID zielt auf Gesichter von Personen). Fotos echter Kinder oder Personen laden wir nicht hoch.
- **Anbindung:** MCP-Server `mcp.higgsfield.ai/mcp`, Anmeldung "with your Higgsfield account" (Browser-Login, "no API key required"), von MCP-fähigen Clients nutzbar; REST-API mit Schlüsselpaar aus der "Higgsfield Console" (`Authorization: Key <id>:<secret>`), Modelle u. a. "Soul V2", Webhooks. Preise und Credits stehen auf den gelesenen Seiten nicht.
- **Eignung (Einschätzung):** Nur als Entwurfs- und Vorlagenhilfe: Konzeptbilder, Figurenblatt, Stimmungsbilder, Videos für Epochen als Vorlage. Das Ergebnis wird als Datei eingecheckt und **nachgezeichnet** (Inkscape), nicht übernommen: Pixel- und Videoausgabe ist nicht themefähig und nicht scrubbar, KI-Ausgabe ist nach US-Recht ohne menschliche Überarbeitung nicht schützbar (Teil C Abschnitt 6), und Konto und Cloud schließen den Dienst als Baustein von Vorgabe 1 aus. Einen unter Soul ID trainierten Stil kann man nicht aus dem Dienst nehmen (Bindung an den Anbieter).

## 7. Offene Punkte für Menschen

1. **GSAP:** Gilt Vorgabe 1 wörtlich ("proprietär" schließt GSAP aus)? Wenn nicht: schriftliche Antwort von Webflow zu Weitergabe in verkauften Apps und Bildungsprodukten einholen, bevor GSAP erlaubt wird.
2. **Rive und OpenRive:** Nur falls Rive-Dateien gewünscht sind: OpenRive mit einer echten Merlin-Pose erproben (Reife, Wartung, Bindung an eine Hauptversion des Formats). Frage an Rive, ob lokale CLI-Builds ohne Konto einen Splash tragen, falls die CLI doch gebraucht wird.
3. **WASM in der echten Vault:** Die Probe `app/pages/dev/wasm.vue` in der Vault ausführen, auf Linux, macOS und Windows, in Entwicklungs- und Release-Gestalt, und Worker aus Paketdateien mitprüfen.
4. **Rechte an Merlin:** Gestalt gegen bekannte Filmfiguren prüfen; Rechte an KI-Entwürfen nach deutschem und EU-Recht; Bedingungen der von Higgsfield angebundenen Fremdmodelle (nicht belegt).
5. **Namensnennung und Share-Alike:** wie Teil C Abschnitt 12; für GPL-Werkzeuge gilt die übliche Lesart, dass die Ausgabe dem Nutzer gehört (Einschätzung, Teil C); rechtlich bestätigen lassen.

## 8. Wo ich nichts Belastbares fand

- **Vollständiger Wortlaut der Rive-Nutzungsbedingungen:** Ich habe nur Abschnitt A.2 und D.4 über einen Seitenauszug gesehen, nicht den ganzen Text; Der Splash und die Bedingungen für Exporte sind in den gelesenen Bedingungen nicht geregelt (nur auf der Preisseite).
- **Lizenz der Rive-CLI** und ob lokale, unsignierte `.riv` einen Splash tragen. **Offene Spezifikation von `.rev`.**
- **Reife von OpenRive** für Rigging und Mimik; Zahlen dazu nur aus der Projektseite des Projekts selbst.
- **Farbplätze (Slots) in Glaxnimate-Dateien**; ob `lottie-web` Slots unterstützt (nicht geprüft; Teil C sagt "nur über Nachbearbeitung").
- **Gewicht und Verhalten von Godot-Web-Exporten** (nicht gemessen); Ausgabeformate von Pencil2D und OpenToonz.
- **Frame-Verhalten in der echten Vault**, in WebKitGTK 2.36, WKWebView, WebView2; Worker aus Paketdateien unter `haex-ext`.
- **Preise und Credits von Higgsfield**, Vektorausgabe, Stilkonsistenz über viele Szenen für erfundene Figuren (nur Gesichter von Personen belegt), Bedingungen angebundener Fremdmodelle.
- **GSAP:** ob Webflow die Weitergabe in einer verkauften App oder einem Bildungsprodukt ausdrücklich bestätigt; kein Text dazu. Die Frage der Wirksamkeit der Vorgängerbedingung ("Endnutzer zahlen") nach Änderung des Textes habe ich nicht rechtlich bewertet.
- **Eine Puppe:** nicht gebaut; Aufwand und Qualität sind Schätzung.

## 9. three.js für die 3D-Figur (Nachtrag, 2026-12-17)

Der Nutzer hat three.js für die 3D-Figur Merlin freigegeben (FR-045, `research.md` R6, Nachtrag).

- **Paket `three` 0.187.0:** Lizenz MIT (Feld `license` im installierten Paket). Kein Konto, kein Dienst, läuft offline im Bundle; die Figur besteht aus Formen, die im Code entstehen, es werden keine Dateien nachgeladen. Es ist die einzige neue Laufzeitabhängigkeit; sie wird erst geladen, wenn eine Figur erscheint, und steht nicht im ersten Bündel der Seite.
- **Paket `@types/three` 0.187.0 (nur Entwicklung):** Lizenz MIT, liefert nur Typen für den strengen TypeScript-Modus und gelangt nicht ins Bündel. Seine eigenen Abhängigkeiten (Typen und Hilfsbibliotheken, darunter `@dimforge/rapier3d-compat`, Apache-2.0) sind ebenfalls nur Entwicklung.
- **Vorgabe 1 (keine proprietäre Software, kein Konto-Zwang):** erfüllt; MIT ist OSI-anerkannt, es gibt keine Anbieterbindung.
- **Grundlage der Entscheidung:** die Probe `app/pages/dev/wasm.vue` im Vault: WebGL 2 mit Grafikkarte (Apple GPU), 62 Bilder pro Sekunde, 7 von 7 gleichzeitigen Kontexten.

## Quellen

Alle Abrufe am 2026-12-17. Quellen mit (S) sind Sekundärquellen. Preise und Versionen ändern sich schnell.

### GSAP
- GSAP, Standard "No Charge" License (Rohtext gelesen): https://gsap.com/community/standard-license/
- GSAP, Preise: https://gsap.com/pricing/
- GSAP-Blog, Warum diese Lizenz (2016): https://gsap.com/blog/why-license
- GSAP-Blog, Version 3.13: https://gsap.com/blog/3-13/
- Webflow, Ankündigung: https://webflow.com/updates/gsap-becomes-free
- npm-Paket `gsap` 3.15.1 (Tarball: Feld `license`, Dateikopf, README): https://registry.npmjs.org/gsap/
- GitHub-Repository: https://github.com/greensock/GSAP
- OSI, Open Source Definition: https://opensource.org/osd
- OSI, Lizenzliste: https://opensource.org/licenses

### Rive und OpenRive
- Rive, Preise: https://rive.app/pricing
- Rive, Downloads: https://rive.app/downloads
- Rive, Editor verwenden: https://rive.app/docs/editor/get-rive
- Rive, CLI, Erste Schritte: https://rive.app/docs/cli/getting-started
- Rive, `.riv`-Format: https://rive.app/docs/runtimes/advanced-topic/format
- Rive, Export als Sicherung (`.rev`) (S, Suchauszug): https://rive.app/docs/editor/exporting/exporting-for-backup
- Rive, Nutzungsbedingungen (S, Suchauszug): https://rive.app/docs/legal/terms-of-service
- Rive, Laufzeiten: https://github.com/rive-app/rive-runtime und https://github.com/rive-app/rive-wasm
- OpenRive: https://github.com/UpstandPlatform/OpenRive und https://openrive.upstand.dev/

### Werkzeuge und Laufzeiten
- Glaxnimate: https://glaxnimate.org/ und https://invent.kde.org/graphics/glaxnimate
- Synfig: https://www.synfig.org/ ; Lottie-Export: https://synfig.readthedocs.io/en/latest/export/export_for_web_lottie.html (S, Suchauszug)
- Pencil2D: https://github.com/pencil2d/pencil
- OpenToonz: https://github.com/opentoonz/opentoonz
- Spine, Kauf und Lizenz: https://esotericsoftware.com/spine-purchase
- Godot, Web-Export: https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html
- Lottie-Spezifikation 1.0 (S): https://lottie.github.io/lottie-spec/1.0/single-page/ ; dotLottie 2.0: https://dotlottie.io/spec/2.0/
- ThorVG: https://github.com/thorvg/thorvg ; npm `@thorvg/webcanvas` und `@thorvg/lottie-player`: https://registry.npmjs.org/
- Rapier, Determinismus (JavaScript): https://rapier.rs/docs/user_guides/javascript/determinism ; npm `@dimforge/rapier2d`, `@dimforge/rapier2d-compat`
- Theatre.js: https://github.com/theatre-js/theatre ; npm `@theatre/core`, `@theatre/studio`
- MDN Browser Compat Data 8.1.13: https://www.npmjs.com/package/@mdn/browser-compat-data
- nixpkgs-Versionen und Lizenzen (lokale Auswertung): Inkscape, Blender, Glaxnimate, Synfig, Pencil2D, Godot

### haex-vault und Erweiterungen (Dateien im jeweiligen Repository)
- `haex-vault`: `src-tauri/src/extensions/protocol/csp.rs`, `csp_tests.rs`, `src-tauri/src/extensions/mime.rs`, `src/components/extensions/ExtensionFrame.vue`, `specs/017-extension-host/research.md` (R12); Commit `f018f45dc` (2026-10-22)
- `haextension`: `specs/020-haex-doom/` (`research.md`, `tasks.md`, `contracts/host-frame.md`)
- `@haex-space/vault-sdk` 6.4.1 (ISC): README (Abschnitte zu Backend und `'wasm-unsafe-eval'`)
- Dieses Projekt: `DESIGN.md` Abschnitt 10, `app/pages/dev/wasm.vue`

### Higgsfield
- Nutzungsbedingungen: https://higgsfield.ai/terms
- Hilfe, Eigentum und kommerzielle Nutzung: https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially
- Hilfe, Soul ID: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-create-and-use-a-soul-id-character
- MCP: https://higgsfield.ai/mcp
- API-Dokumentation: https://docs.higgsfield.ai/docs
