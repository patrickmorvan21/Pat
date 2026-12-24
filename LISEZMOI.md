# Les Joutes · le serveur

Le petit serveur du jeu de Patrick (https://patrickmorvan21.github.io/Pat/domus-td/) : un **Worker Cloudflare** (`lesjoutes`, à l’adresse https://lesjoutes.patrick-morvan21.workers.dev) et sa base **D1** (`joutes`, gardée dans l'Union européenne), sur le compte Cloudflare de Patrick (offre gratuite).

Cloudflare le **déploie tout seul à chaque envoi sur cette branche** (`serveur`) : rien à faire à la main. Pour voir qu'il répond : https://lesjoutes.patrick-morvan21.workers.dev/

## Ce qu'il fait (version 3, 10/11/2026)

- `GET /` : répond `{ ok, nom, v }`, pour voir qu'il marche.
- `GET /rec` : les cent meilleurs de chaque tableau (Line Towers ; les quatre cartes de Gem TD ; les quatre fermes de Farm TD ; le défi du jour et celui de la veille).
- `POST /rec` : les meilleurs scores d'un joueur, `{ key, n, h, c, u, recs: [{ b, s, w, t }] }`.
  - Un joueur, c'est une **clé secrète** que son téléphone garde ; son numéro public en est tiré : personne ne peut écrire sous le numéro d'un autre.
  - Seul un meilleur score remplace le score ; le nom (10 lettres), la Maison, la couleur et la tenue suivent le dernier envoi.
  - 40 envois par minute au plus depuis une même adresse (gardée brouillée, quelques minutes).
- **Les amis** (version 3) :
  - `POST /ami` : où en est un joueur (l'accueil, sa table avec son code, une partie), toutes les 20 s ; il reçoit son **code ami** (6 signes, toujours le même, tiré de son numéro public) et ses amis, avec où ils sont. Un ami silencieux depuis 75 s est « hors ligne », et le code de sa table n'est jamais donné. Seuls ses amis voient où il est.
  - `POST /ami/qui` : qui a ce code ami (son nom, sa Maison, son niveau), avant de l'ajouter.
  - `POST /ami/add` : ajouter un ami par son code : **amis tous les deux**, sans demande à accepter (100 au plus).
  - `POST /ami/del` : ne plus être amis, des deux côtés.

- **Version 4** (11/11/2026) :
  - `POST /profil` `{ key }` : le profil gardé (la progression, le nom, la Maison, les tenues…), et si le joueur est VIP.
  - `POST /profil/save` `{ key, t, data }` : le profil du téléphone ; le plus récent gagne (200 000 signes au plus, les clés du jeu seulement).
  - `POST /lier/code` `{ key }` puis `POST /lier/prendre` `{ code }` : « Lier un appareil », un code de 6 signes, 10 minutes, une seule fois.
  - `POST /vip` `{ key, code }` : le code VIP ouvre Gem TD et Fusion TD ; `POST /vip/regler` : Patrick seul (ses numéros publics) choisit le code ; le changer ferme les anciens VIP. Le code n'est gardé que par son empreinte.
  - 90 envois par minute depuis une même adresse (40 avant) : une table de six amis sur un même Wi-Fi.

Seuls le jeu en ligne et l'appli iPhone (`capacitor://localhost`) peuvent le lire depuis une page.

## Pour Claude

- Le code : `src/index.js` ; la configuration : `wrangler.jsonc` (la base D1 par son identifiant).
- Les essais : `test/serveur.test.mjs`, dans Miniflare (57 vérifications), et `test/v4.test.mjs` (34), avant chaque envoi.
- Ne jamais mettre de secret dans ce dépôt : il est public.

## Version 5 (11/11/2026) : les statistiques anonymes
- `POST /stat` : le jeu envoie des événements (ouverture, temps passé, parties solo ou à une table, tables créées et rejointes) sous un identifiant tiré au hasard à chaque ouverture, jamais lié au profil.
- `POST /stats/resume` : les totaux et les courbes, pour Patrick seul (ses numéros publics). La page `stats.html` du site les affiche.
- La table `ev` garde 120 jours ; aucune fiche individuelle. Les parties des appareils de Patrick ne sont pas comptées (sauf s'il l'active sur la page).

## Version 6 (17/11/2026) : la fiche d'un ami et le face-à-face
- `POST /fiche/save` `{ key, fi }` : le jeu envoie ses chiffres (parties, victoires, temps de jeu, meilleure vague, défis, tours, vies volées, boss, nombre de titres, titre porté, et par Maison : niveau, parties, victoires) ; tout est borné, les Maisons inconnues sont ignorées.
- `POST /fiche` `{ key, code }` : la fiche de l'ami qui a ce code ; **seulement si vous êtes amis** (403 sinon). Rend son nom, sa Maison, sa tenue, son niveau, où il est, ses chiffres (`fi`, null s'il n'a pas encore rouvert le jeu), et les records des deux joueurs sur chaque tableau (`recs`: `{ a: toi, o: lui }`).
- Une table de plus : `fiches`. Aucun secret ni clé dans les réponses. Essais : `test/v6.test.mjs` (16 vérifications, avec `miniflare@4`).

## Version 7 (17/11/2026) : les records de Line Towers par terrain
- Six tableaux de plus : `lt/nuit`, `lt/riviere`, `lt/champs`, `lt/neige`, `lt/automne`, `lt/desert` (plafond 500 000, comme `lt/all`). Le tableau `lt/all` reste en base mais le jeu ne l'affiche plus.
- Un envoi `POST /rec` accepte jusqu'à 24 records (au lieu de 16), puisqu'il y a maintenant 15 tableaux fixes et 2 défis.
- Essais : `test/v7.test.mjs` (avec `miniflare@4`).

## Version 8 (14/12/2026) : les signalements de bug
- `POST /bug` `{ key?, n?, cat, txt, inf, err? }` : un joueur signale un bug depuis les Réglages du jeu. `cat` : partie, affichage, son, achat, compte ou autre ; `txt` : 3 à 1000 signes (les retours à la ligne gardés) ; `inf` : des infos courtes jointes par le jeu (version, mode, appareil, langue…) ; `err` : les 5 dernières erreurs du jeu. 8 signalements par jour au plus pour un même joueur.
- `POST /bugs` `{ key, st? }` : Patrick seul, les 300 derniers (avec le pseudo et le code ami), et combien sont nouveaux. `POST /bugs/etat` `{ key, id, st }` : nouveau, vu ou regle. La page `stats.html` du site les affiche.
- Une table de plus : `bugs`. Essais : `test/v8.test.mjs` (16 vérifications). Les anciens essais qui attendent `v: 6` ou `v: 7` sur `GET /` échouent sur ce seul point.

## Version 9 (22/12/2026) : les records des nouveaux terrains
- Dix tableaux de plus : `lt/lande`, `lt/mine`, `lt/lac`, `lt/echecs`, `lt/dragon`, `lt/nuages`, `lt/champi`, `lt/minev`, `farm/lande`, `farm/mine`. Rien ne change dans la base : les tableaux sont des lignes de `records`.
- Un envoi `POST /rec` accepte jusqu'à 40 records (au lieu de 24) : il y a 25 tableaux fixes et 2 défis.
- Essais : `test/v9.test.mjs` (avec `miniflare@4`).

## Version 10 (22/12/2026) : les records des cinq nouvelles fermes
- Cinq tableaux de plus : `farm/lac`, `farm/echecs`, `farm/dragon`, `farm/nuages`, `farm/champi`. Rien ne change dans la base.
- 30 tableaux fixes et 2 défis : un envoi (40 records au plus) les contient tous. Essais : `test/v10.test.mjs` (avec `miniflare@4`).

## Version 11 (24/12/2026) : le journal technique des parties entre amis
- `POST /journal` `{ sid, c, r, v, p, ev }` : pendant une table de la Foire, chaque téléphone envoie des temps et des erreurs (téléchargement, connexion, coupures, délais, boutons en panne). `sid` est tiré au hasard à chaque ouverture ; ni pseudo, ni clé, ni profil. Gardé 7 jours.
- `POST /journaux` `{ key }` : Patrick seul, les 400 derniers envois. La page `stats.html` du site les affiche, table par table.
- Une table de plus : `jr`. Essais : `test/v11.test.mjs`.
