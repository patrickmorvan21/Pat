import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statique (GitHub Pages). En dev, basePath reste vide.
  output: "export",
  basePath: process.env.PAGES_BASE_PATH ?? "",
  trailingSlash: true,
  // La racine du site, lue par `lib/assets.ts` : les images se chargent de la
  // même façon depuis `/` et depuis un sous-dossier comme `/oeil/`.
  env: { NEXT_PUBLIC_RACINE: `${process.env.PAGES_BASE_PATH ?? ""}/` },
};

export default nextConfig;
