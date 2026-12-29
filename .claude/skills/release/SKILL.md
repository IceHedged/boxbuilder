---
name: release
description: Een nieuwe versie van Bound uitbrengen (versie, changelog, pull request, .msi).
---

1. Zet de versie in de vijf bestanden: `package.json`, `package-lock.json` (twee keer), `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`. De test `tests/start/s0-bound.test.ts` noemt de versie ook.
2. Schrijf een nieuwe kop bovenaan `CHANGELOG.md`.
3. Draai alles:
   ```bash
   npm run controle:volledig
   ```
4. Zet het pull request op "klaar". Start in GitHub de workflow "Bouwen en testen" met de knop "Run workflow" op de branch.
5. Alles groen: de .msi staat bij die run onder Artifacts (`bound-msi`). De gebruiker test hem.
6. De gebruiker klikt op "Merge" (Create a merge commit). De push naar `main` maakt de tag en de release. Zet zelf geen tag.
