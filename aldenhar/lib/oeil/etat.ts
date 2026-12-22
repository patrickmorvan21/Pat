/**
 * LA PARTIE de « L'œil volé » — tout ce que le livre retient, et rien d'autre.
 *
 * L'ancien jeu suivait 66 informations. Ici il y en a six, et le joueur les
 * voit toutes : la page, la santé, les objets, ce qu'il a fait, sa signature.
 * ⚠️ Aucun compteur caché, jamais : si une règle a besoin d'un nombre, elle
 * doit se voir à l'écran.
 */

import type { Bloc, IdPage } from "./livre";

export const SANTE_MAX = 5;

/** Les objets portés. Quatre ou cinq dans tout le livre, chacun avec un usage. */
export type IdObjet = "oeil" | "pacte";
const OBJETS_CONNUS: IdObjet[] = ["oeil", "pacte"];

/** Ce que le joueur a fait et que la suite se rappelle. Oui ou non, rien d'autre. */
export type Fait =
  /** Il a déjà ouvert la main au moins une fois. */
  | "oeil-ouvert"
  /** Le Geôlier est sur ses talons (il a vu où il était dans l'escalier). */
  | "proche"
  /** Le portier a été éclairé : il a été emmené, il manquera à la fin. */
  | "portier-emmene"
  /** Le portier est parti dans le noir : il est libre. */
  | "portier-libre";

export type Partie = {
  page: IdPage;
  /** Ce qui vient d'arriver, affiché en tête de la page courante. */
  suite: Bloc[];
  /** Le carton de chapitre de la page a-t-il été vu ? */
  cartonVu: boolean;
  sante: number;
  objets: IdObjet[];
  faits: Fait[];
  /** La marque tracée au doigt sur le pacte (image, jamais un nom). */
  signature: string | null;
  /** Le dernier choix du début, gardé pour le jour où la suite existera. */
  dernierChoix: string | null;
};

const CLE = "pactum-oeil";

export function nouvellePartie(signature: string | null): Partie {
  return {
    page: "refus",
    suite: [],
    cartonVu: false,
    sante: SANTE_MAX,
    objets: [],
    faits: [],
    signature,
    dernierChoix: null,
  };
}

/** `connue` vérifie que la page sauvée existe encore : une sauvegarde d'une
    version précédente du livre ne doit jamais ouvrir un écran vide. */
export function chargerPartie(connue: (id: string) => boolean): Partie | null {
  if (typeof window === "undefined") return null;
  try {
    const brut = window.localStorage.getItem(CLE);
    if (!brut) return null;
    const p = JSON.parse(brut) as Partial<Partie>;
    if (!p.page || !connue(p.page)) return null;
    // On ne reprend que ce qu'on sait relire : un champ abîmé, ou un objet
    // disparu depuis, ferait planter l'écran à chaque ouverture.
    const objet = (o: unknown) => OBJETS_CONNUS.includes(o as IdObjet);
    const liste = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
    const sante = Number(p.sante);
    return {
      page: p.page,
      suite: liste<Bloc>(p.suite).filter(
        (b) =>
          b?.dit === "coupe" ||
          (b?.dit === "objet" && objet(b.objet)) ||
          ((b?.dit === "recit" || b?.dit === "voix") && typeof b.texte === "string"),
      ),
      cartonVu: p.cartonVu === true && p.page !== "fin",
      sante: Number.isFinite(sante) ? Math.max(0, Math.min(SANTE_MAX, Math.round(sante))) : SANTE_MAX,
      objets: liste<IdObjet>(p.objets).filter(objet),
      faits: liste<Fait>(p.faits).filter((f) => typeof f === "string"),
      signature: typeof p.signature === "string" ? p.signature : null,
      dernierChoix: typeof p.dernierChoix === "string" ? p.dernierChoix : null,
    };
  } catch {
    return null;
  }
}

export function sauverPartie(p: Partie): void {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(p));
  } catch {
    /* stockage indisponible : la partie vit le temps de l'onglet */
  }
}

export function effacerPartie(): void {
  try {
    window.localStorage.removeItem(CLE);
  } catch {
    /* rien à effacer */
  }
}
