"use client";

import { useEffect, useRef } from "react";
import { assetUrl } from "@/lib/assets";
import { seededRandom } from "@/lib/dither";
import { haptic } from "@/lib/settings";

/**
 * RETENIR SON SOUFFLE, face au Geôlier aveugle.
 *
 * On garde le doigt appuyé. Son visage sort du noir pixel par pixel, s'arrête
 * tout près, puis repart. Lâcher trop tôt, c'est respirer.
 *
 * Même grammaire que les autres gestes du jeu : un canvas de 390×499, la
 * consigne en bas de l'écran, rien d'autre. Le visage est la tête déjà
 * dessinée pour l'écran de mort, à laquelle on retire ses deux points de
 * lumière : il n'a plus d'œil.
 */
const L = 1170;
const H = 1497;
/** La grille du grain : une cellule = 2 px à l'écran. */
const GL = 195;
const GH = 250;
const PAS = 60;
export const DUREE = 5200;
/** Un appui plus court que ça est un doigt posé par erreur, pas un échec. */
const ESSAI = 450;

/** Densité du visage au fil du geste : il vient, il reste, il s'en va. */
function presence(t: number): number {
  if (t < 0.4) return t / 0.4;
  if (t < 0.66) return 1;
  return Math.max(0, 1 - (t - 0.66) / 0.34);
}

export default function VisageDansLeNoir({ onResult }: { onResult: (tenu: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const finRef = useRef(onResult);
  useEffect(() => {
    finRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.imageSmoothingEnabled = false;

    const visage = document.createElement("canvas");
    visage.width = L;
    visage.height = 828;
    let pret = false;
    const img = new Image();
    img.onload = () => {
      const v = visage.getContext("2d")!;
      v.drawImage(img, 0, 0, L, 828);
      v.clearRect(464, 374, 36, 36);
      v.clearRect(632, 374, 36, 36);
      pret = true;
    };
    img.src = assetUrl("assets/mort_geolier_tete_b.png");

    // Le grain est tiré une fois : ce qui apparaît en premier part en dernier.
    const rnd = seededRandom("visage");
    const seuils = Float32Array.from({ length: GL * GH }, () => rnd());
    const grain = document.createElement("canvas");
    grain.width = GL;
    grain.height = GH;
    const g = grain.getContext("2d")!;
    const px = g.createImageData(GL, GH);

    let debut = 0;
    /** Le doigt suivi. Un second doigt ne compte pas. */
    let doigt = -1;
    let fini = false;
    let battement = 0;

    function appui(e: PointerEvent) {
      if (fini || debut) return;
      e.preventDefault();
      doigt = e.pointerId;
      debut = performance.now();
      battement = debut;
      haptic(8);
    }
    /** Un appel, une notification : le système reprend le doigt. On recommence,
        ça ne coûte jamais rien. */
    function interrompu(e: PointerEvent) {
      if (e.pointerId === doigt) debut = 0;
    }
    function lache(e: PointerEvent) {
      if (fini || !debut || e.pointerId !== doigt) return;
      const tenu = performance.now() - debut;
      debut = 0;
      if (tenu < ESSAI) return;
      fini = true;
      haptic([60, 30, 90]);
      finRef.current(false);
    }

    function dessiner() {
      const now = performance.now();
      const t = debut ? Math.min(1, (now - debut) / DUREE) : 0;
      const d = presence(t) * 0.96;
      ctx!.globalCompositeOperation = "source-over";
      ctx!.clearRect(0, 0, L, H);
      if (pret && d > 0) {
        // Il grandit par paliers : jamais une interpolation lisse.
        const zoom = 0.72 + Math.floor(presence(t) * 7) * 0.09;
        const l = L * zoom;
        const h = 828 * zoom;
        ctx!.drawImage(visage, (L - l) / 2, (H - h) / 2, l, h);
        // Le dessin s'arrête net en haut du front : le grain s'y raréfie, pour
        // que le crâne se perde dans le noir au lieu d'être coupé au cordeau.
        const haut = ((H - h) / 2 / H) * GH;
        const fondu = ((h * 0.34) / H) * GH;
        for (let y = 0; y < GH; y++) {
          const bord = Math.max(0, Math.min(1, (y - haut) / fondu));
          for (let x = 0; x < GL; x++) {
            const i = y * GL + x;
            px.data[i * 4 + 3] = seuils[i] < d * bord ? 255 : 0;
          }
        }
        g.putImageData(px, 0, 0);
        ctx!.globalCompositeOperation = "destination-in";
        ctx!.drawImage(grain, 0, 0, L, H);
      }
      if (debut && now - battement > 780) {
        battement = now;
        haptic(t > 0.35 && t < 0.7 ? 22 : 10);
      }
      if (t >= 1 && !fini) {
        fini = true;
        finRef.current(true);
      }
    }

    const horloge = window.setInterval(dessiner, PAS);
    const cible = cv.parentElement ?? cv;
    cible.addEventListener("pointerdown", appui);
    window.addEventListener("pointerup", lache);
    window.addEventListener("pointercancel", interrompu);
    return () => {
      window.clearInterval(horloge);
      cible.removeEventListener("pointerdown", appui);
      window.removeEventListener("pointerup", lache);
      window.removeEventListener("pointercancel", interrompu);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      width={L}
      height={H}
      data-geste="souffle"
      className="pointer-events-none block h-[499px] max-h-full w-[390px] select-none"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
