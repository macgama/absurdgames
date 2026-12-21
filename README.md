# La Fabrique d’Absurdités

100 mini-jeux absurdes (FR/EN), seul ou entre potes sur un seul téléphone. Site statique : ouvrir index.html.

Émojis 3D : Microsoft Fluent Emoji (licence MIT).

## Langues

Tout le site est bilingue FR/EN (`T(fr, en)` dans le code) : la langue suit celle du navigateur, le bouton FR/EN la change.
`?lang=en` ou `?lang=fr` impose la langue d'une visite. La page `en/` porte les aperçus de lien en anglais
(`cover-en.png`, générée depuis `tools/cover-en.html`) puis renvoie sur le site en anglais en gardant le `#`.
Les liens partagés depuis la version anglaise passent par `en/`.

## Compte ManiGames

`js/compte.js` branche le compte ManiGames partagé (module `https://manigames.online/compte/compte.js`) :
sans compte, tout reste dans le navigateur ; connecté, la progression (clés `fab_…`, sauf langue, durée,
joueurs et ligue de soirée) est sauvegardée en ligne, fusionnée sans perte, et un résumé s'affiche sur
https://manigames.online/compte/.

## Mode Fête et Mode En ligne

`js/fete.js` ajoute trois pages : `#fete` (grand écran avec QR code, les téléphones deviennent des manettes),
`#enligne` (chacun chez soi : on crée un salon et on envoie le lien) et `#salon-CODE` (la manette).
9 épreuves (course d'escargots, Vrai ou Bidon, majorité absurde, réflexe, estimation, 10 secondes pile,
patate chaude, excuse bidon, et un jeu solo de la Fabrique joué en même temps sur chaque téléphone).

Liaison temps réel : le relais Colyseus « fete » du serveur ManiGames (`wss://pixelsports.manigames.online`,
le même que le Mode Fête de Minigames), avec un code de salon de 4 lettres. Rien à installer côté serveur.
Bibliothèques dans `js/lib/` (chargées seulement sur ces pages) : `@colyseus/sdk` 0.18 et `qrcode-generator` (MIT).
Tests : `?relay=off` avant le `#` coupe le relais (onglets d'un même navigateur seulement) ;
`?ep=race,bomb,solo` impose le programme de la soirée.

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
