"use client";

/**
 * « L'ŒIL VOLÉ » — la racine du livre : l'accueil, le pacte, puis les pages.
 *
 * Un seul cadre pour tout, jamais démonté : le voile de pixels y vit, et le dé
 * s'y accroche. Les écrans, eux, se succèdent dedans.
 */

import { useCallback, useEffect, useState } from "react";
import { ActeScreen } from "@/components/ActeScreen";
import VoilePixels, { useVoile } from "@/components/VoilePixels";
import Accueil from "@/components/oeil/Accueil";
import PageLivre from "@/components/oeil/PageLivre";
import PagePacte from "@/components/oeil/PagePacte";
import { initAnalytics, registerEcran, registerProps, track } from "@/lib/analytics";
import {
  chargerPartie,
  effacerPartie,
  nouvellePartie,
  sauverPartie,
  type Partie,
} from "@/lib/oeil/etat";
import { PAGES, blocsDe, pageConnue, type Issue } from "@/lib/oeil/livre";
import { applySettingsToDom, loadSettings } from "@/lib/settings";

type Phase = "attente" | "accueil" | "pacte" | "jeu";

export default function Livre() {
  const [phase, setPhase] = useState<Phase>("attente");
  const [partie, setPartie] = useState<Partie | null>(null);
  /** Compte les pages tournées : c'est ce qui fait recommencer la lecture. */
  const [tour, setTour] = useState(0);
  /** Un carré vient d'être perdu : il clignote sur la page où l'on arrive. */
  const [blesse, setBlesse] = useState(false);
  const { etat: voile, transiter, onFini } = useVoile();

  useEffect(() => {
    applySettingsToDom();
    initAnalytics({ stats: loadSettings().stats });
    // Le livre ne se compte pas dans une partie de l'ancien jeu.
    registerProps({ run_id: `oeil-${Math.random().toString(36).slice(2, 10)}` });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- miroir du localStorage, une seule fois au montage (illisible au rendu statique)
    setPartie(chargerPartie(pageConnue));
    setPhase("accueil");
  }, []);

  const ecran = phase === "jeu" && partie ? partie.page : phase;
  useEffect(() => registerEcran(`oeil/${ecran}`), [ecran]);

  const poser = useCallback((p: Partie) => {
    setPartie(p);
    sauverPartie(p);
  }, []);

  function commencer() {
    effacerPartie();
    setPartie(null);
    transiter(() => setPhase("pacte"));
  }

  function sceller(signature: string) {
    track("oeil_pacte", {});
    transiter(() => {
      poser(nouvellePartie(signature));
      setBlesse(false);
      setTour((t) => t + 1);
      setPhase("jeu");
    });
  }

  function tourner(choix: string, issue: Issue, rate: boolean) {
    if (!partie) return;
    const page = PAGES[issue.vers];
    track("oeil_choix", { page: partie.page, choix, rate, vers: issue.vers });
    poser({
      ...partie,
      page: issue.vers,
      suite: blocsDe(issue, partie),
      cartonVu: false,
      sante: Math.max(0, partie.sante - (rate ? 1 : 0)),
      objets: [...new Set([...partie.objets, ...(page.objets ?? [])])],
      faits: [...new Set([...partie.faits, ...(issue.faits ?? [])])],
      // Tourner la page n'est pas un choix.
      dernierChoix: choix === "suite" ? partie.dernierChoix : choix,
    });
    setBlesse(rate);
    setTour((t) => t + 1);
  }

  const page = partie ? PAGES[partie.page] : null;
  const carton = phase === "jeu" && partie && page?.carton && !partie.cartonVu ? page.carton : null;

  function finCarton() {
    if (!partie || !page) return;
    if (page.id === "fin") {
      track("oeil_fin", { choix: partie.dernierChoix, sante: partie.sante, faits: partie.faits.join(" ") });
      effacerPartie();
      setPartie(null);
      setPhase("accueil");
      return;
    }
    poser({ ...partie, cartonVu: true });
  }

  return (
    <main className="flex min-h-dvh items-center justify-center">
      <div className="phone-frame relative h-[848px] max-h-[100dvh] w-[390px] shrink-0 overflow-clip bg-[var(--color-bg)]">
        {phase === "accueil" && (
          <Accueil partie={partie} onCommencer={commencer} onReprendre={() => setPhase("jeu")} />
        )}
        {phase === "pacte" && <PagePacte onSceller={sceller} />}
        {carton && <ActeScreen inline carton={carton} onDone={finCarton} />}
        {phase === "jeu" && partie && !carton && (
          <PageLivre
            partie={partie}
            tour={tour}
            blesse={blesse}
            onTourner={tourner}
            onRecommencer={() => {
              effacerPartie();
              setPartie(null);
              setPhase("accueil");
            }}
          />
        )}
        <VoilePixels etat={voile} onFini={onFini} />
      </div>
    </main>
  );
}
