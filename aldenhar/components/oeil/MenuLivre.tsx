"use client";

/**
 * LE MENU — le plein cadre de l'ancien jeu, avec trois onglets : la carte, les
 * objets, les options.
 */

import { useState } from "react";
import { Diamond, SectionHead, TabLink } from "@/components/MenuAtomes";
import { BoutonNav } from "@/components/NavIcons";
import OptionsLivre from "@/components/oeil/OptionsLivre";
import { assetUrl } from "@/lib/assets";
import type { IdObjet, Partie } from "@/lib/oeil/etat";
import { BUT, LIEUX, OBJETS, PACTE } from "@/lib/oeil/livre";

export type Onglet = "carte" | "objets" | "options";

export default function MenuLivre({
  partie,
  ici,
  depart,
  onFermer,
  onRecommencer,
}: {
  partie: Partie;
  /** Index du lieu où l'on se tient (`LIEUX`). */
  ici: number;
  depart: Onglet;
  onFermer: () => void;
  onRecommencer: () => void;
}) {
  const [onglet, setOnglet] = useState<Onglet>(depart);
  return (
    <div className="absolute inset-0 z-[8] flex flex-col bg-[var(--color-bg)]" data-menu={onglet}>
      <div className="absolute top-[calc(env(safe-area-inset-top,0px)+11px)] right-[10px] z-[1]">
        <BoutonNav icone="croix" label="Fermer" onClick={onFermer} />
      </div>
      <div className="flex items-center justify-center gap-[16px] pt-[calc(env(safe-area-inset-top,0px)+59px)] pb-[16px]">
        <TabLink label="CARTE" active={onglet === "carte"} onClick={() => setOnglet("carte")} />
        <Diamond />
        <TabLink label="OBJETS" active={onglet === "objets"} onClick={() => setOnglet("objets")} />
        <Diamond />
        <TabLink label="OPTIONS" active={onglet === "options"} onClick={() => setOnglet("options")} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-[24px]">
        {onglet === "carte" ? (
          <Carte partie={partie} ici={ici} />
        ) : onglet === "objets" ? (
          <Objets partie={partie} />
        ) : (
          <OptionsLivre onRecommencer={onRecommencer} />
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- LA CARTE */

/** Un tronçon de route : quelques pixels décalés, jamais un trait droit. */
const ECARTS = [0, 1, 0, -1, 0, 1, 1, 0, -1];

function Carte({ partie, ici }: { partie: Partie; ici: number }) {
  // Tant qu'on est dans la tour, il y est aussi. Après, il suit de loin.
  const lui = 0;
  const vole = partie.objets.includes("oeil");
  return (
    <div className="flex min-h-full flex-col">
      <SectionHead label="Ton but" />
      <p className="px-[17px] font-mono text-[13px] leading-[1.5] text-[var(--color-ink)]">{BUT}</p>
      <div className="mt-[30px]">
        <SectionHead label="La route" />
      </div>
      <ol className="mx-auto flex w-[250px] flex-col-reverse pt-[4px]">
        {LIEUX.map((nom, i) => {
          const passe = i <= ici;
          return (
            <li key={nom} className="flex flex-col">
              {i < LIEUX.length - 1 && (
                <span className="flex h-[36px] flex-col justify-between py-[4px] pl-[4px]" aria-hidden>
                  {ECARTS.slice(0, 5).map((e, k) => (
                    <span
                      key={k}
                      className={`block size-[2px] bg-[var(--color-ink)] ${i < ici ? "" : "opacity-30"}`}
                      style={{ marginLeft: ECARTS[(i * 2 + k) % ECARTS.length] + 1 + e }}
                    />
                  ))}
                </span>
              )}
              <span className="flex h-[26px] items-center gap-[16px]">
                <span
                  aria-hidden
                  className={`block size-[10px] shrink-0 ${
                    passe ? "bg-[var(--color-ink)]" : "border border-solid border-[var(--color-ink)]/40"
                  }`}
                />
                <span
                  className={`text-[22px] leading-none text-[var(--color-ink)] ${passe ? "" : "opacity-50"}`}
                  style={{ fontFamily: "var(--font-title)" }}
                >
                  {nom}
                </span>
                <span className="ml-auto flex gap-[8px]">
                  {i === ici && (
                    <span className="border border-solid border-[var(--color-ink)] px-[6px] py-[3px] font-mono text-[11px] leading-none text-[var(--color-ink)] uppercase">
                      Toi
                    </span>
                  )}
                  {i === lui && vole && (
                    <span className="bg-[var(--color-accent)] px-[6px] py-[3px] font-mono text-[11px] leading-none text-[var(--color-bg)] uppercase">
                      Lui
                    </span>
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* -------------------------------------------------------------- LES OBJETS */

const PLACES = 4;

function Objets({ partie }: { partie: Partie }) {
  const [choisi, setChoisi] = useState<IdObjet | null>(partie.objets[0] ?? null);
  const o = choisi ? OBJETS[choisi] : null;
  return (
    <div className="flex min-h-full flex-col pt-[4px]">
      {o ? (
        <>
          <div className="mx-auto size-[276px]">
            {choisi === "pacte" ? (
              <Pacte signature={partie.signature} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" src={assetUrl(o.image)} className="block size-full" style={{ imageRendering: "pixelated" }} />
            )}
          </div>
          <div className="px-[17px]">
            <p
              className="mt-[14px] text-[32px] leading-[1.05] text-[var(--color-accent)]"
              style={{ fontFamily: "var(--font-title)" }}
            >
              {o.nom}
            </p>
            <p className="mt-[10px] min-h-[56px] font-mono text-[13px] leading-[1.5] text-[var(--color-ink)]">
              {o.fiche(partie)}
            </p>
          </div>
        </>
      ) : (
        <p className="px-[17px] font-mono text-[13px] leading-[1.5] text-[var(--color-ink)]">
          Tu n&apos;as rien sur toi.
        </p>
      )}
      <div className="mt-auto pt-[26px]">
        <SectionHead label="Sur toi" />
        <div className="flex gap-[9px] px-[15px]">
          {Array.from({ length: PLACES }, (_, i) => {
            const id = partie.objets[i];
            return (
              <button
                key={i}
                type="button"
                disabled={!id}
                aria-label={id ? OBJETS[id].nom : "Vide"}
                onClick={() => id && setChoisi(id)}
                className={`relative size-[74px] overflow-hidden border border-solid ${
                  id && id === choisi ? "border-white" : "border-[var(--color-ink)]/45"
                } ${id ? "cursor-pointer" : "cursor-default"}`}
              >
                {id ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt=""
                    src={assetUrl(OBJETS[id].image)}
                    className="block size-full object-contain"
                    style={{ imageRendering: "pixelated" }}
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center font-mono text-[10px] tracking-[2px] text-[var(--color-ink)] uppercase opacity-45">
                    Vide
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Le pacte tel que tu l'as signé : le parchemin, tes trois lignes, ta marque. */
function Pacte({ signature }: { signature: string | null }) {
  return (
    <div className="relative mx-auto h-[276px] w-[198px]" aria-label={PACTE.join(" ")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src={assetUrl("assets/pacte_parchemin_a.svg")} className="absolute inset-0 h-full w-full" />
      <p
        className="absolute inset-x-0 top-[34px] text-center text-[20px] leading-none text-[var(--color-bg)]"
        style={{ fontFamily: "var(--font-title)" }}
      >
        Le Pacte
      </p>
      <div className="absolute inset-x-[36px] top-[68px] flex flex-col gap-[7px]" aria-hidden>
        {[0.92, 1, 0.5, 0.96, 1, 0.7, 0.9, 0.6].map((l, i) => (
          <span key={i} className="mx-auto block h-[2px] bg-[var(--color-bg)]" style={{ width: `${l * 100}%` }} />
        ))}
      </div>
      {signature && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="Ta signature"
          src={signature}
          className="absolute top-[172px] left-[23px] h-[76px] w-[152px]"
          style={{ imageRendering: "pixelated" }}
        />
      )}
    </div>
  );
}
