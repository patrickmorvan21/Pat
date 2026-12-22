"use client";

import { useState } from "react";
import { OptDivider, OptHelp, OptLabel, SegControl } from "@/components/MenuAtomes";
import { setStatsEnabled, track } from "@/lib/analytics";
import { loadSettings, mutateSettings, reinitialiserAides, type Settings } from "@/lib/settings";

/** Les réglages de l'ancien jeu qui ont encore un sens ici, et eux seuls. */
export default function OptionsLivre({ onRecommencer }: { onRecommencer?: () => void }) {
  const [s, setS] = useState<Settings>(() => loadSettings());
  const [aides, setAides] = useState(false);
  const [arme, setArme] = useState(false);
  function regler<K extends keyof Settings>(cle: K, val: Settings[K]) {
    setS(
      mutateSettings((x) => {
        x[cle] = val;
      }),
    );
    track("reglage_change", { reglage: cle, valeur: val }, { instant: cle === "stats" });
  }
  return (
    <div className="px-[15px] pt-[8px]">
      <OptLabel>Apparition du texte</OptLabel>
      <SegControl
        options={[
          { v: "lente", label: "lente" },
          { v: "normale", label: "normale" },
          { v: "instantanee", label: "instantanée" },
        ]}
        value={s.textReveal}
        onChange={(v) => regler("textReveal", v)}
      />
      <div className="mt-[24px]">
        <OptLabel>Taille</OptLabel>
        <SegControl
          options={[
            { v: "petit", label: "petit" },
            { v: "normal", label: "normal" },
            { v: "grand", label: "grand" },
          ]}
          value={s.textSize}
          onChange={(v) => regler("textSize", v)}
        />
      </div>
      <OptDivider />
      <OptLabel>Animations</OptLabel>
      <SegControl
        options={[
          { v: "completes", label: "complètes" },
          { v: "reduites", label: "réduites" },
        ]}
        value={s.animations}
        onChange={(v) => regler("animations", v)}
      />
      <div className="mt-[24px]">
        <OptLabel>Statistiques anonymes</OptLabel>
        <SegControl
          options={[
            { v: "oui", label: "oui" },
            { v: "non", label: "non" },
          ]}
          value={s.stats ? "oui" : "non"}
          onChange={(v) => {
            regler("stats", v === "oui");
            setStatsEnabled(v === "oui");
          }}
        />
        <OptHelp>Quels choix, où l&apos;on s&apos;arrête. Jamais ton nom, jamais ton adresse.</OptHelp>
      </div>
      <div className="mt-[24px]">
        <button
          type="button"
          onClick={() => {
            reinitialiserAides();
            setAides(true);
          }}
          className="font-mono text-[13px] text-[var(--color-ink)] underline"
        >
          Réafficher les aides
        </button>
        <OptHelp>{aides ? "C'est fait." : "L'aide du dé reviendra au prochain lancer."}</OptHelp>
      </div>
      {onRecommencer && (
        <>
          <OptDivider />
          <button
            type="button"
            onClick={() => (arme ? onRecommencer() : setArme(true))}
            className="font-mono text-[13px] text-[var(--color-ink)] underline"
          >
            {arme ? "Confirmer : tout reprendre au début ?" : "Recommencer l'histoire"}
          </button>
          <OptHelp>Ta partie est enregistrée toute seule. Tu peux fermer le jeu quand tu veux.</OptHelp>
        </>
      )}
    </div>
  );
}
