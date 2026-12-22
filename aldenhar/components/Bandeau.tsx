"use client";

/**
 * LE BANDEAU DU GEÔLIER et LA CARTE D'OBJET — sortis de `Scene.tsx` (22/12)
 * sans en changer un pixel, pour que « L'œil volé » les affiche à l'identique.
 */

import TypedText from "@/components/TypedText";
import { assetCss, assetUrl } from "@/lib/assets";

export function BandeauGeolier({
  text,
  typed,
  skip,
  onDone,
}: {
  text: string;
  typed: boolean;
  skip: number;
  onDone: () => void;
}) {
  return (
    <div
      // `shrink-0` : le bandeau est un enfant de la zone de texte, elle-même
      // en flex-column contrainte. À trois boutons il tenait ses 87 px ;
      // dès qu'« Observer les alentours » en affichait cinq, la zone se
      // resserrait et il tombait à une ligne, puis tranchait la narration
      // en plein mot (panel 10/08, captures à l'appui). Un `min-height` ne
      // suffit pas ici : c'est la compression du conteneur qu'il faut
      // refuser. C'est le TEXTE qui défile, jamais le Geôlier qu'on rogne.
      className={`scene-enter jailer-banner mx-[-17px] mb-[18px] mt-[15px] relative flex min-h-[87px] shrink-0 items-center overflow-hidden bg-[var(--color-accent)] pl-[122px] pr-[20px] py-[16px] ${
        typed ? "jailer-speaking" : ""
      }`}
    >
      <span
        className="jailer-fringe jailer-fringe-top"
        style={{ backgroundImage: assetCss("assets/frange_geolier.svg") }}
        aria-hidden
      />
      <span
        className="jailer-fringe jailer-fringe-bottom"
        style={{ backgroundImage: assetCss("assets/frange_geolier.svg") }}
        aria-hidden
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        src={assetUrl("assets/geolier_portrait.png")}
        className="pointer-events-none absolute top-0 left-0 z-0 h-full w-auto"
        style={{ imageRendering: "pixelated" }}
      />
      {/* Bloc démon : texte 11px, interligne 120 % (retour Patrick 22/07). */}
      <p className="relative z-[1] font-mono text-[11px] font-bold leading-[1.2] text-[var(--color-bg)]">
        <TypedText text={text} typed={typed} skip={skip} msPerChar={42} onDone={onDone} />
      </p>
    </div>
  );
}

export function CarteObtenu({
  icone,
  nom,
  quoi,
  tag,
}: {
  icone?: string;
  nom: string;
  quoi: string;
  /** La rareté de l'ancien jeu. Absente dans « L'œil volé » : un objet y est un objet. */
  tag?: { texte: string; rarete?: string };
}) {
  return (
    <div className="scene-enter obtenu-carte mx-[-2px] mb-[18px]">
      <span className="obtenu-vignette">
        {icone ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={assetUrl(icone)} alt="" />
        ) : null}
      </span>
      <span className="obtenu-corps">
        <span className="obtenu-tete">
          <span className="obtenu-titre">
            {/* Glyphe « ↓ » de la maquette : traits nets, aucun arrondi
                — même grammaire que les icônes de navigation. */}
            <svg
              aria-hidden
              className="obtenu-fleche"
              viewBox="0 0 13 13"
              width="13"
              height="13"
              fill="currentColor"
            >
              <rect x="6" y="1" width="1" height="6" />
              <path d="M3 6h7l-3.5 4z" />
              <rect x="2" y="11" width="9" height="1" />
            </svg>
            OBTENU
          </span>
          {tag && <span className={`obtenu-tag obtenu-tag-${tag.rarete ?? "commun"}`}>{tag.texte}</span>}
        </span>
        <span className="obtenu-nom">{nom}</span>
        <span className="obtenu-quoi">{quoi}</span>
      </span>
    </div>
  );
}
