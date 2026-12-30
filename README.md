# Study Hub

Lern-App für Schülerinnen und Schüler: planen, verstehen, wiederholen. Läuft im Browser auf Handy, Tablet und Laptop, auch offline.

- `src/core/` Lern-App, `src/cloud/` Anmeldung, Familie, Speichern und Abgleich
- `src/cloud/60-apple.js` und `apple.css`: Bedienung und Aussehen nach den Apple-Richtlinien (Tab-Leiste, Blätter, Zurück, große Schrift, VoiceOver)
- `test/`: Browser-Tests, darunter Bedienung (`nav`), alle Bildschirme (`apple`) und Schadcode in Textfeldern (`inject`)
- `supabase/functions/account/` legt Zugänge an (nur mit Code) und löscht Konten
- Bauen: `npm ci && node tools/build.mjs`, Ergebnis in `dist/`. Die fertige Seite liegt im Branch `gh-pages`.

Der Schlüssel in `tools/build.mjs` ist der öffentliche Schlüssel von Supabase. Daten sind durch Zugriffsregeln in der Datenbank geschützt.
