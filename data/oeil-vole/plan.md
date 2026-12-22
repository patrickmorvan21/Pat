# PACTUM — L'œil volé · plan de l'histoire

**Statut : VALIDÉ par Patrick le 22/12/2026.** Le début (§5) est construit, à l'adresse `/oeil/`. La suite ne l'est pas.
Branche `claude/pactum-livre-oeil-vole`. L'ancien jeu est intact.

**Ce que l'écriture du début a changé au plan** (trouvé par six lecteurs neufs et deux relectures) :
- **La lampe.** Si l'œil est couvert chaque soir, la vallée n'a jamais été surveillée la nuit, et « première nuit sans surveillance » devient faux. Donc, chaque soir, tu allumes une lampe à la fenêtre pour qu'on le croie éveillé. Ce soir elle s'éteint, et tout le monde le voit.
- **Les clés.** Si le portier est emmené, le Geôlier garde ses clés à la ceinture : on l'entend venir. À reprendre dans les chapitres suivants.
- **Ouvrir la main n'a pas de dé.** On voit, donc on sait. Le prix est ailleurs : il est tout près à la scène suivante, et l'anneau du portier est plus vide. Un raté à 19 chances sur 20 donnait l'impression d'être volé.
- **La règle est dite une fois en entier**, sur la carte de l'objet : « Poing fermé, il est aveugle. Main ouverte, vous voyez tous les deux. »
- **Le sac répond.** Chacun des trois gestes de la fin reçoit sa réponse avant le carton. Couper net faisait croire à un bug.

---

## 1. Ce qui ne va pas aujourd'hui (mesuré)

Relevé sur deux premières parties réellement jouées (v1.160.0, `data/transcripts/`) :

| | joueur curieux | joueur pressé |
|---|---|---|
| écrans de la partie | 161 | 120 |
| écrans où l'on choisit | 53 | 35 |
| fois où l'objectif est dit | **1** (écran 4) | **1** (écran 4) |
| fois où le mot « Geôlier » est écrit | **0** | **0** |

- Le premier bouton du jeu est « Qui es-tu ? ». Le jeu ne répond pas, et ne dit jamais non plus qui est le joueur.
- La sauvegarde d'une partie suit 66 informations. Le joueur en voit cinq ou six et subit les autres.
- Le monde pose des énigmes (qui a gravé cette pierre ?) à quelqu'un qui n'a encore envie de rien.

Le problème n'est ni le dessin ni la plume. **Le jeu demande de comprendre un monde avant d'avoir donné quelque chose à vouloir.**

## 2. Garder, retirer, simplifier

**Garder tel quel** : l'accueil, le parchemin qu'on signe au doigt, l'écran de scène (image, texte, trois boutons), le dé 3D et son anneau, le bandeau orange, le carton de chapitre, la carte « objet obtenu », les Options, et quatre ou cinq gestes tactiles.

**Retirer** (le code reste, il n'est plus appelé) : la mort définitive et son écran, les états, sceaux, reliques, besace, codex, soupçon, le Registre, les jours, le tirage au sort des lieux, les profils et les quatre statistiques, tout le contenu des Landes et des Salines.

**Simplifier**
- Le menu garde trois onglets : **Carte · Objets · Options**.
- Le mot orange à droite d'un bouton (COURAGE, RUSE…) devient simplement **DÉ**.
- Le bandeau orange n'a plus qu'un sens : l'œil est ouvert, il te voit.

**Deux ajouts obligatoires**, parce que « carte » et « santé visible » n'existent pas encore : cinq petits carrés de santé en haut de l'écran (les mêmes carrés que les étapes de l'introduction) et un onglet Carte. Rien d'autre.

## 3. L'histoire

**Le héros.** Il y a sept ans, tu as signé un pacte pour que ta sœur Maud puisse sortir de la vallée. En échange, tu sers le Geôlier. Il n'a pas de paupière : chaque nuit, tu poses ta main sur son œil pour qu'il dorme. **Sa paupière, c'est ta main.**

**Le déclic.** Ce soir, tes sept ans sont finis. Il répond : « La nuit, mon œil est fermé. Les nuits ne comptent pas. »

**Le vol.** Il s'endort, ta main sur son œil, comme chaque nuit. Cette fois, tu refermes les doigts.

**L'objectif, écrit en haut de la carte :**
> Passer la Porte, au bout de la route, avant le lever du jour. Maud t'attend derrière.

Elle a promis d'attendre cette nuit-là. Pas deux.

### La règle de l'œil

> **Si tu ouvres la main, tu vois ce qu'on te cache. Lui aussi.**

- **Pourquoi ne pas le jeter ?** Il n'a pas de paupière : posé quelque part, il s'ouvre et le Geôlier voit. Et la Porte ne s'ouvre que devant lui.
- **Pourquoi les gens ont-ils encore des secrets ?** Du haut de sa tour, l'œil voyait les routes et les toits, jamais derrière les volets. **C'est toi qui le fais entrer chez les gens.**
- **Pourquoi le Geôlier ne te rattrape-t-il pas tout de suite ?** Sans son œil, il est aveugle. Il suit au bruit. Dès que tu ouvres la main, il sait exactement où tu es.
- **Pourquoi personne ne l'a volé avant ?** « D'autres l'ont pris. Ils couraient la main ouverte. »
- **Ce que ça coûte.** Il vient, et la personne éclairée est emmenée : elle manquera à la fin. C'est un oui ou un non par personne, jamais un compteur.

### Les six chapitres

| | Lieu | Ce qui se passe | Le secret | Le dilemme |
|---|---|---|---|---|
| **1. La tour** | la chambre, l'escalier, la porte du bas | Le vol. Il se réveille, aveugle, énorme, et descend derrière toi. | Le vieux portier a son baluchon prêt depuis des années. | Il *demande* à être éclairé : « Ouvre la main. Je veux qu'il me voie partir. » |
| **2. Le village** | une rue sans lampe | Première nuit sans surveillance : chacun sort faire ce qu'il n'a jamais osé. Une boulangère t'offre une place dans sa charrette. | Un des sacs bouge : un enfant, qu'elle cache depuis sa naissance. Indice visible sans l'œil : elle pose la main dessus pour le calmer. | Vérifier, ou la croire. |
| **3. Le bois** | des troncs serrés, un feu | La traque. Il passe à trois pas et touche les arbres un par un ; tu ne bouges plus. Tu peux poser l'œil ouvert sur une souche et courir de l'autre côté. | Près du feu, un homme trop aimable a des fers sous son manteau. | Ici, faire confiance coûte cher. |
| **4. La rivière** | une barque, une corde | Il faut deux mains pour tirer la corde. Tu n'en as qu'une. | La passeuse « aveugle » voit très bien. Elle joue ce rôle pour qu'on la laisse tranquille. | Confier l'œil à quelqu'un d'autre, pour la première fois. |
| **5. La place** | le bourg, une foule | On juge une fille pour **ton** vol. Elle est innocente et elle s'en vante : « C'est moi. » La foule veut rendre l'œil et retrouver son gardien. | La preuve est dans ta main. | Te taire, ou parler. Ceux que tu n'as pas livrés prennent ta défense et remplissent l'anneau du dé. |
| **6. La Porte** | tout en haut | Elle reste ouverte tant que l'œil la regarde. Maud est derrière. Lui arrive. | Tu peux tourner l'œil vers lui. Il ne s'est jamais vu. Le bandeau demande : « Qu'est-ce que tu vois ? » Sous son manteau, un pacte signé, la même phrase que toi. | Voir les fins. |

### Les trois fins, proposées à tout le monde

1. **Sortir.** Tu passes avec l'œil. La Porte se referme sur tous les autres. Tu es libre, avec un œil que tu devras tenir fermé toutes les nuits de ta vie.
2. **Tenir.** Tu restes, la main ouverte, jusqu'au jour. Tous les autres sortent. Pas toi.
3. **Rendre.** Tu lui rends son œil et tu lui demandes de regarder la Porte pendant que vous passez. Il le fait si tu lui as dit la vérité sur ce que tu as vu.

Ceux que tu as éclairés en route ne sont pas là. On le voit.

**Interdit d'écriture : « il t'a laissé faire ».** Le vol reste un vrai vol, la fuite une vraie fuite, jusqu'à la dernière ligne.

## 4. Ce que le joueur fait

Il lit un écran court (moins de 90 mots), puis choisit entre trois actions au plus. Devant un obstacle, il reconnaît trois façons de faire :

- **Tenter** : il lance le dé.
- **Ouvrir la main** : il sait, tout de suite, à coup sûr. Le Geôlier aussi.
- **Faire confiance** : il parle, il donne, il suit. Parfois il a raison.

- **Le dé** : une dizaine de lancers, le premier avant la deuxième minute. L'anneau se remplit pour une raison toujours visible : un objet, une personne qui aide, l'œil.
- **La santé** : cinq carrés. Rater en éteint un, et l'histoire continue. À zéro, on reprend au dernier abri avec tous ses choix : « Non. Ça ne s'est pas passé comme ça. »
- **La carte** : une route verticale, six lieux, l'objectif en haut, deux marques, toi et lui.
- **Les objets** : quatre ou cinq dans tout le livre. Chacun sert à un moment précis.
- **Cinq règles, pas une de plus** : ouvrir la main (je vois, il voit) · bandeau orange (il regarde) · encoches pleines (mes chances) · carrés (ma santé) · la personne éclairée est emmenée.
- **Un seul prénom** : Maud. Les autres sont le portier, la boulangère, la passeuse.

## 5. Le début à construire après accord (environ 5 minutes)

1. Accueil.
2. Le parchemin : « Ma sœur sortira. Je servirai sept ans sous cet œil. » On signe.
3. « Sept ans plus tard. » Le refus, en bandeau orange.
4. La chambre. Il dort, ta main sur son œil. **Refermer les doigts** ou attendre encore une nuit (qui ramène ici : « Les nuits ne comptent pas »).
5. L'œil est à toi. Il se réveille. Premier choix de fuite.
6. L'escalier : trois marches manquent. Sauter dans le noir (dé, à moitié plein) ou ouvrir la main (on voit tout, le bandeau tombe : « Là. »). La règle est comprise sans être expliquée.
7. Le portier et la porte du bas.
8. Dehors : la tour éteinte, les volets qui s'ouvrent. La carte s'affiche pour la première fois.
9. La boulangère : « Monte. Mais ne touche pas aux sacs. » Un sac bouge. **Fin du début.**

À la fin, trois questions à poser à de vrais joueurs : où es-tu ? que veux-tu ? que se passe-t-il si tu ouvres la main ?

## 6. Les risques

1. **Le plus grand : que personne n'ouvre l'œil.** S'il finit toujours par punir, le joueur le range au chapitre 2 et il ne reste qu'un livre ordinaire. D'où le portier, qui demande à être vu, et l'homme du bois, dont il fallait se méfier. À mesurer sur les cinq premières minutes, avant d'écrire la suite.
2. **Le Geôlier prisonnier de son propre pacte** n'est pas une idée neuve. La fin tient au choix devant la Porte, pas à la surprise.
3. **La route est presque droite.** On rejoue pour les gens et les fins, pas pour découvrir de nouveaux lieux.
4. **Taille estimée** : environ 115 écrans écrits, 80 lus par partie, 40 minutes, une vingtaine d'illustrations.

## 7. D'où vient ce plan

Quatre plans écrits séparément, puis relus par trois critiques aux rôles différents : un joueur déjà perdu une fois, un éditeur, un gardien des décisions et du budget. Leurs refus communs, tous respectés ici : le « il t'a laissé faire », le Geôlier qui avance d'un cran à chaque ouverture (c'est le soupçon déguisé), une bonne fin cachée derrière une condition, une règle nouvelle au dernier chapitre, les prénoms en trop.
