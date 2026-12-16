# Nachfolgearbeiten

Arbeiten, die nicht zu Feature 001 gehören, aber aus ihm folgen.

## Vault-Anbindung in eine gemeinsame Stelle herauslösen

`app/stores/haexvault.ts`, `app/stores/ui/index.ts` und `app/lib/sandbox/memoryStorage.ts` sind Kopien aus dem Projekt haexmas, dieselben Bausteine gibt es auch in haex-notes. Merlin ist damit die dritte Kopie. Entscheidung für Feature 001: kopieren, nicht vorab verallgemeinern. Nachfolgearbeit: die Anbindung (Migrationen registrieren, Datenbank öffnen, Thema und Sprache aus dem Vault übernehmen, Speicher im Arbeitsspeicher für den Rahmen ohne `allow-same-origin`) in `vault-sdk` oder `haex-ui` herauslösen und in allen drei Projekten durch den gemeinsamen Baustein ersetzen. Die Kopien unterscheiden sich nur darin, dass Merlin die Dokumentenablage von haexmas (`docStorage`) nicht hat.
