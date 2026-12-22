"use client";

import { useState } from "react";
import { FooterLink, HomeCta } from "@/components/Boutons";
import { HeroGeolier } from "@/components/HeroGeolier";
import { BoutonNav } from "@/components/NavIcons";
import OptionsLivre from "@/components/oeil/OptionsLivre";
import { assetUrl } from "@/lib/assets";
import { chapitre } from "@/lib/oeil/livre";
import type { Partie } from "@/lib/oeil/etat";

/** L'accueil : le même écran que l'ancien jeu, avec moins de portes. */
export default function Accueil({
  partie,
  onCommencer,
  onReprendre,
}: {
  partie: Partie | null;
  onCommencer: () => void;
  onReprendre: () => void;
}) {
  const [options, setOptions] = useState(false);
  // Un petit téléphone : le Geôlier se tasse, les boutons restent à l'écran.
  const [court] = useState(() => window.innerHeight < 720);
  const vole = partie?.objets.includes("oeil");
  return (
    <div className="absolute inset-0 flex flex-col">
      <HeroGeolier height={court ? 232 : undefined} />
      <div className="flex flex-1 flex-col items-center px-[24px] pt-[34px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="PACTUM" src={assetUrl("assets/pactum_logo.png")} className="block w-[197px] select-none" />
        <p className="mt-[14px] text-center font-mono text-[13px] leading-[1.5] text-[var(--color-ink)]">
          Tu choisis. Le dé décide.
          <br />
          {vole ? "Lui, il te cherche." : "Lui, il regarde."}
        </p>
        <div className="mt-[28px] flex w-[298px] flex-col gap-[12px]">
          {partie ? (
            <>
              <HomeCta label="REPRENDRE" onClick={onReprendre} />
              <HomeCta secondary label="RECOMMENCER" onClick={onCommencer} />
              <p className="text-center font-mono text-[11px] leading-[1.4] text-[var(--color-ink)] opacity-50">
                {chapitre(partie.page)}
              </p>
            </>
          ) : (
            <HomeCta label="COMMENCER" onClick={onCommencer} />
          )}
        </div>
        <div className="mt-auto flex flex-col items-center gap-[14px] pb-[26px]">
          <FooterLink label="OPTIONS" onClick={() => setOptions(true)} />
        </div>
      </div>
      {options && (
        <div className="absolute inset-0 z-[9] flex flex-col bg-[var(--color-bg)]">
          <div className="flex items-center justify-between px-[15px] pb-[11px] pt-[calc(env(safe-area-inset-top,0px)+11px)]">
            <span className="text-[12px] font-medium uppercase tracking-[2.4px] text-[var(--color-ink)]">
              Options
            </span>
            <BoutonNav icone="croix" label="Fermer" onClick={() => setOptions(false)} />
          </div>
          <div className="flex-1 overflow-y-auto pb-[24px]">
            <OptionsLivre />
          </div>
        </div>
      )}
    </div>
  );
}
