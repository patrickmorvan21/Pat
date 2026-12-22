"use client";

import { useEffect } from "react";
import TouchHint from "@/components/TouchHint";
import { assetUrl } from "@/lib/assets";

/**
 * ÉCRAN D'ACTE (Figma 2245:13747) — après le pacte, avant la zone.
 *
 * ⚠️ « Les Lisières » n'est PAS un autre nom des Landes, et la question est
 * CLOSE depuis le 10/08 : Les Lisières sont l'ACTE I, Les Landes une ZONE
 * dedans. L'acte se nomme sur ce carton, la zone se nomme partout ailleurs.
 * Ne pas rouvrir.
 *
 * L'acte II aura son propre visuel (annoncé par Patrick, pas encore fourni) :
 * la table ci-dessous est là pour l'accueillir sans toucher au composant —
 * les visuels d'acte vivent dans le Drive sous `Assets/IMG/3 actes`.
 */
/** Un carton : eyebrow · titre · sous-ligne facultative · visuel facultatif. */
export type Carton = { eyebrow: string; title: string; sous?: string; image?: string };

const ACTES: Carton[] = [
  { eyebrow: "• LE DOMAINE •", title: "Les Lisières", image: "assets/scene_landes_frise_montagnes_pleine_b.png" },
];

/**
 * LE CARTON DE FIN DE DÉMO (décision Patrick 12/09). Depuis ce jour une vie
 * traverse les zones (lib/zones.ts) ; tant que la zone suivante n'est pas
 * écrite, la Descente des Landes s'arrête sur ce carton, puis la démo finit
 * comme avant (accueil). Il dit qu'une suite existe — ce que la prose du
 * monde n'a pas le droit de dire (playtest du 12/08), et que seul un carton,
 * hors fiction, peut. Le visuel est celui de l'ACTE : les Salines sont dans
 * l'Acte I, elles n'ont pas encore d'image à elles.
 */
/**
 * L'ENTRÉE DANS UNE ZONE SE NOMME (retour Patrick 13/09 : « les gens qui
 * découvrent la zone ne savent pas ce qu'est la croûte ? »).
 *
 * Même grammaire que le carton d'acte : on annonce où l'on met les pieds
 * avant le premier écran. La sous-ligne porte le sous-titre que la bible
 * donne à l'environnement — « le fond du lac » —, c'est-à-dire la seule
 * chose qui rend lisibles les quais, la barge échouée, le radeau sans eau
 * et le héron. Le carton NOMME ; c'est la narration d'ouverture qui fait
 * sentir (voir `rive-haute`).
 */
export const CARTON_SALINES: Carton = {
  eyebrow: "• ACTE I · ZONE 2 •",
  title: "Les Salines",
  sous: "La Croûte — le fond du lac.",
};

export const CARTON_ZONE_A_VENIR: Carton = {
  eyebrow: "• ACTE I · ZONE 2 •",
  title: "Les Salines",
  sous: "À venir.",
};

export function ActeScreen({
  acte = 0,
  carton,
  inline,
  onDone,
}: {
  acte?: number;
  /** Remplace l'acte : un carton quelconque (fin de démo, zone suivante…). */
  carton?: Carton;
  /** Rendu en OVERLAY du cadre courant (depuis le jeu) au lieu d'un plein écran. */
  inline?: boolean;
  onDone: () => void;
}) {
  const acteDef = ACTES[Math.min(acte, ACTES.length - 1)];
  const a = carton ?? acteDef;
  // Un carton sans visuel emprunte celui de l'acte — c'est toujours l'acte.
  const image = a.image ?? acteDef.image ?? ACTES[0].image!;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") onDone();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  const cadre = (
    <div
      onClick={onDone}
      data-carton={carton ? "zone" : "acte"}
      className={`phone-frame relative flex shrink-0 cursor-pointer flex-col overflow-clip ${
        inline ? "h-full w-full" : "h-[841px] max-h-[100dvh] w-[390px]"
      }`}
      style={{ background: "var(--color-accent)" }}
    >
      {/* Le titre est POSÉ SUR l'orange, en charbon — l'illustration démarre
          à la même hauteur mais son ciel est orange, donc le texte porte. */}
      <div className="absolute inset-x-0 top-[196px] z-[1] text-center">
        <p className="font-mono text-[9px] font-bold tracking-[2.5px] text-[var(--color-bg)]">
          {a.eyebrow}
        </p>
        <h1
          className="mt-[8px] text-[34px] leading-[1] text-[var(--color-bg)]"
          style={{ fontFamily: "var(--font-title)" }}
        >
          {a.title}
        </h1>
        {a.sous && (
          <p className="mt-[10px] font-mono text-[11px] uppercase tracking-[2px] text-[var(--color-bg)]">
            {a.sous}
          </p>
        )}
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element -- rendu pixelated, jamais optimisé par next/image */}
      <img
        src={assetUrl(image)}
        alt=""
        /* Toute la largeur (24/09) : la frise est une source de 1000 px, la
           servir à 402 ou à 390 n'est qu'un autre facteur de réduction. Figée
           à 390 et posée à gauche, elle laissait une bande orange à droite,
           sur ses montagnes charbon. */
        className="absolute inset-x-0 top-[224px] h-[390px] w-full object-cover"
        style={{ imageRendering: "pixelated" }}
      />
      {/* Sous la frise, le charbon reprend jusqu'en bas. */}
      <div className="absolute inset-x-0 bottom-0 top-[610px] bg-[var(--color-bg)]" />

      <TouchHint />
    </div>
  );

  // En overlay : par-dessus le cadre du jeu, comme la Révélation ou la mort.
  if (inline) return <div className="absolute inset-0 z-[60]">{cadre}</div>;
  return <main className="flex min-h-dvh items-center justify-center">{cadre}</main>;
}
