# Quickstart: Merlin prüfen (Feature 001)

Wie man belegt, dass das Feature trägt. Die Befehle entstehen mit dem Gerüst (Schritt S0 im Plan); bis dahin sind sie **geplant**, nicht vorhanden. Verträge und Datenmodell: [contracts/](contracts/), [data-model.md](data-model.md).

## Voraussetzungen

- Nix-Umgebung des Projekts (`flake.nix`): Node und pnpm kommen aus ihr, keine globale Installation.
- Für die Oberfläche: ein haex-vault mit Entwicklermodus für Erweiterungen. Merlin läuft nur im Vault, nicht allein im Browser (wie `haexmas`).
- Für den Abgleich (Szenario 8): ein zweites Gerät mit demselben Vault und aktivierter Synchronisation.
- Manifest-Schlüssel erzeugt (Nutzer, siehe research.md R7). Vorher gibt es keine Datenbank.

## A. Logik ohne Vault (automatisch)

```bash
nix develop
pnpm install
pnpm check            # Lint, Typen, check:design, alle Tests
pnpm content:verify   # Freigabe-Tor: Varianten, Eigenschaften, Fehlerliste, verified.json
```

Erwartet:

| Prüfung | Beleg für |
| ------- | --------- |
| Prüfer-Tests grün, Kreuzprobe grün | FR-007, FR-008, FR-027 |
| Satz fehlerhafter Wege: erste ungültige Zeile in ≥ 90 % richtig | SC-010, FR-028 |
| Satz gültiger, abweichender Wege: ≥ 95 % nicht falsch | SC-011, FR-029 |
| `content:verify` ohne Fehler, jeder Typ ≥ 25 Varianten, alle bestehen | SC-002, SC-012, FR-031 |
| Test „Sterne nie entzogen, nur durch Verstehen“ | SC-014, FR-033 |
| Test Zeitplan mit fester Uhr: am Folgetag fällig | SC-008, FR-015 |
| Test Abgleich (zwei Versuchsmengen vereinigt): kein Versuch fehlt, gleiche Sterne | SC-013, FR-032 |
| `check:design` und Quelltext-Test für Bewegung ohne Fund | DESIGN.md §9, FR-036 |
| Test der Sprachdateien (gleiche Schlüssel, keine fest eingebauten Texte) | Mehrsprachigkeit der Oberfläche |

## B. Szenarien im Vault (von Hand)

Start: `pnpm ext:dev` (Port aus `haextension.config.json`), im Vault den Projektordner als Entwicklungsversion laden.

1. **Einheit durcharbeiten (Story 1, SC-001, SC-009).** Referenz-Einheit „Normalparabel verschieben“ öffnen, ohne Hilfe durchgehen. Erwartet: sechs Phasen in Reihenfolge; in der Theorie erst Vorhersage, dann Darstellung verändern; in der geführten Übung sofortige Rückmeldung je Zeile; Abschlussabruf ohne Hilfen; danach ★1. Zeit ≤ 15 Minuten. Kurze Rückfrage an den Schüler (qualitativ).
2. **Lösungsweg (Story 2).** Eine Gleichung in der freien Übung in Zeilen lösen. Erwartet: bis „Abgeben“ keine Bewertung der Zeilen (nur unlesbare Eingaben am Feld), danach die erste fehlerhafte Zeile mit Fehlerart, Folgefehler ruhiger; verbessern und erneut abgeben; danach Musterlösung. Aufgabe und Lösung als Tabs, die Aufgabenstellung steht auf jeder Lösungsseite (FR-038).
3. **Ganzes Thema (Story 3).** Übersicht: alle sieben Stoffgebiete mit Sternen, beliebige Reihenfolge wählbar (FR-005, FR-016). Eine Einheit außer der ersten wählen und abschließen.
4. **Themen-Check (Story 4, SC-007).** Mit Gebieten starten, die noch niemand bearbeitet hat: Merlin erklärt, dass er dann Standortbestimmung ist. Nach dem Check zeigt die Auswertung je Gebiet den Anteil ohne Hilfe, in unter einer Minute sind zwei bis drei schwächste Gebiete erkennbar, von dort startet eine passende Einheit.
5. **Wiederholung (Story 5, SC-008).** Einheit abschließen, am nächsten Tag Merlin öffnen. Erwartet: die Sitzung beginnt mit fälligen Aufgaben dieser Einheit als **neue Varianten** (3 bis 5).
6. **Tagesziel (SC-015).** Ziel „eine Einheit“ wählen, Einheit abschließen. Erwartet: „Für heute fertig“ als ruhige Karte; ohne Zusatzschritt weiterarbeiten möglich; keine Benachrichtigung von Merlin aus.
7. **Bewegung (SC-016).** Animationen in den Einstellungen abschalten, dann mit Systemeinstellung „Bewegung reduzieren“ prüfen. Erwartet: keine dekorative Animation in irgendeiner Ansicht, alle Funktionen unverändert.
8. **Abgleich (SC-013).** Auf zwei Geräten unabhängig je mindestens fünf Versuche, dann Abgleich über die Vault-Synchronisation. Erwartet: kein Versuch fehlt, beide Geräte zeigen dieselben Sterne.
9. **Offline (SC-005).** Netz trennen, alles Obige wiederholen. Erwartet: alle Funktionen verfügbar, kein Netzwerkaufruf von Merlin.
10. **Geräte (DESIGN.md).** Das Szenario 1 auf Computer, Tablet (Touch) und Smartphone. Erwartet: Bedienflächen auf dem Tablet groß genug, Bildschirmtastatur verdeckt die aktive Zeile nicht, Aufgabe und Lösung auf dem Smartphone als Tabs.
11. **Verbotene Mechanismen (SC-006).** Durchsicht der Oberfläche gegen FR-018: keine Serien, Leben, Ranglisten, Vergleiche, kaufbaren Vorteile, Belohnung für bloße Teilnahme.
12. **Fremdes Material (FR-021).** `git ls-files` enthält keine Fotos, Scans oder Kopien der privaten Aufzeichnungen.

## C. Was dieser Plan nicht belegt

- Die Wirkung auf das Lernen (Forschungszahlen sind Hypothesen, siehe Spec Assumptions). Beleg ist die Rückfrage an den Schüler (SC-009) und Beobachtung.
- Das Verhalten des Vault-Abgleichs im Detail, bis Szenario 8 gelaufen ist (research.md R2).
