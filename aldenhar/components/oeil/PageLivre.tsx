"use client";

/**
 * UNE PAGE DU LIVRE — l'écran de scène de l'ancien jeu, à l'identique : l'image
 * en haut, le texte qui s'écrit, trois boutons au plus. S'y ajoutent les cinq
 * carrés de santé, en haut à gauche.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { BandeauGeolier, CarteObtenu } from "@/components/Bandeau";
import { BoutonMenu } from "@/components/Boutons";
import ChoiceButton from "@/components/ChoiceButton";
import Die3D, { type RollRequest } from "@/components/Die3D";
import TouchHint from "@/components/TouchHint";
import TypedText from "@/components/TypedText";
import MenuLivre, { type Onglet } from "@/components/oeil/MenuLivre";
import Sante from "@/components/oeil/Sante";
import VisageDansLeNoir from "@/components/oeil/VisageDansLeNoir";
import { assetUrl } from "@/lib/assets";
import {
  HAUTEUR_ECRAN,
  OBJETS,
  PAGES,
  enEcrans,
  type Bloc,
  type Choix,
  type Issue,
} from "@/lib/oeil/livre";
import type { Partie } from "@/lib/oeil/etat";
import { tierIsFail, type Outcome } from "@/lib/paliers";
import { loadSettings } from "@/lib/settings";

/** Deux issues seulement : trois mots suffisent. */
const MOTS = {
  destin: "RÉUSSI",
  eclatante: "RÉUSSI",
  reussite: "RÉUSSI",
  justesse: "DE JUSTESSE",
  echec: "RATÉ",
  critique: "RATÉ",
  malediction: "RATÉ",
} as const;

const RIEN: Outcome = { word: "", fail: false, text: "" };

/** Le premier bloc qui s'écrit à partir de `i` (une carte d'objet se pose d'un
    coup, on passe donc par-dessus). */
function prochain(blocs: Bloc[], i: number): number {
  let k = i;
  while (k < blocs.length && blocs[k].dit === "objet") k += 1;
  return k;
}

/** La place réelle du texte sur CE téléphone, au-dessus des boutons de la page.
    Un petit écran ou un texte agrandi donne plus d'écrans, jamais un texte
    caché sous les boutons. Mesurée une fois par page. */
function mesurer(boutons: number): { place: number; corps: number } {
  const vh = Math.min(848, window.innerHeight);
  const image = vh > 760 ? Math.min(352, vh * 0.44) : Math.max(180, vh * 0.31);
  const barre = boutons ? 31 + boutons * 47 + (boutons - 1) * 10 : 48;
  const taille = loadSettings().textSize;
  return {
    place: Math.max(150, Math.min(HAUTEUR_ECRAN, vh - image - barre - 16)),
    corps: taille === "grand" ? 16 : taille === "petit" ? 11 : 13,
  };
}

/** Santé → usure des boutons (les pixels mangés de l'ancien jeu). */
function usure(sante: number): number {
  return sante >= 5 ? 0 : sante >= 3 ? 1 : sante === 2 ? 2 : 3;
}

export default function PageLivre({
  partie,
  tour,
  blesse,
  onTourner,
  onRecommencer,
}: {
  partie: Partie;
  tour: number;
  blesse: boolean;
  onTourner: (choix: string, issue: Issue, rate: boolean) => void;
  onRecommencer: () => void;
}) {
  const page = PAGES[partie.page];
  const [mesure, setMesure] = useState(() => mesurer(page.choix.length));
  const ecrans = useMemo(
    () => enEcrans([...partie.suite, ...page.blocs(partie)], mesure.place, mesure.corps),
    [partie, page, mesure],
  );

  // Où en est la lecture. Remis à zéro quand la page tourne.
  const [lecture, setLecture] = useState({ tour, ecran: 0, actif: prochain(ecrans[0]?.blocs ?? [], 0) });
  const [pris, setPris] = useState<Choix | null>(null);
  const [jet, setJet] = useState<RollRequest | null>(null);
  const [geste, setGeste] = useState<"joue" | "tenu" | "rate" | null>(null);
  const [menu, setMenu] = useState<Onglet | null>(null);
  if (lecture.tour !== tour) {
    setMesure(mesurer(page.choix.length));
    setLecture({ tour, ecran: 0, actif: prochain(ecrans[0]?.blocs ?? [], 0) });
    setPris(null);
    setJet(null);
    setGeste(null);
    setMenu(null);
  }

  const ecran = ecrans[Math.min(lecture.ecran, ecrans.length - 1)];
  const blocs = ecran?.blocs ?? [];
  const image = ecran?.image ?? page.image;
  const ecrit = lecture.actif < blocs.length;
  const dernier = lecture.ecran >= ecrans.length - 1;
  const choisir = !ecrit && dernier && !jet && !geste;

  const zone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    zone.current?.scrollTo({ top: zone.current.scrollHeight });
  }, [lecture, choisir]);

  const attente = useRef<number | null>(null);
  useEffect(() => () => window.clearTimeout(attente.current ?? undefined), []);

  // Les boutons naissent sous le doigt qui vient de finir le texte. Un second
  // toucher trop rapide choisirait à la place du joueur : on l'ignore.
  const nes = useRef(0);
  useEffect(() => {
    if (choisir) nes.current = performance.now();
  }, [choisir, tour]);

  function choisirBouton(c: Choix) {
    if (performance.now() - nes.current > 350) prendre(c);
  }

  function prendre(c: Choix) {
    if (pris) return;
    setPris(c);
    if (c.de) {
      setJet({
        key: tour,
        stat: "",
        threshold: c.de.seuil(partie),
        modifier: 0,
        outcomes: { critSuccess: RIEN, success: RIEN, fail: RIEN, critFail: RIEN },
        mots: MOTS,
      });
    } else if (c.geste) {
      setGeste("joue");
    } else if (c.carte) {
      setMenu("carte");
    } else if (c.va) {
      const va = c.va;
      // Le temps de voir le bouton enfoncé, comme dans l'ancien jeu.
      attente.current = window.setTimeout(() => onTourner(c.id, va, false), 260);
    }
  }

  /** Un seul geste : finir d'écrire, puis passer à la suite. */
  function avancer() {
    if (ecrit) setLecture((l) => ({ ...l, actif: blocs.length }));
    else if (!dernier)
      setLecture((l) => ({ ...l, ecran: l.ecran + 1, actif: prochain(ecrans[l.ecran + 1]?.blocs ?? [], 0) }));
    else if (page.apres) prendre(page.apres);
  }

  const occupe = Boolean(jet || geste || menu);
  useEffect(() => {
    if (occupe) return;
    function touche(e: KeyboardEvent) {
      if (e.key !== "ArrowRight" && e.key !== " " && e.key !== "Enter") return;
      if ((e.target as HTMLElement).tagName === "BUTTON") return;
      e.preventDefault();
      avancer();
    }
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  function fermerMenu() {
    setMenu(null);
    if (pris?.carte && pris.va) onTourner(pris.id, pris.va, false);
  }

  const relu = useRef(false);
  function finGeste() {
    if (!relu.current || !pris?.geste || geste === "joue" || !geste) return;
    relu.current = false;
    onTourner(pris.id, geste === "tenu" ? pris.geste.tenu : pris.geste.rate, geste === "rate");
  }

  return (
    <div className="absolute inset-0 flex flex-col" data-page={page.id}>
      <Sante valeur={partie.sante} blesse={blesse} />
      {/* Fermé pendant le dé et le geste : ils écoutent tout l'écran, et un
          toucher dans le menu les jouerait par-dessous. */}
      <BoutonMenu onClick={() => !occupe && !pris && setMenu("carte")} />

      <div
        // ⚠️ Un clic, jamais un appui : au doigt, l'appui ferait naître les
        // boutons sous le doigt, et le relever en prendrait un sans qu'il ait
        // été lu.
        onClick={avancer}
        className={`flex min-h-0 flex-1 flex-col ${occupe ? "pointer-events-none" : ""}`}
      >
        <div key={image} className="image-swap illustration-frame relative shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            src={assetUrl(image)}
            className="pointer-events-none block h-[44dvh] max-h-[352px] min-h-[180px] w-full object-cover [@media(max-height:760px)]:h-[31dvh]"
            style={{
              imageRendering: "pixelated",
              // Sur un petit écran, l'image est rognée : la tête du Geôlier d'abord.
              objectPosition: image.includes("geryon") ? "top" : undefined,
            }}
          />
          <div className="dissolve-bottom" aria-hidden />
        </div>
        <div
          key={`${tour}-${lecture.ecran}`}
          ref={zone}
          className="scene-text-zone relative min-h-0 flex-1 overflow-y-auto px-[17px] pt-[16px]"
        >
          {blocs.map((b, i) =>
            i > lecture.actif || b.dit === "coupe" ? null : b.dit === "recit" ? (
              <p
                key={i}
                className="scene-enter feed-narration mb-[14px] text-[13px] leading-[1.4] text-[var(--color-ink)]"
              >
                <TypedText
                  text={b.texte}
                  typed={i === lecture.actif}
                  skip={0}
                  msPerChar={15}
                  onDone={() => setLecture((l) => ({ ...l, actif: prochain(blocs, i + 1) }))}
                />
              </p>
            ) : b.dit === "voix" ? (
              <BandeauGeolier
                key={i}
                text={b.texte}
                typed={i === lecture.actif}
                skip={0}
                onDone={() => setLecture((l) => ({ ...l, actif: prochain(blocs, i + 1) }))}
              />
            ) : (
              <CarteObtenu
                key={i}
                icone={OBJETS[b.objet].image}
                nom={OBJETS[b.objet].nom}
                quoi={OBJETS[b.objet].carte}
              />
            ),
          )}
        </div>
      </div>

      {!occupe && ecrit && <TouchHint bottom={14} libelle="Touche pour tout afficher" />}
      {!occupe && !ecrit && (!dernier || page.apres) && !pris && <TouchHint bottom={14} />}

      {choisir && page.choix.length > 0 && (
        <div className="choices-bar relative z-[3] flex w-full shrink-0 flex-col gap-[10px] border-t border-[var(--color-ink)]/15 px-[15px] pt-[15px] pb-[calc(env(safe-area-inset-bottom,0px)+15px)]">
          {page.choix.map((c) => (
            <ChoiceButton
              key={`${tour}-${c.id}`}
              choice={c}
              marque={c.marque}
              selected={pris?.id === c.id}
              erosion={usure(partie.sante)}
              onSelect={choisirBouton}
            />
          ))}
        </div>
      )}

      <Die3D
        request={jet}
        onComplete={(_, __, palier) => {
          if (!pris?.de) return;
          const rate = tierIsFail(palier);
          onTourner(pris.id, rate ? pris.de.rate : pris.de.tenu, rate);
        }}
      />

      {geste && (
        <div
          className="absolute inset-0 z-[45] flex touch-none flex-col items-center justify-center bg-[var(--color-bg)]"
          // ⚠️ Quand le geste réussit, le doigt est encore posé : le relever
          // fait un clic. On n'écoute donc que le clic dont l'APPUI a eu lieu
          // après le verdict, sinon il passerait sans être lu.
          onPointerDown={() => {
            relu.current = geste !== "joue";
          }}
          onClick={finGeste}
          onContextMenu={(e) => e.preventDefault()}
          style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
        >
          <VisageDansLeNoir onResult={(tenu) => setGeste(tenu ? "tenu" : "rate")} />
          {geste !== "joue" && (
            <p
              className={`pointer-events-none absolute inset-x-0 bottom-[84px] text-center font-mono text-[14px] tracking-[3px] uppercase ${
                geste === "tenu" ? "text-[var(--color-accent)]" : "text-[var(--color-ink)]"
              }`}
            >
              {geste === "tenu" ? "Réussi" : "Raté"}
            </p>
          )}
          <TouchHint
            libelle={
              geste === "joue" ? (
                <>
                  Garde le doigt appuyé.
                  <br />
                  Ne lâche pas avant qu&apos;il parte.
                </>
              ) : undefined
            }
          />
        </div>
      )}

      {menu && (
        <MenuLivre
          partie={partie}
          // La carte qu'on ouvre en partant montre déjà l'étape suivante.
          ici={PAGES[(pris?.carte && pris.va?.vers) || page.id].lieu}
          depart={menu}
          onFermer={fermerMenu}
          onRecommencer={onRecommencer}
        />
      )}
    </div>
  );
}
