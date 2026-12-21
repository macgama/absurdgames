# La Fabrique d’Absurdités

100 mini-jeux absurdes (FR/EN), seul ou entre potes sur un seul téléphone. Site statique : ouvrir index.html.

Émojis 3D : Microsoft Fluent Emoji (licence MIT).

## Compte ManiGames

`js/compte.js` branche le compte ManiGames partagé (module `https://manigames.online/compte/compte.js`) :
sans compte, tout reste dans le navigateur ; connecté, la progression (clés `fab_…`, sauf langue, durée,
joueurs et ligue de soirée) est sauvegardée en ligne, fusionnée sans perte, et un résumé s'affiche sur
https://manigames.online/compte/.

## Mise en ligne

Chaque push sur `main` lance le workflow « Deploy (Infomaniak) » qui envoie le site par SFTP dans
`sites/absurdgames.manigames.online`. Secrets à créer dans le dépôt : `INFOMANIAK_HOST`,
`INFOMANIAK_USER`, `INFOMANIAK_PASSWORD` (les mêmes que pour Minigames).

## Classement mondial

`js/classement.js` envoie les scores des jeux solo au serveur de classements ManiGames
(`https://pixelsports.manigames.online/api`, dépôt `macgama/mmosports`), dans des tableaux préfixés `ag-` :
`ag-gN-lL` (jeu N, niveau L), `ag-daily-AAAA-MM-JJ` (défi du jour) et `ag-stars` (total d'étoiles).
Page `#classement` (onglets Étoiles, Défi du jour, Par jeu ; lien direct `#classement-N-L`), place mondiale
sur l'écran de fin, sur la carte de résultat et dans le message partagé. Sans compte : invité avec un pseudo ;
connecté : pseudo du compte ManiGames.
