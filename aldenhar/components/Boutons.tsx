"use client";

/**
 * LES BOUTONS DU JEU — sortis d'`Intro`, de `Home` et de `Scene` (22/12) sans en
 * changer un pixel, pour que « L'œil volé » se serve des mêmes.
 */

/* ------------------------------------------------------------- LE BOUTON */

/**
 * Les boutons du pacte, dans les DEUX formes que montrent les maquettes.
 *
 *  · « ligne » (écrans du Geôlier) — fond transparent, filet BLANC 1px, texte
 *    blanc 14px medium ALIGNÉ À GAUCHE, en casse de phrase. Pas de capitales,
 *    pas d'orange : ces deux boutons se ressemblent parce que le Geôlier ne
 *    recommande ni l'un ni l'autre.
 *  · « plein » — un aplat, texte charbon en capitales espacées, centré. Sa
 *    couleur suit l'écran : ORANGE sur charbon (le CTA du Nom), BLANC sur le
 *    parchemin (« sceller le pacte », maquette 3706:906 — l'orange y serait
 *    invisible, le parchemin est déjà orange).
 *
 * Dans les deux cas les entailles de coin 2×2 sont posées PAR-DESSUS, au ras
 * du coin, et la bordure vit dans un calque `inset-0` — jamais sur le bouton
 * lui-même, dont la boîte de padding décalerait les entailles d'un pixel
 * (piège récurrent, vu au zoom par Patrick le 16/07).
 */
export function IntroBouton({
  label,
  plein,
  blanc,
  disabled,
  onClick,
}: {
  label: string;
  plein?: boolean;
  /** Aplat BLANC au lieu d'orange (sur le parchemin). Sans effet hors `plein`. */
  blanc?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        e.stopPropagation();
        if (disabled) return;
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className={`relative h-[46px] w-full border-none bg-transparent font-mono text-[14px] font-medium ${
        plein
          ? "tracking-[2.8px] text-center uppercase text-[var(--color-bg)]"
          : "text-left text-[var(--color-ink)]"
      } ${disabled ? "cursor-default opacity-40" : "cursor-pointer"}`}
    >
      <span
        className={`absolute inset-0 border border-solid ${
          plein
            ? blanc
              ? "border-[var(--color-ink)] bg-[var(--color-ink)]"
              : "border-[var(--color-accent)] bg-[var(--color-accent)]"
            : "border-[var(--color-ink)] bg-transparent"
        }`}
        aria-hidden
      />
      <span className="pointer-events-none absolute top-0 left-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute bottom-0 left-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute top-0 right-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute bottom-0 right-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className={`relative ${plein ? "" : "pl-[18px]"}`}>{label}</span>
    </button>
  );
}

/**
 * CTA de l'accueil = composant Figma « Group 36720 / 36692 » (maquettes
 * 1963:370 / 1970:458), reproduit tel quel : 298×46, texte Roboto Mono
 * Medium 14px espacé 2.8px, entailles de coins charbon (2px). Primaire =
 * bloc orange plein texte charbon ; secondaire = contour orange, texte
 * orange, fond transparent. Pas de segments décalés ici — la maquette prime.
 */
export function HomeCta({ label, secondary, onClick }: { label: string; secondary?: boolean; onClick: () => void }) {
  // Structure = calques du composant Figma (et de ChoiceButton en jeu) :
  // fond + bordure en calques enfants inset-0, puis les carrés de coin 2×2
  // charbon posés PAR-DESSUS, au ras exact du coin (0,0) — jamais une
  // bordure CSS sur le bouton lui-même, qui décalerait les entailles de 1px.
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative h-[46px] w-full cursor-pointer border-none bg-transparent font-mono text-[14px] font-medium uppercase tracking-[2.8px] ${
        secondary ? "text-[var(--color-accent)]" : "text-[var(--color-bg)]"
      }`}
    >
      {/* Pas d'état hover/active blanc (retour Patrick 16/07) : le bouton
          reste identique au repos, au survol et au clic. */}
      <span
        className={`absolute inset-0 border border-solid border-[var(--color-accent)] ${
          secondary ? "bg-transparent" : "bg-[var(--color-accent)]"
        }`}
        aria-hidden
      />
      {/* Entailles de coins 2×2 (charbon du fond), au ras du coin */}
      <span className="pointer-events-none absolute top-0 left-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute bottom-0 left-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute top-0 right-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="pointer-events-none absolute bottom-0 right-0 size-[2px] bg-[var(--color-bg)]" aria-hidden />
      <span className="relative">{label}</span>
    </button>
  );
}

export function FooterLink({
  label,
  onClick,
  disabled,
  accent,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  accent?: boolean;
}) {
  // Maquette 2333-7029 : mono 13, blanc plein, espacement 2.6px.
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      data-avis-accueil={accent ? "" : undefined}
      className={`font-mono text-[13px] uppercase tracking-[2.6px] ${
        accent ? "text-[var(--color-accent)]" : "text-[var(--color-ink)]"
      } ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}`}
    >
      {label}
    </button>
  );
}

/** L'icône de menu : 3×3 points dans un cadre, en haut à droite de l'écran. */
export function BoutonMenu({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Menu"
      onClick={onClick}
      className="absolute top-[calc(env(safe-area-inset-top,0px)+11px)] right-[10px] z-[5] grid size-[32px] cursor-pointer grid-cols-3 place-items-center border border-solid border-[var(--color-ink)] bg-[var(--color-bg)]/80 p-[8px]"
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className="block size-[1.6px] bg-[var(--color-ink)]" />
      ))}
    </button>
  );
}
