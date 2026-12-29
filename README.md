# Study Hub

Lern-App für Schülerinnen und Schüler: planen, verstehen, wiederholen. Läuft im Browser auf Handy, Tablet und Laptop, auch offline.

- `src/core/` Lern-App, `src/cloud/` Anmeldung, Familie, Speichern und Abgleich
- `supabase/functions/account/` legt Zugänge an (nur mit Code) und löscht Konten
- Bauen: `npm ci && node tools/build.mjs`, Ergebnis in `dist/`. Die fertige Seite liegt im Branch `gh-pages`.

Der Schlüssel in `tools/build.mjs` ist der öffentliche Schlüssel von Supabase. Daten sind durch Zugriffsregeln in der Datenbank geschützt.
