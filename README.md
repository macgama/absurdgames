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
