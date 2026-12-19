# Contract: Weitergabe eines Plans

Wie ein Klassenplan von der Lehrkraft zum Schüler kommt (FR-044, FR-046, R9). Grundlage sind die Kanäle von haex-vault (Spec 057) über `client.peers` und `client.contacts` der vault-sdk 6.6. Die Stände beider sind in research.md gepinnt.

## 1. Senden (Vault der Lehrkraft)

1. Die Lehrkraft baut einen Plan „Für meine Klasse“ und wählt „Weitergeben“.
2. `ContactPicker` sucht über `client.contacts.searchAsync(query)` und zeigt Name und Organisation. Merlin speichert davon nichts.
3. Für jeden gewählten Kontakt ruft Merlin `client.peers.inviteAsync(contactId, payload)` auf, mit:

   ```json
   { "kind": "merlin-plan", "plan": { …Plan nach plan-format.md… } }
   ```

4. `peers:invite-status` je Einladung:

   | Status | Was die Lehrkraft sieht |
   |---|---|
   | `accepted` | „Angekommen“; Merlin schließt den Kanal sofort (`closeAsync`) |
   | `declined` | „Abgelehnt“, ohne Wertung |
   | `not-installed` | „Merlin ist bei diesem Kontakt nicht installiert“ |
   | `unreachable` | „Gerade nicht erreichbar, später noch einmal versuchen“ |
   | `expired` | „Nicht angenommen“, mit der Möglichkeit, erneut zu senden |

5. Fehler (`PeerError`):
   - `too_large`: tritt nicht auf, weil `serializePlan` vorher prüft;
   - `contact_unknown`, `network_unavailable`, `limit`: als Toast mit dem Grund.

Merlin speichert keine Liste der Empfänger. Es gibt keinen Rückkanal (FR-044).

## 2. Empfangen (Vault des Schülers)

1. Die Vault fragt den Schüler in ihrem eigenen Dialog „[Name] lädt dich zu Merlin ein“. Merlin sieht davon nichts, bis er annimmt.
2. Merlin bekommt `peers:channel-opened` mit `from.name`, optional `from.contactId`, und `payload`.
3. Ist `payload.kind` nicht `merlin-plan`, schließt Merlin den Kanal und tut nichts. Sonst prüft es den Plan mit `parsePlan` und schließt den Kanal.
4. `PlanPreview` zeigt:
   - die Herkunft „Von [from.name]“;
   - Titel, Version und Lizenz;
   - die Etappen mit ihren Modulen;
   - die Zahl der fehlenden Module.

   Bei einem Prüffehler zeigt die Vorschau den Grund, und es gibt nur „Schließen“.
5. „Übernehmen“ schreibt die Zeile in `plans`:
   - mit `origin: "contact"`, `sender_name` aus `from.name` und `sender_contact_id` aus `from.contactId`, wenn vorhanden;
   - Gibt es die Plan-Kennung schon mit höherer Version, fragt Merlin vorher (FR-047). Mit niedrigerer oder gleicher Version ersetzt die neue sie ohne Rückfrage.
6. „Nicht übernehmen“ verwirft den Plan. Es geht keine Rückmeldung an die Lehrkraft.

Kommt eine Einladung, während Merlin nicht geöffnet ist, gilt, was die Vault für Einladungen festlegt (Spec 057). Merlin hält keine Warteschlange.

## 3. Datei

- **Export** (nur Pläne mit `origin: "self"`, die als Klassenplan markiert sind): `client.filesystem.saveFileAsync` mit `<id>-v<version>.merlin-plan.json`.
- **Import**: `client.filesystem.openFileAsync`, dann wie in Abschnitt 2 ab Schritt 3, mit `origin: "file"` und der Herkunft „Absender unbekannt“.

## 4. Berechtigungen

`haextension/manifest.json`:

```json
"permissions": {
  "peers": [{ "target": "*", "action": "connect" }],
  "contacts": [{ "target": "*", "action": "read" }]
}
```

Die genaue Schreibweise des Manifests richtet sich nach der vault-sdk am gepinnten Stand. Ein Test vergleicht das Manifest mit dieser Liste.

Lehnt der Nutzer die Kontaktberechtigung ab, bleibt das Empfangen möglich. Das Senden zeigt dann „Merlin darf deine Kontakte nicht lesen“ und verweist auf die Einstellungen der Vault.
