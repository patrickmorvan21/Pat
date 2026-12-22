"use client";

/**
 * LES PIÈCES DU MENU PLEIN CADRE — sorties de `GameMenu.tsx` (22/12) sans en
 * changer un pixel : onglets, en-têtes de section, réglages segmentés.
 */

export function TabLink({ label, active, disabled, onClick }: { label: string; active?: boolean; disabled?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`font-mono text-[12px] uppercase tracking-[2.5px] ${
        disabled
          ? "cursor-not-allowed text-[var(--color-accent)] opacity-45"
          : active
            ? "cursor-pointer font-bold text-[var(--color-ink)]"
            : "cursor-pointer text-[var(--color-accent)]"
      }`}
    >
      {label}
    </button>
  );
}

export function Diamond() {
  return <span className="block size-[4px] rotate-45 bg-[var(--color-accent)] opacity-70" aria-hidden />;
}

/**
 * En-tête de section (maquette) : petit filet depuis le bord GAUCHE du
 * device, libellé en casse de phrase, puis filet qui s'étire jusqu'au bord
 * DROIT du device — jamais arrêté à la marge (retour Patrick 14/07 soir).
 * À poser dans un conteneur SANS padding horizontal.
 */
export function SectionHead({ label, inset }: { label: string; inset?: boolean }) {
  // `inset` (groupes Passifs/Actifs côte à côte, maquette 1925:524) : label
  // compact, sans le filet pleine largeur qui traverserait les deux colonnes.
  if (inset) {
    return (
      <span className="font-mono text-[13px] tracking-[0.5px] text-[var(--color-ink)] opacity-90">{label}</span>
    );
  }
  return (
    <div className="mb-[16px] flex w-full items-center">
      <span className="block h-px w-[7px] bg-[var(--color-ink)] opacity-55" aria-hidden />
      <span className="mx-[7px] font-mono text-[13px] tracking-[0.5px] text-[var(--color-ink)] opacity-90">{label}</span>
      <span className="block h-px flex-1 bg-[var(--color-ink)] opacity-55" aria-hidden />
    </div>
  );
}

export function SegControl<T extends string>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: { v: T; label: string }[];
  value?: T;
  onChange?: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-[16px] flex gap-[11px]">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          disabled={disabled}
          onClick={() => !disabled && onChange?.(o.v)}
          className={`opt-seg ${value === o.v ? "on" : ""} ${disabled ? "disabled" : ""}`}
        >
          <span className="opt-seg-border" aria-hidden />
          <span className="opt-seg-notch" style={{ top: 0, left: 0 }} aria-hidden />
          <span className="opt-seg-notch" style={{ top: 0, right: 0 }} aria-hidden />
          <span className="opt-seg-notch" style={{ bottom: 0, left: 0 }} aria-hidden />
          <span className="opt-seg-notch" style={{ bottom: 0, right: 0 }} aria-hidden />
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function OptLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[13px] leading-[1.3] text-[var(--color-ink)]">{children}</p>;
}
export function OptHelp({ children }: { children: React.ReactNode }) {
  return <p className="mt-[14px] font-mono text-[11px] leading-[1.3] text-[var(--color-ink)] opacity-50">{children}</p>;
}
export function OptDivider() {
  return <div className="my-[24px] h-px w-full bg-[var(--color-ink)] opacity-20" aria-hidden />;
}
