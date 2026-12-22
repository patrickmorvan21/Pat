"use client";

import { useState } from "react";
import { IntroBouton } from "@/components/Boutons";
import { SignaturePad, SIG_H, SIG_TOP, SIG_W, type Marque } from "@/components/Signature";
import { assetUrl } from "@/lib/assets";
import { PACTE } from "@/lib/oeil/livre";
import { haptic } from "@/lib/settings";

/**
 * LE PACTE — même parchemin, même plume, même signature que l'ancien jeu
 * (maquettes 3700:863 et 3706:906). Seul le texte change : il dit qui signe,
 * pour qui, et combien de temps.
 */
export default function PagePacte({ onSceller }: { onSceller: (signature: string) => void }) {
  const [marque, setMarque] = useState<Marque | null>(null);
  const [trace, setTrace] = useState(false);
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[230px] justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- trame, jamais optimisée */}
        <img
          src={assetUrl("assets/pacte_plume_c.png")}
          alt=""
          aria-hidden
          className="h-[230px] w-[389px] max-w-none shrink-0 object-cover object-bottom"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
      <div className="absolute inset-0 flex flex-col">
        <div className="relative mt-auto h-[848px] w-[390px] shrink-0 self-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG de trame, jamais optimisé */}
          <img
            src={assetUrl("assets/pacte_parchemin_a.svg")}
            alt=""
            aria-hidden
            className="pointer-events-none absolute top-[84px] left-[1px] h-[540px] w-[388px]"
          />
          <h1
            className="absolute inset-x-0 top-[152px] text-center text-[30px] leading-[1] text-[var(--color-bg)]"
            style={{ fontFamily: "var(--font-title)" }}
          >
            Le Pacte
          </h1>
          <div className="absolute top-[214px] left-[60px] flex w-[272px] flex-col gap-[20px]">
            {PACTE.map((c) => (
              <p key={c} className="text-center font-mono text-[13px] leading-[1.35] text-[var(--color-bg)]">
                {c}
              </p>
            ))}
          </div>
          <div className="absolute left-[45px]" style={{ top: SIG_TOP, width: SIG_W, height: SIG_H }}>
            <SignaturePad onMarque={setMarque} onDebut={() => setTrace(true)} />
            {!trace && (
              <p className="touch-hint pointer-events-none absolute inset-0 flex items-center justify-center text-center font-mono text-[13px] leading-[1.3] text-[var(--color-bg)]">
                Signe avec ton doigt
              </p>
            )}
          </div>
        </div>
      </div>
      {marque && (
        <div className="absolute bottom-[32px] left-[calc(50%-150px)] w-[299px]">
          <IntroBouton
            plein
            blanc
            label="Sceller le pacte"
            onClick={() => {
              haptic(14);
              onSceller(marque.image);
            }}
          />
        </div>
      )}
    </>
  );
}
