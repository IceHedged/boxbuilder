# Skill stab-binding (versie voor Bound 0.7)

Plan 0.7, S3b (besluit B8): de Claude-skill gebruikt de opdrachtregel van Bound (`scripts/bound.mjs`, gebouwd uit
`src/stab` met `npm run build:cli`) in plaats van de Python-toolkit `jsb`. Uitvoer en bestandsnamen zijn gelijk aan
`jsb` (getest in `tests/stab/s3b-cli.test.ts` tegen de uitvoer van de Python-versie; de regressietests van de skill
zijn overgezet in `tests/stab/s3b-skill.test.ts`).

Inhoud: `SKILL.md`, `references/` (ongewijzigd uit stab-binding), `examples/`, `scripts/bound.mjs` (+ `xhr-sync-worker.js`,
nodig voor jsdom), `assets/fonts/`. Om de skill te installeren: deze map als zip uploaden. Node.js 18 of nieuwer.
