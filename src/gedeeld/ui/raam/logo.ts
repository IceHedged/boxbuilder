// Plan 0.9.8, hoofdstuk 6 (LG2–LG6, IN6): het logo van Bound in de UI. De bron staat in img/logo/ en verandert
// niet; hier wordt de vaste kleur currentColor, zodat het logo het thema volgt zoals een icoon (IR1).
import vol from "../../../../img/logo/bound-logo.svg?raw";
import klein from "../../../../img/logo/bound-logo-klein.svg?raw";

export type LogoSoort = "vol" | "klein";

function maak(svg: string): string {
  return (
    svg
      // zonder <metadata> (C2PA), zoals de iconen: die tekst kwam anders in de naam van een knop met het logo
      .replace(/<metadata>[\s\S]*?<\/metadata>/g, "")
      .replace(/ xmlns:c2pa="[^"]*"/, "")
      // IN6: de vaste inkt van de bron wordt de kleur van de tekst eromheen
      .replace(/ fill="[^"]*"/g, ' fill="currentColor"')
      // LG8: sier; de maat komt van het vak eromheen
      .replace("<svg ", '<svg aria-hidden="true" focusable="false" width="100%" height="100%" ')
      .trim()
  );
}

const LOGOS: Record<LogoSoort, string> = { vol: maak(vol), klein: maak(klein) };

/** De SVG-tekst van het logo: "vol" (met binnenlijnen) of "klein" (het silhouet, voor kleine maten; VK5 a). */
export function logoSvg(soort: LogoSoort): string {
  return LOGOS[soort];
}
