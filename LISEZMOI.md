# Donjon vivant, l'application iPhone

Cette branche ne contient que l'application. Le jeu lui-même vit dans le dossier `donjon/` de la branche `gh-pages`, à l'adresse https://patrickmorvan21.github.io/Pat/donjon/ : c'est là que l'application vient chercher chaque nouvelle version, toute seule, à l'ouverture. On ne renvoie donc une application à Apple que si sa coque change, ou tous les 90 jours tant qu'elle passe par TestFlight.

- `www/` : le jeu embarqué, pour jouer dès la première ouverture, même sans réseau.
- `www-boutique/` : la version pour la boutique d'Apple. Elle se suffit à elle-même : elle ne va rien chercher (règle 2.5.2), et la page « Voir un moment » n'y est pas.
- `ios/` : la coque. Écran couché, aucune barre, le premier glissement depuis un bord va au jeu.
- La partie est gardée dans iCloud, sans rien demander : `DonjonPlugin.swift` ouvre la réserve de 1 Mo du compte Apple (`NSUbiquitousKeyValueStore`), `garde.js`, dans le jeu, décide quoi y mettre. L'envoi vérifie que la version signée y a droit, et s'arrête sinon.
- `essais/` : la petite scène jouée dans un iPhone simulé à chaque envoi. Elle n'est jamais dans l'application envoyée.
- `.github/workflows/donjon-iphone.yml` : construit, essaie, puis signe et envoie à TestFlight.

Pour l'envoi, quatre secrets sont à créer une seule fois dans les réglages du dépôt (Settings, Secrets and variables, Actions) :

| Nom | Où le trouver |
| --- | --- |
| `ASC_KEY_ID` | App Store Connect, Utilisateurs et accès, Intégrations, l'identifiant de la clé |
| `ASC_ISSUER_ID` | même page, tout en haut |
| `ASC_KEY_P8` | le contenu du fichier `.p8` téléchargé avec la clé |
| `APPLE_TEAM_ID` | developer.apple.com, Compte, Détails de l'adhésion |

Tant qu'il en manque un, rien n'est envoyé à Apple. Les quatre sont en place depuis le 28 décembre 2026.

Pour savoir où l'on en est : onglet Actions, « Donjon, application iPhone », le dernier envoi. Une note en haut de la page dit s'il manque un secret (« Clé »), quelle version est partie, puis quand Apple la dit prête (« TestFlight »). Une version prête arrive d'elle-même au groupe « Premiers essais ».

Pour renvoyer l'application sans refaire l'essai sur l'iPhone simulé, écrire `[envoi seul]` dans le message du commit. L'inverse, `[essai seul]`, essaie sans rien envoyer à Apple. `outils/apple.mjs` vérifie la clé avant de réserver un Mac, puis suit la version jusqu'à ce qu'elle soit prête dans TestFlight. Il n'affiche jamais la clé.

Pour essayer la version de la boutique, ajouter `[boutique]` au message : elle est construite, ouverte et photographiée sur un iPhone simulé, et rien ne part. **Pour l'envoyer chez Apple, il faut écrire en plus `[pour Apple]`** : elle arrive alors dans TestFlight, et y remplace celle qui se met à jour toute seule. À ne faire que pour la vraie sortie, avec l'accord de Patrick. L'envoi à l'examen d'Apple reste un geste à part, dans App Store Connect.

Si « envoi » s'arrête avec « The job was not acquired by Runner », GitHub n'avait pas de Mac libre : rien n'est parti chez Apple. L'envoi se remet seul dans la file, quatre fois en tout. Si aucune n'aboutit, relancer l'exécution depuis l'onglet Actions (« Re-run failed jobs ») suffit.

Sur un Mac, sans passer par GitHub : `npm ci`, `npx cap sync ios`, puis `npx cap open ios`.
