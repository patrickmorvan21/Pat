/**
 * LIRE « L'ŒIL VOLÉ » SANS NAVIGATEUR, un écran à la fois. Sert à faire relire le
 * livre par quelqu'un qui n'a pas le jeu sous les yeux. Le texte vient
 * directement de `lib/oeil/livre.ts` : aucune copie à tenir à jour.
 *
 *   node --experimental-strip-types tools/lire_oeil.mjs <dossier> nouvelle
 *   node --experimental-strip-types tools/lire_oeil.mjs <dossier> 1      (le choix n° 1)
 *   node --experimental-strip-types tools/lire_oeil.mjs <dossier>        (toucher l'écran)
 */
import fs from "node:fs";
import path from "node:path";
import { BUT, LIEUX, OBJETS, PACTE, PAGES, blocsDe, enEcrans } from "../aldenhar/lib/oeil/livre.ts";

const [dossier, geste] = process.argv.slice(2);
fs.mkdirSync(dossier, { recursive: true });
const F = path.join(dossier, "partie.json");
const ecrire = (e) => fs.writeFileSync(F, JSON.stringify(e));
const image = (p) => console.log(`[image : aldenhar/public/${p}]`);

function neuve() {
  return { etape: "pacte", ecran: 0, page: "refus", suite: [], cartonVu: false, sante: 5, objets: [], faits: [], signature: null };
}
let e = geste === "nouvelle" || !fs.existsSync(F) ? neuve() : JSON.parse(fs.readFileSync(F, "utf8"));

function tourner(issue, rate) {
  const page = PAGES[issue.vers];
  e = {
    ...e, page: issue.vers, suite: blocsDe(issue, e), cartonVu: false, ecran: 0,
    sante: Math.max(0, e.sante - (rate ? 1 : 0)),
    objets: [...new Set([...e.objets, ...(page.objets ?? [])])],
    faits: [...new Set([...e.faits, ...(issue.faits ?? [])])],
  };
}
function ecrans() {
  const p = PAGES[e.page];
  return enEcrans([...e.suite, ...p.blocs(e)]);
}

if (geste !== "nouvelle") {
  if (e.etape === "pacte") e.etape = "jeu";
  else if (e.etape === "carte") { e.etape = "jeu"; tourner(PAGES[e.page].apres.va, false); }
  else if (e.etape === "fin") { console.log("La partie est finie. Relance avec « nouvelle »."); process.exit(0); }
  else {
    const p = PAGES[e.page];
    if (p.carton && !e.cartonVu) e.cartonVu = true;
    else if (e.ecran < ecrans().length - 1) e.ecran += 1;
    else if (p.apres?.carte) e.etape = "carte";
    else if (p.apres) tourner(p.apres.va, false);
    else {
      const c = p.choix[Number(geste) - 1];
      if (!c) { console.log("Il faut choisir : donne le numéro d'un bouton."); process.exit(1); }
      if (c.de) {
        const seuil = c.de.seuil(e);
        const face = 1 + Math.floor(Math.random() * 20);
        const ok = face !== 1 && (face >= seuil || face === 20);
        console.log(`Le dé apparaît, entouré de 20 encoches : ${21 - seuil} pleines sur 20 (« Les encoches pleines sont tes chances de réussite »). Tu le lances… ${ok ? "RÉUSSI" : "RATÉ"}.\n`);
        tourner(ok ? c.de.tenu : c.de.rate, !ok);
      } else if (c.geste) {
        const ok = Math.random() < 0.75;
        console.log(`Écran noir. « Garde le doigt appuyé. Ne lâche pas avant qu'il parte. » Un visage énorme, sans yeux, sort lentement du noir… ${ok ? "Tu tiens. RÉUSSI" : "Tu lâches trop tôt. RATÉ"}.\n`);
        tourner(ok ? c.geste.tenu : c.geste.rate, !ok);
      } else tourner(c.va, false);
    }
  }
}

if (e.etape === "pacte") {
  console.log("ACCUEIL — un démon à cornes sur fond orange. PACTUM. « Tu choisis. Le dé décide. Lui, il regarde. » [COMMENCER]\n");
  console.log("Un parchemin s'affiche.\n\nLE PACTE\n\n" + PACTE.join("\n\n") + "\n\n(Signe avec ton doigt)\n\n→ touche l'écran pour signer");
} else if (e.etape === "carte") {
  const ici = PAGES[e.page].lieu;
  console.log("LA CARTE\n\nTon but : " + BUT + "\n\nLa route, de bas en haut :");
  for (let i = LIEUX.length - 1; i >= 0; i--) console.log(`  ${i <= ici ? "■" : "□"} ${LIEUX[i]}${i === ici ? "   [TOI]" : ""}${i === 0 ? " [LUI]" : ""}`);
  console.log("\n→ touche l'écran pour fermer la carte");
} else {
  const p = PAGES[e.page];
  if (p.carton && !e.cartonVu) {
    console.log(`${p.carton.eyebrow}\n${p.carton.title.toUpperCase()}\n${p.carton.sous ?? ""}\n`);
    if (p.id === "fin") { e.etape = "fin"; console.log("(fin de ce qui est écrit)"); }
    else console.log("→ touche l'écran");
  } else {
    const es = ecrans();
    image(es[e.ecran].image ?? p.image);
    console.log(`Santé ${"■".repeat(e.sante)}${"□".repeat(5 - e.sante)}\n`);
    for (const b of es[e.ecran].blocs) {
      if (b.dit === "recit") console.log(b.texte + "\n");
      if (b.dit === "voix") console.log(`█ BANDEAU ORANGE, avec le profil du Geôlier : ${b.texte}\n`);
      if (b.dit === "objet") console.log(`┌ OBTENU · ${OBJETS[b.objet].nom} — ${OBJETS[b.objet].carte}\n`);
    }
    if (e.ecran < es.length - 1 || p.apres) console.log("→ touche l'écran");
    else p.choix.forEach((c, i) => console.log(`${i + 1}. ${c.label}${c.marque ? `   [${c.marque}]` : ""}`));
  }
}
ecrire(e);
