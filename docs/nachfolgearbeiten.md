# Nachfolgearbeiten

Arbeiten, die nicht zu Feature 001 gehören, aber aus ihm folgen.

## Vault-Anbindung in eine gemeinsame Stelle herauslösen

`app/stores/haexvault.ts`, `app/stores/ui/index.ts` und `app/lib/sandbox/memoryStorage.ts` sind Kopien aus dem Projekt haexmas, dieselben Bausteine gibt es auch in haex-notes. Merlin ist damit die dritte Kopie. Entscheidung für Feature 001: kopieren, nicht vorab verallgemeinern. Nachfolgearbeit: die Anbindung (Migrationen registrieren, Datenbank öffnen, Thema und Sprache aus dem Vault übernehmen, Speicher im Arbeitsspeicher für den Rahmen ohne `allow-same-origin`) in `vault-sdk` oder `haex-ui` herauslösen und in allen drei Projekten durch den gemeinsamen Baustein ersetzen. Die Kopien unterscheiden sich nur darin, dass Merlin die Dokumentenablage von haexmas (`docStorage`) nicht hat.

## Formelcode auf das gemeinsame Paket umstellen

`app/lib/formula/math.ts` und `app/lib/formula/formulaNotation.ts` samt Tests sind lokale Kopien aus `apps/haex-notes/app/lib/` im Repository haextension (Rückfall aus T001, weil das gemeinsame Formelpaket noch nicht existiert). Kopiert ist nur die Mathematik; Chemie (`mhchem`, `chemistry`) ist weggelassen, die Herkunft steht im Dateikopf. Nachfolgearbeit: sobald das Paket (T001, Repository haextension) veröffentlicht ist, die Kopien löschen und `MathText` und `TermAnswer` auf das Paket umstellen. Die Eingabe in `TermAnswer` geht auch dann durch `app/lib/checker/parse.ts`, `formulaNotation` liefert nur das LaTeX für die Vorschau. Die Abhängigkeit `mathjax-full` (3.2.2, wie in haex-notes) kommt dann aus dem Paket.

## Weitergabe von Plänen über Datenfreigaben statt Kanäle

Feature 002 gibt Klassenpläne über die Kanäle von haex-vault weiter (`client.peers`): Beide Seiten müssen erreichbar sein, und die Lehrkraft sendet jede Version neu. Sobald die Datenfreigaben von haex-vault (Spec 028) gebaut sind, gleicht die Vault geteilte Pläne ohne gleichzeitiges Online-Sein ab. Dann wird `app/lib/plan/share.ts` darauf umgestellt; das Planformat bleibt.

## Eigene Module von Lehrkräften

Feature 002 lässt Lehrkräfte Pläne nur aus vorhandenen Modulen bauen (FR-045). Eigene Module (Fertigkeit, Merksatz, Aufgaben) von Lehrkräften brauchen ein Austauschformat, eine Prüfung der Aufgabentypen (heute das Freigabe-Tor mit `verified.json`) und eine Lizenzangabe je Modul. Das ist eine eigene Spec.
