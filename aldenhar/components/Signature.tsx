"use client";

/**
 * LE CADRE OÙ L'ON SIGNE AU DOIGT — sorti d'`Intro.tsx` (22/12) sans rien
 * changer au geste : le pacte de l'ancien jeu et celui de « L'œil volé » se
 * signent avec le même composant.
 */

import { useCallback, useEffect, useRef } from "react";

/** Mesures de la marque tracée — c'est la MAIN qui décide de la réplique. */
export type Marque = {
  duree: number;
  traces: number;
  longueur: number;
  arrets: number;
  largeur: number;
  hauteur: number;
  vitesse: number;
  /** A-t-il demandé qui il était avant de signer ? */
  demande: boolean;
  /** Le tracé lui-même (« L'œil volé » le garde sur le pacte du joueur). */
  image: string;
};

/* -------------------------------------------------------------- LA MARQUE */

export const SIG_W = 299;
/** ⚠️ 150 et non les 115 de la maquette (retour Patrick 07/09 : « peut-on
    agrandir la hauteur de l'espace de la signature ? »). La place a été prise
    SUR LE PARCHEMIN, mesuré : ses clauses finissent à 416 et sa surface pleine
    descend jusqu'à 594 — la zone tient donc à l'aise de 434 à 584, avec 18 px
    d'air sous les clauses et 10 au-dessus du bord rongé. Signer plus bas
    déborderait sur la dentelle du parchemin. */
export const SIG_H = 150;
/** Le haut de la zone dans la grille de 848 (maquette : 459 pour 115 de haut).
    Posé ici pour que le cadre et son libellé ne puissent pas diverger. */
export const SIG_TOP = 434;
/** Demi-résolution, comme tout ce qui est tramé : 1 px de tracé = 2 px écran. */
const SIG_CW = Math.round(SIG_W / 2);
const SIG_CH = Math.round(SIG_H / 2);

/**
 * LE CADRE DE SIGNATURE (maquettes 3700:863 / 3706:906 : 299×115 à (45,459)).
 *
 * ⚠️ LE CANVAS EST TRANSPARENT ET L'ENCRE EST CHARBON. Le fond de ce cadre
 * n'est plus un rectangle sombre : c'est LE PARCHEMIN, qui passe derrière —
 * on signe sur le contrat, pas dans une boîte posée dessus.
 *
 * ⚠️ ET IL N'A PLUS AUCUNE BORDURE (retour Patrick 07/09) : ni le piqueté
 * dessiné dans le canvas, ni les tirets tournants en CSS qui l'avaient
 * remplacé le matin même. Ce qui dit « signe ici » est le LIBELLÉ qui
 * clignote, posé par l'appelant.
 *
 * ⚠️ Les événements de pointeur vivent sur `window` et non sur le canvas : sur
 * iOS, un doigt qui sort du cadre pendant le tracé emporte les événements avec
 * lui, et la signature se coupe en plein milieu.
 */
export function SignaturePad({
  onMarque,
  onDebut,
}: {
  onMarque: (m: Marque | null) => void;
  /** Premier contact : le libellé « Signer le pacte » s'efface aussitôt,
      sans attendre qu'on relève le doigt. */
  onDebut: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  // Tout ce qui se mesure vit dans un ref : rien de ça ne se rend.
  const st = useRef({
    traces: 0,
    longueur: 0,
    debut: 0,
    fin: 0,
    arrets: 0,
    dernierLever: 0,
    dessine: false,
    prec: null as [number, number] | null,
    minX: 1e9,
    maxX: -1e9,
    minY: 1e9,
    maxY: -1e9,
  });

  const encre = useCallback((px: number, py: number) => {
    const x = ref.current?.getContext("2d");
    if (!x) return;
    // L'encre baye autour du point. Trait FIN (rayon 1,0 depuis le 5/09) — et
    // CHARBON depuis le 07/09 : on écrit à l'encre sur un parchemin orange.
    x.fillStyle = "#1c1a16";
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 1.0;
      x.fillRect((px + Math.cos(a) * r) | 0, (py + Math.sin(a) * r) | 0, 1, 1);
    }
  }, []);

  const coord = useCallback((e: PointerEvent | React.PointerEvent): [number, number] => {
    const cv = ref.current!;
    const r = cv.getBoundingClientRect();
    return [
      ((e.clientX - r.left) / r.width) * SIG_CW,
      ((e.clientY - r.top) / r.height) * SIG_CH,
    ];
  }, []);

  const borner = useCallback((p: [number, number]) => {
    const s = st.current;
    s.minX = Math.min(s.minX, p[0]);
    s.maxX = Math.max(s.maxX, p[0]);
    s.minY = Math.min(s.minY, p[1]);
    s.maxY = Math.max(s.maxY, p[1]);
  }, []);

  /** Rend les mesures au parent — appelé à chaque relèvement de doigt, pour
      que le CTA soit toujours à jour sans que rien ne se rende pendant le
      tracé (un rendu par mouvement hacherait le trait). */
  const publier = useCallback(() => {
    const s = st.current;
    if (s.longueur <= 4) {
      onMarque(null);
      return;
    }
    const duree = Math.max(1, s.fin - s.debut) / 1000;
    onMarque({
      duree,
      traces: s.traces,
      longueur: s.longueur,
      arrets: s.arrets,
      largeur: (s.maxX - s.minX) / SIG_CW,
      hauteur: (s.maxY - s.minY) / SIG_CH,
      vitesse: s.longueur / duree,
      image: ref.current?.toDataURL() ?? "",
      demande: false, // posé par l'appelant, qui seul sait s'il a demandé
    });
  }, [onMarque]);

  useEffect(() => {
    function move(e: PointerEvent) {
      const s = st.current;
      if (!s.dessine || !s.prec) return;
      const p = coord(e);
      const d = Math.hypot(p[0] - s.prec[0], p[1] - s.prec[1]);
      const n = Math.max(1, Math.round(d));
      for (let i = 1; i <= n; i++)
        encre(s.prec[0] + ((p[0] - s.prec[0]) * i) / n, s.prec[1] + ((p[1] - s.prec[1]) * i) / n);
      s.longueur += d;
      s.prec = p;
      borner(p);
      e.preventDefault();
    }
    function up() {
      const s = st.current;
      if (!s.dessine) return;
      s.dessine = false;
      s.dernierLever = s.fin = performance.now();
      publier();
    }
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [coord, encre, borner, publier]);

  return (
    <canvas
      ref={ref}
      data-signature
      width={SIG_CW}
      height={SIG_CH}
      onPointerDown={(e) => {
        const s = st.current;
        if (!s.dessine && s.traces === 0) onDebut();
        s.dessine = true;
        s.traces += 1;
        const now = performance.now();
        if (!s.debut) s.debut = now;
        else if (now - s.dernierLever > 420) s.arrets += 1;
        const p = coord(e);
        s.prec = p;
        encre(p[0], p[1]);
        borner(p);
        e.preventDefault();
        e.stopPropagation();
      }}
      className="block h-full w-full"
      style={{ imageRendering: "pixelated", touchAction: "none" }}
    />
  );
}
