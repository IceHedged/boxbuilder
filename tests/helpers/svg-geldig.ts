/** De elementen die een attribuut twee keer hebben: zulke SVG is niet geldig, en de browser tekent dan niets (0.9.14). */
export const dubbeleAttributen = (svg: string): string[] =>
  (svg.match(/<[a-z][^<>]*>/gi) ?? []).filter((element) => {
    const namen = [...element.matchAll(/\s([\w:-]+)="[^"]*"/g)].map((m) => m[1]);
    return new Set(namen).size !== namen.length;
  });
