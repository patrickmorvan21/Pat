/**
 * « L'ŒIL VOLÉ » — LE DÉBUT (chapitre 1, et l'entrée du chapitre 2).
 *
 * Plan validé : `data/oeil-vole/plan.md`. Ce fichier est le livre : une liste de
 * pages, chacune avec ce qu'on lit et ce qu'on peut faire.
 *
 * LES CINQ RÈGLES DU JOUEUR, et pas une de plus :
 *   1. ouvrir la main : je vois, il voit ;
 *   2. bandeau orange : il me regarde ;
 *   3. encoches pleines : mes chances ;
 *   4. carrés : ma santé ;
 *   5. la personne éclairée est emmenée.
 *
 * RÈGLES D'ÉCRITURE
 *   • Le bandeau orange (`voix`) n'existe QUE quand l'œil est ouvert. Quand il
 *     est aveugle, le Geôlier parle entre guillemets, dans le récit.
 *   • Tutoiement, et jamais un accord qui dise le genre du héros.
 *   • Moins de 90 mots par écran, trois choix au plus.
 *   • Un seul prénom : Maud. Les autres sont le portier, la boulangère.
 *   • Chaque secret laisse un indice à qui garde la main fermée.
 *   • Interdit : « il t'a laissé faire ».
 */

import type { Carton } from "@/components/ActeScreen";
import type { Fait, IdObjet, Partie } from "./etat";

export type Bloc =
  | { dit: "recit"; texte: string }
  /** Le bandeau orange. L'œil est ouvert et il te regarde. */
  | { dit: "voix"; texte: string }
  | { dit: "objet"; objet: IdObjet }
  /** Fin de l'écran voulue par l'auteur : on touche pour lire la suite. */
  | { dit: "coupe"; /** L'image change avec l'écran. */ image?: string };

/** Un guillemet ou un point d'interrogation ne passe jamais seul à la ligne. */
const insecables = (t: string) => t.replace(/« /g, "«\u00a0").replace(/ ([»?!:;])/g, "\u00a0$1");
const r = (texte: string): Bloc => ({ dit: "recit", texte: insecables(texte) });
const v = (texte: string): Bloc => ({ dit: "voix", texte: insecables(texte) });
const coupe: Bloc = { dit: "coupe" };

/** Où mène une tentative, et ce qu'on lit en arrivant. */
export type Issue = { blocs: Bloc[] | ((p: Partie) => Bloc[]); vers: IdPage; faits?: Fait[] };

export function blocsDe(issue: Issue, p: Partie): Bloc[] {
  return typeof issue.blocs === "function" ? issue.blocs(p) : issue.blocs;
}

const proche = (p: Partie) => p.faits.includes("proche");

export type Choix = {
  id: string;
  label: string;
  /** Le mot orange à droite du bouton. */
  marque?: "DÉ" | "ŒIL" | "GESTE";
  /** Le dé : `seuil` = la plus petite face qui réussit. Rater coûte un carré. */
  de?: { seuil: (p: Partie) => number; tenu: Issue; rate: Issue };
  /** Le geste (garder le doigt appuyé). Rater coûte un carré aussi. */
  geste?: { tenu: Issue; rate: Issue };
  /** Un choix sans hasard. */
  va?: Issue;
  /** Ouvre la carte avant de tourner la page. */
  carte?: boolean;
};

export type IdPage =
  | "refus"
  | "main"
  | "attendre"
  | "vol"
  | "escalier"
  | "escalier-vu"
  | "portier"
  | "portier-vu"
  | "dehors"
  | "village"
  | "sac"
  | "charrette"
  | "fin";

export type Page = {
  id: IdPage;
  /** Index du lieu sur la route (`LIEUX`). */
  lieu: number;
  image: string;
  /** Carton de chapitre, joué une fois avant la page. */
  carton?: Carton;
  /** Gagnés en arrivant. */
  objets?: IdObjet[];
  blocs: (p: Partie) => Bloc[];
  choix: Choix[];
  /** Sans rien à décider : pas de bouton, on touche et la page tourne. */
  apres?: Choix;
};

/* -------------------------------------------------------------- LE PACTE */

export const PACTE = [
  "Ma sœur Maud sortira de la vallée.",
  "En échange, je servirai le Geôlier pendant sept ans, sous son œil.",
  "Au bout de sept ans, la Porte s'ouvrira aussi pour moi.",
];

/* -------------------------------------------------------------- LA ROUTE */

/** Du bas de la carte vers le haut. */
export const LIEUX = ["La tour", "Le village", "Le bois", "La rivière", "La place", "La Porte"];

export const BUT =
  "Passer la Porte, au bout de la route, avant le lever du jour. Maud t'attend derrière.";

/* ------------------------------------------------------------ LES OBJETS */

export const OBJETS: Record<
  IdObjet,
  { nom: string; image: string; carte: string; fiche: (p: Partie) => string }
> = {
  oeil: {
    nom: "L'œil du Geôlier",
    image: "assets/objet_salines_oeil_cristallin_a_a.png",
    // La règle entière, une fois, juste avant qu'elle serve. Quatre lecteurs
    // sur six n'en avaient compris que la moitié.
    carte: "Poing fermé, il est aveugle. Main ouverte, vous voyez tous les deux.",
    fiche: (p) =>
      p.faits.includes("oeil-ouvert")
        ? "Si tu ouvres la main, tu vois ce qu'on te cache. Le Geôlier le voit aussi. La Porte ne s'ouvre que devant cet œil."
        : "Poing fermé, il est aveugle. Main ouverte, vous voyez tous les deux. La Porte ne s'ouvre que devant cet œil.",
  },
  pacte: {
    nom: "Ton pacte",
    image: "assets/pacte_parchemin_a.svg",
    carte: "Sept ans, sous son œil.",
    fiche: () => PACTE.join(" "),
  },
};

/* ------------------------------------------------------------- LES PAGES */

const TRONE = "assets/monstre_geryon.png";
const AVEUGLE = "assets/monstre_oeil_geolier_aveugle_a.png";
const PORTE = "assets/scene_landes_hameau_grange_b_d.png";
const TOUR = "assets/scene_oeil_tour_eteinte_a.png";
const CHARRETTE = "assets/scene_hameau_accueil_depart_a.png";

export const PAGES: Record<IdPage, Page> = {
  refus: {
    id: "refus",
    lieu: 0,
    image: TRONE,
    carton: { eyebrow: "• CHAPITRE 1 •", title: "La tour", sous: "Sept ans plus tard" },
    blocs: () => [
      r(
        "Le Geôlier vit en haut de la tour, assis sur un trône de pierre. Il a deux orbites et un seul œil, gros comme une prune. De là-haut, il surveille toute la vallée.",
      ),
      r("Ce soir, tes sept ans sont finis. Tu poses le pacte sur ses genoux."),
      v("Sept ans sous mon œil, c'est écrit. Mais la nuit, mon œil est fermé. Les nuits ne comptent pas."),
    ],
    choix: [
      {
        id: "combien",
        label: "Demander combien il reste",
        va: {
          blocs: [
            r("« Combien de temps encore ? »"),
            v("Trois ans et demi. Sans compter les nuits, bien sûr."),
          ],
          vers: "main",
        },
      },
      {
        id: "maud",
        label: "Lui parler de Maud",
        va: {
          blocs: [
            r("« Ma sœur m'attend ce soir. »"),
            v("Qu'elle attende. Les gens attendent très bien, je les regarde faire."),
          ],
          vers: "main",
        },
      },
    ],
  },

  main: {
    id: "main",
    lieu: 0,
    image: TRONE,
    blocs: () => [
      coupe,
      // La lampe : la vallée croit qu'il veille. Sans elle, « la fenêtre est
      // noire pour la première fois » serait faux, et le village n'aurait
      // aucune raison de fêter cette nuit-là plutôt qu'une autre.
      r(
        "La nuit tombe. Comme chaque soir, tu allumes la lampe à la fenêtre, pour que la vallée le croie éveillé. Personne d'autre que toi ne sait qu'il dort.",
      ),
      r(
        "Puis il penche la tête, et tu poses la main sur son œil. Cet œil n'a pas de paupière. Sa paupière, c'est ta main.",
      ),
      r("Son souffle ralentit. Il dort."),
      coupe,
      r(
        "Maud t'attend cette nuit, derrière la Porte. Elle l'a promis il y a sept ans. Demain matin, elle croira que tu ne viens plus.",
      ),
      r("La Porte ne s'ouvre que devant cet œil."),
      r("Tu le sens rouler contre ta paume."),
    ],
    choix: [
      { id: "voler", label: "Lui voler son œil", va: { blocs: [], vers: "vol" } },
      { id: "attendre", label: "Attendre encore une nuit", va: { blocs: [], vers: "attendre" } },
    ],
  },

  attendre: {
    id: "attendre",
    lieu: 0,
    image: TRONE,
    blocs: () => [
      r(
        "Tu ne bouges pas. Demain soir, ta main sera au même endroit. Le soir d'après aussi. Aucune de ces nuits ne comptera.",
      ),
      r("Tu imagines Maud qui regarde la Porte, longtemps, puis qui s'en va."),
      r("Le Geôlier dort. Tes doigts se sont déjà un peu refermés."),
    ],
    choix: [{ id: "voler", label: "Lui voler son œil", va: { blocs: [], vers: "vol" } }],
  },

  vol: {
    id: "vol",
    lieu: 0,
    image: "assets/objet_salines_oeil_cristallin_a_a.png",
    objets: ["oeil", "pacte"],
    blocs: () => [
      r("Tu refermes les doigts. L'œil vient tout seul. Il est tiède. De l'autre main, tu empoches ton pacte."),
      { dit: "objet", objet: "oeil" },
      { dit: "coupe", image: AVEUGLE },
      r("« Qui a éteint ? »"),
      r("Le Geôlier se lève. En sept ans, tu ne l'as jamais vu debout. Sa tête touche le plafond."),
      r(
        "Il tend les mains devant lui et renverse la lampe. Cette fois, il fait vraiment noir. Il écoute.",
      ),
    ],
    choix: [
      {
        id: "courir",
        label: "Courir vers l'escalier",
        marque: "DÉ",
        de: {
          seuil: () => 8,
          tenu: {
            blocs: [r("Tu passes sous son bras. Ses doigts claquent dans le vide, juste derrière ta nuque.")],
            vers: "escalier",
          },
          rate: {
            blocs: [
              r("Sa main t'attrape l'épaule au passage et te jette contre le mur. Tu te relèves et tu fonces dans l'escalier."),
            ],
            vers: "escalier",
          },
        },
      },
      {
        id: "souffle",
        label: "Retenir ton souffle",
        marque: "GESTE",
        geste: {
          tenu: {
            blocs: [
              r("Son visage s'arrête à un doigt du tien. Il renifle, puis il se détourne. Tu te glisses dans l'escalier."),
            ],
            vers: "escalier",
          },
          rate: {
            blocs: [
              r(
                "Tu reprends ton souffle trop tôt. Sa main te trouve et te jette contre le mur. Tu rampes jusqu'à l'escalier.",
              ),
            ],
            vers: "escalier",
          },
        },
      },
    ],
  },

  escalier: {
    id: "escalier",
    lieu: 0,
    image: "assets/scene_tour_escalier_vers_rien_b.png",
    blocs: () => [
      r("Tu descends dans le noir, une main sur le mur, l'autre fermée sur l'œil."),
      // Dit ce qu'on gagne à ouvrir la main, juste avant de le proposer.
      r(
        "Plus haut, il frappe la pierre du poing. La tour tremble. Juste devant toi, des marches s'effondrent. Combien ? L'œil, lui, le verrait.",
      ),
      // ⚠️ Pas « Rends-moi mon œil » : à côté du bouton « Ouvrir la main »,
      // deux lecteurs sur quatre ont compris « le lui rendre ».
      r("« Où es-tu ? »"),
    ],
    choix: [
      {
        id: "sauter",
        label: "Sauter dans le noir",
        marque: "DÉ",
        de: {
          seuil: () => 11,
          tenu: {
            blocs: [r("Tu sautes. Un temps trop long, puis la pierre sous tes pieds. Tu dévales le reste.")],
            vers: "portier",
          },
          rate: {
            blocs: [r("Tu sautes trop court. Tu descends les dernières marches sur le dos, l'œil serré contre ton ventre.")],
            vers: "portier",
          },
        },
      },
      {
        id: "ouvrir",
        label: "Ouvrir la main",
        marque: "ŒIL",
        va: { blocs: [], vers: "escalier-vu", faits: ["oeil-ouvert", "proche"] },
      },
    ],
  },

  "escalier-vu": {
    id: "escalier-vu",
    lieu: 0,
    image: "assets/scene_tour_escalier_vers_rien_c_a.png",
    blocs: () => [
      r(
        "Tu ouvres la main. Par l'œil, tu vois tout, comme en plein jour. Trois marches manquent. La quatrième est solide. Tout en bas, un baluchon est caché sous un tabouret.",
      ),
      v("Là."),
      r("Au-dessus de toi, il ne cherche plus. Ses pas viennent droit sur toi."),
    ],
    // Pas de dé : ouvrir la main, c'est savoir à coup sûr. Le prix est ailleurs.
    choix: [],
    apres: {
      id: "suite",
      label: "",
      va: {
        blocs: [
          r(
            "Tu refermes les doigts et tu sautes. La quatrième marche tient. Derrière toi, la pierre craque. Il arrive.",
          ),
        ],
        vers: "portier",
      },
    },
  },

  portier: {
    id: "portier",
    lieu: 0,
    image: "assets/monstre_veilleur_a.png",
    blocs: (p) => [
      r(
        "En bas, un vieux portier garde la porte de la tour, une lanterne à ses pieds. Il est là depuis quarante ans. Il ne l'a jamais passée.",
      ),
      p.faits.includes("oeil-ouvert")
        ? r("Tu fixes son baluchon. « Il est prêt depuis le premier jour », dit-il.")
        : r("Du pied, il pousse un baluchon sous son tabouret. « Il est prêt depuis le premier jour », dit-il."),
      coupe,
      r("Il regarde ton poing fermé. Il a compris. « Ouvre la main, souffle-t-il. Je veux qu'il me voie partir. »"),
      r("« C'est vous qu'il va poursuivre », dis-tu tout bas."),
      r("« Oui. Et pas toi. »"),
      proche(p)
        ? r("Une barre bloque la porte. Elle est devenue trop lourde pour lui. Derrière toi, les pas sont tout près.")
        : r("Une barre bloque la porte. Elle est devenue trop lourde pour lui. Le Geôlier est encore loin au-dessus."),
    ],
    choix: [
      {
        id: "eclairer-portier",
        label: "Ouvrir la main",
        marque: "ŒIL",
        va: { blocs: [], vers: "portier-vu", faits: ["oeil-ouvert", "portier-emmene"] },
      },
      {
        id: "barre",
        label: "Lever la barre sans bruit",
        marque: "DÉ",
        de: {
          // Deux raisons visibles, et rien d'autre : il t'aide, et le
          // Geôlier est loin ou tout près.
          seuil: (p) => (proche(p) ? 12 : 7),
          tenu: {
            blocs: (p) => [
              { dit: "coupe", image: PORTE },
              proche(p)
                ? r(
                    "La barre se lève sans bruit. Le Geôlier débouche de l'escalier. Il passe si près que son manteau te frôle, et il continue tout droit, dans le mur. Vous êtes dehors.",
                  )
                : r("Vous levez la barre, vous la posez dans la paille. Pas un bruit. Vous êtes dehors."),
              r("Le portier part en courant à travers champs, son baluchon contre lui. Il ne se retourne pas."),
            ],
            vers: "dehors",
            faits: ["portier-libre"],
          },
          rate: {
            blocs: (p) => [
              { dit: "coupe", image: PORTE },
              r("La barre te cogne le bras et tombe. Toute la tour résonne."),
              proche(p)
                ? r(
                    "Le Geôlier plonge vers le bruit. Ses mains se referment sur la barre, à la place de ta jambe. Vous êtes dehors. Le portier file à travers champs, son baluchon contre lui.",
                  )
                : r("Là-haut, les pas dévalent. Vous êtes dehors. Le portier file à travers champs, son baluchon contre lui."),
            ],
            vers: "dehors",
            faits: ["portier-libre"],
          },
        },
      },
    ],
  },

  "portier-vu": {
    id: "portier-vu",
    lieu: 0,
    image: PORTE,
    blocs: () => [
      r("Tu ouvres la main. À travers la toile du baluchon, tu vois une paire de souliers neufs."),
      r(
        "Tu gardes l'œil entre deux doigts et vous levez la barre, sans vous cacher. Le portier prend son baluchon et sort par le milieu de la porte, la tête haute.",
      ),
      v("Toi aussi, portier ?"),
      r("Dans l'escalier, les pas se sont arrêtés."),
      coupe,
      r(
        "Tu refermes les doigts et tu te colles au mur. Le portier descend vers les champs en faisant sonner ses clés. Le Geôlier passe à trois pas de toi sans ralentir. Il suit les clés.",
      ),
      r(
        "Tu pars de l'autre côté, par la route. Loin derrière toi, les clés s'arrêtent de sonner. Puis elles reprennent, au rythme d'un pas plus lourd.",
      ),
    ],
    choix: [],
    apres: { id: "suite", label: "", va: { blocs: [], vers: "dehors" } },
  },

  dehors: {
    id: "dehors",
    lieu: 0,
    image: TOUR,
    blocs: () => [
      { dit: "coupe", image: TOUR },
      r(
        "Plus haut sur la route, tu te retournes. La lune est derrière la tour. La fenêtre est noire. C'est la première fois.",
      ),
      r("Dans la vallée, un volet s'ouvre, puis un autre, puis toute une rue. Les gens lèvent la tête vers la tour."),
      r("Devant toi, la route monte jusqu'à la Porte."),
    ],
    choix: [],
    // On touche, et la carte s'ouvre : c'est là qu'on la découvre. Elle tient
    // lieu de carton de chapitre, un toucher de moins en pleine fuite.
    apres: { id: "suite", label: "", carte: true, va: { blocs: [], vers: "village" } },
  },

  village: {
    id: "village",
    lieu: 1,
    image: "assets/scene_hameau_accueil_cloche_c_f.png",
    blocs: (p) => [
      r(
        "Au village, personne ne dort. La tour est éteinte : l'œil ne regarde plus. Quelqu'un sonne la cloche, pour le plaisir. Deux voisines s'embrassent au milieu de la rue. À son balcon, une vieille dame insulte la tour, très poliment.",
      ),
      r("Devant le four, une boulangère attelle une charrette pleine de sacs. Elle voit ton poing serré."),
      p.faits.includes("portier-emmene")
        ? r("« On a entendu les clés du portier, mais ce n'était pas son pas. Ne reste pas là. Je vais vers la Porte. Monte. Mais ne touche pas aux sacs. »")
        : r("« Le portier est passé en courant, des souliers neufs aux pieds. Moi, je vais vers la Porte. Monte. Mais ne touche pas aux sacs. »"),
    ],
    choix: [
      { id: "monter", label: "Monter dans la charrette", va: { blocs: [], vers: "sac" } },
      {
        id: "demander-sacs",
        label: "Demander ce qu'il y a dedans",
        va: { blocs: [r("« De la farine. » Elle se met devant les sacs. Tu montes.")], vers: "sac" },
      },
    ],
  },

  sac: {
    id: "sac",
    lieu: 1,
    image: CHARRETTE,
    blocs: (p) => [
      r(
        "La charrette sort du village. Derrière vous, la cloche s'arrête net. Le Geôlier est dans la rue. Il suit le bruit des roues." +
          (p.faits.includes("portier-emmene") ? " À chaque pas, les clés du portier sonnent à sa ceinture." : ""),
      ),
      r("Contre ton genou, un des sacs bouge."),
      r("Sans se retourner, la boulangère tend le bras et pose la main dessus, tout doucement. Le sac se calme."),
    ],
    choix: [
      {
        id: "ouvrir-sac",
        label: "Ouvrir la main",
        marque: "ŒIL",
        va: {
          blocs: [
            r(
              "Tu ouvres la main. À travers la toile, tu vois un enfant. Il a de la farine jusque dans les cils et un doigt sur la bouche.",
            ),
            v("Vous êtes trois."),
            r("Tu refermes les doigts. Trop tard : derrière vous, les pas se mettent à courir."),
          ],
          vers: "charrette",
          faits: ["oeil-ouvert"],
        },
      },
      {
        id: "toucher-sac",
        label: "Toucher le sac",
        va: {
          blocs: [
            r("Tu poses la main sur la toile. Dessous, une main toute petite se pose contre la tienne."),
            r("La boulangère arrête la charrette. « Je t'avais dit de ne pas toucher. »"),
            r("Sans le bruit des roues, on entend très bien les pas."),
          ],
          vers: "charrette",
        },
      },
      {
        id: "rien-dire",
        label: "Ne rien dire",
        va: {
          blocs: [
            r("Tu regardes la route. Au bout d'un moment, la boulangère dit : « Merci. » Elle ne dit pas de quoi."),
            r("Dans le sac, quelqu'un éternue. La boulangère fouette le cheval pour couvrir le bruit."),
            r("Derrière vous, les pas accélèrent aussi."),
          ],
          vers: "charrette",
        },
      },
    ],
  },

  /** La réponse aux trois gestes. Tout est dans `suite`. */
  charrette: {
    id: "charrette",
    lieu: 1,
    image: CHARRETTE,
    blocs: () => [],
    choix: [],
    apres: { id: "suite", label: "", va: { blocs: [], vers: "fin" } },
  },

  /** La fin du début : un carton, puis l'accueil. La suite s'écrira ici. */
  fin: {
    id: "fin",
    lieu: 1,
    image: CHARRETTE,
    carton: { eyebrow: "• FIN DU DÉBUT •", title: "L'œil volé", sous: "À suivre" },
    blocs: () => [],
    choix: [],
  },
};

export function pageConnue(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(PAGES, id);
}

/** Le chapitre de la page, pour le rappel sous REPRENDRE. */
export function chapitre(id: IdPage): string {
  const n = PAGES[id].lieu;
  return `Chapitre ${n + 1} · ${LIEUX[n]}`;
}

/* --------------------------------------------------------- LE DÉCOUPAGE */

/** La place du texte sur un petit téléphone. Au-delà, on tourne la page plutôt
    que de faire défiler. */
export const HAUTEUR_ECRAN = 330;

/** Hauteur estimée d'un bloc, en pixels, pour un corps de `corps` px. */
function hauteur(b: Bloc, corps: number): number {
  if (b.dit === "coupe") return 0;
  if (b.dit === "objet") return 122;
  if (b.dit === "voix") return Math.max(87, Math.ceil(b.texte.length / 36) * 13 + 32) + 33;
  return Math.ceil(b.texte.length / Math.floor(575 / corps)) * Math.ceil(corps * 1.4) + 14;
}

export type Ecran = { blocs: Bloc[]; /** À la place de l'image de la page. */ image?: string };

/** Découpe une page en écrans : aux coupes voulues, et sinon quand ça déborde.
    Jamais au milieu d'un paragraphe. */
export function enEcrans(blocs: Bloc[], place = HAUTEUR_ECRAN, corps = 13): Ecran[] {
  const ecrans: Ecran[] = [];
  let cur: Bloc[] = [];
  let total = 0;
  let image: string | undefined;
  const tourner = () => {
    if (cur.length) ecrans.push({ blocs: cur, image });
    cur = [];
    total = 0;
  };
  for (const b of blocs) {
    if (b.dit === "coupe") {
      tourner();
      image = b.image ?? image;
      continue;
    }
    const h = hauteur(b, corps);
    if (total + h > place) tourner();
    cur.push(b);
    total += h;
  }
  tourner();
  return ecrans;
}
