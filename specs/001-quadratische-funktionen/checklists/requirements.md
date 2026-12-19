# Specification Quality Checklist: Merlin, Fundament und erstes Thema quadratische Funktionen

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-16
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- Der Marker in FR-005 ist am 2026-12-16 aufgelöst (siehe Clarifications in der Spec): Merlin ist themenorientiert, ohne Klassenarbeits-Termine; Klassenarbeits-Plan und Probearbeit sind entfallen, an ihre Stelle tritt der Themen-Check ohne Termin.
- Clarify, Frage 1 (2026-12-16): Antwortformen als Mischform; zusätzlich neue Story 2 und FR-025 bis FR-030 für Lösungswege mit Schrittprüfung. Stories 2 bis 4 sind zu 3 bis 5 umnummeriert. SC-010 und SC-011 sind neu.
- Clarify, Frage 2 (2026-12-16): Wiederholung stellt neue Varianten des gleichen Aufgabentyps. Neu: FR-031, SC-012, Entität Aufgabentyp; FR-015 und Story 5 angepasst. Der Zahlenwert von SC-012 (10 Varianten) ist eine Annahme.
- Clarify, Frage 3 (2026-12-16): Lernstand liegt im Vault, Abgleich nur über die Vault-Synchronisation, wenn aktiviert. FR-020 umformuliert; neu FR-032, SC-013 und ein Randfall „Zwei Geräte“. Die Aussage „Merlin sendet selbst nichts“ ist zusagbar, die Zusammenführbarkeit des Lernstands muss der Plan klären.
- Clarify, Frage 4 (2026-12-16): Fortschritt als bis zu fünf Sterne je Stoffgebiet (Wunsch des Nutzers, Vorbild Lern-Apps), nur für nachgewiesenes Verstehen, nie abgezogen. Neu: FR-033, FR-034, SC-014. Die Schwellen für Stern 1 bis 5 sind Startwerte, die Sterne 4 und 5 bedeuten zusätzlichen Inhaltsaufwand.
- Clarify, Frage 5 (2026-12-16): Der Schüler wählt zu Sitzungsbeginn sein Tagesziel (nur Wiederholung, eine Einheit, zwei Einheiten) mit Voreinstellung. FR-017 umformuliert; neu: Szenario 4 in Story 5, Entität Sitzung, SC-015.
- Design-Init (2026-12-16): neu FR-035 (Merlin als dezenter Begleiter), FR-036 (Animationen begrenzt und abschaltbar), SC-016, Annahmen zu Geräten und zu Feature 003 (Avatar-Items). Die Gestaltung steht in `DESIGN.md`.
- FR-023 nennt haex-vault bewusst: Es ist eine vom Nutzer vorgegebene Plattform-Randbedingung, keine Implementierungsentscheidung. Wie Merlin sie nutzt, regelt der Plan.
- SC-009 ist qualitativ (Rückfrage an den Schüler), weil es für das Kind keine Vergleichsmessung gibt.
- Zahlenwerte zu Einheitenlänge, Aufgabenzahl und Wiederholungsabständen sind Hypothesen aus `docs/research/02-lernwissenschaft.md` und in den Assumptions als solche gekennzeichnet.
- Mögliche Schreibfehler in den privaten Aufzeichnungen (D ≤ 0, (x − d)² gegen (x + d)², Vorzeichen bei der quadratischen Ergänzung) stehen in den Assumptions und sind vor der Inhaltsfreigabe zu klären.
- Design-Review (2026-12-16): neu FR-037 (Zeitpunkt der Rückmeldung zu Zeilen: geführte Übung sofort, sonst nach „Abgeben“, danach verbessern und erneut abgeben), FR-038 (Aufgabe und Lösung getrennt erreichbar, Lösung mehrseitig, Aufgabenstellung auf jeder Seite sichtbar), Story 2 Szenarien 1 und 6 bis 8. Sterne sind gold. Bewusst abweichend vom Wunsch „Fehler erst am Ende“: In der geführten Übung bleibt die sofortige Rückmeldung, weil sich dort Fehler sonst einüben.
- Analyse (2026-12-16): FR-037 ergänzt um die Versuchsregel (ein Versuch je Abgabe einer Aufgabe, für die Sterne zählt die erste Abgabe, `submission_no` in `attempts`), Standardwerte der Einstellungen und der Fall „weniger als drei Wiederholungsaufgaben fällig“ in `data-model.md`. `tasks.md`: `MathText` in US1 mit Rückfall (lokale Kopie), Messtest SC-004, Freigabeaufgaben je Einheit für US1 und US2, Paketname `merlin` in T003, Aufgaben neu durchnummeriert (117).
