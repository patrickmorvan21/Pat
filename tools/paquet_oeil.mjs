/**
 * LE PAQUET JOUABLE de « L'œil volé » : une page autonome (index.html, un
 * script, une feuille de style, les seules images utilisées), à publier en
 * page privée pour la faire essayer sans toucher au site public.
 *
 *   1. dans aldenhar/ : npx next build          (fournit la feuille de style)
 *   2. node tools/paquet_oeil.mjs <dossier de sortie>
 *
 * Demande `esbuild`, cherché dans le dossier courant (`npm i esbuild`).
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const esbuild = createRequire(path.join(process.cwd(), "x.js"))("esbuild");
const JEU = path.resolve(import.meta.dirname, "../aldenhar");
const SORTIE = path.resolve(process.argv[2]);
fs.rmSync(SORTIE, { recursive: true, force: true });
fs.mkdirSync(path.join(SORTIE, "assets"), { recursive: true });

await esbuild.build({
  stdin: {
    contents: `import { createRoot } from "react-dom/client";
import Livre from "@/components/oeil/Livre";
createRoot(document.getElementById("livre")!).render(<Livre />);`,
    resolveDir: JEU,
    loader: "tsx",
  },
  bundle: true,
  minify: true,
  jsx: "automatic",
  format: "iife",
  target: "es2020",
  alias: { "@": JEU },
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_RACINE": '""' },
  outfile: path.join(SORTIE, "livre.js"),
});

const chunks = path.join(JEU, "out/_next/static/chunks");
const css = fs.readdirSync(chunks).filter((f) => f.endsWith(".css"));
fs.writeFileSync(
  path.join(SORTIE, "livre.css"),
  css.map((f) => fs.readFileSync(path.join(chunks, f), "utf8")).join("\n"),
);

// Les images citées par le script, et elles seules.
const js = fs.readFileSync(path.join(SORTIE, "livre.js"), "utf8");
const images = [...new Set([...js.matchAll(/assets\/([\w.-]+\.(?:png|svg|jpg))/g)].map((m) => m[1]))];
let poids = 0;
for (const f of images) {
  const src = path.join(JEU, "public/assets", f);
  if (!fs.existsSync(src)) throw new Error(`image absente : ${f}`);
  fs.copyFileSync(src, path.join(SORTIE, "assets", f));
  poids += fs.statSync(src).size;
}

// Le script qui mesure la hauteur visible, repris de app/layout.tsx.
const layout = fs.readFileSync(path.join(JEU, "app/layout.tsx"), "utf8");
const hauteur = layout.match(/const hauteurVisible = `([\s\S]*?)`;/)[1];

fs.writeFileSync(
  path.join(SORTIE, "index.html"),
  `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>PACTUM · L'œil volé</title>
<meta name="claude:search" content="Le début d'un livre dont tu es le héros, à jouer sur téléphone. On signe un pacte, on vole l'œil d'un geôlier et on s'enfuit de sa tour dans le noir. Dessins tramés orange et charbon, trois choix au plus par page, un dé à vingt faces qu'on lance au doigt, une carte et quelques objets. Fiction interactive, jeu narratif.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#1c1a16">
<script>${hauteur}</script>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Roboto+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link href="livre.css" rel="stylesheet">
<style>html,body{margin:0;background:#1c1a16}</style>
</head>
<body>
<div id="livre"></div>
<script src="livre.js"></script>
</body>
</html>
`,
);
console.log(`${images.length} images (${Math.round(poids / 1024)} Ko), script ${Math.round(js.length / 1024)} Ko → ${SORTIE}`);
