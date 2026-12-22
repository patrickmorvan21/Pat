"use client";

import { SANTE_MAX } from "@/lib/oeil/etat";

/**
 * LA SANTÉ — cinq carrés, toujours là, en haut à gauche. Le même cadre que le
 * bouton du menu, à la même hauteur, de l'autre côté de l'écran. Un carré
 * plein est un carré qu'il te reste. Celui qu'on vient de perdre clignote.
 */
export default function Sante({ valeur, blesse }: { valeur: number; blesse: boolean }) {
  return (
    <div
      role="img"
      aria-label={`Santé : ${valeur} sur ${SANTE_MAX}`}
      className="absolute top-[calc(env(safe-area-inset-top,0px)+11px)] left-[10px] z-[5] flex h-[32px] items-center gap-[5px] border border-solid border-[var(--color-ink)] bg-[var(--color-bg)]/80 px-[9px]"
    >
      {Array.from({ length: SANTE_MAX }, (_, i) => (
        <span
          key={i}
          className={`block size-[7px] ${
            i < valeur
              ? "bg-[var(--color-ink)]"
              : `border border-solid border-[var(--color-ink)]/30 ${blesse && i === valeur ? "carre-perdu" : ""}`
          }`}
        />
      ))}
    </div>
  );
}
