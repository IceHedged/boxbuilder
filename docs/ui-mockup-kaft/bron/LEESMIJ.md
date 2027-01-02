# Reliëf: bron en overname in Boxbuilder

| Hier | In Boxbuilder |
| --- | --- |
| `relief.ts` (rekenkern, geen DOM, geen three.js) | `src/boxbuilder/kern/bouwstenen/relief.ts` |
| `relief-lezen.ts` (SVG lezen met DOMParser) | `src/boxbuilder/ui/relief-lezen.ts` |
| `relief.test.ts` | `tests/relief.test.ts` |
| `index.ts` | niet nodig; alleen voor de bundel `kern-relief.js` |

Wijzig bij de overname alleen de imports: `@bb/kern/svgpad` wordt `../svgpad`, `@bb/kern/bouwstenen/vorm` wordt `./vorm`, en in `relief-lezen.ts` wordt `./relief` `../kern/bouwstenen/relief`.

`kern-relief.js` is de bundel van `index.ts` (esbuild, iife, naam `RELIEFKERN`, `@bb` = `src/boxbuilder`).
