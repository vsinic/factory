# Interface

## Disposition
La vue 3D remplit la fenêtre. Par-dessus :
- **en haut à droite** : trois pastilles (argent, météo + température, étoiles) ;
- **en haut à gauche** : page de carnet « Été N, jour J/12 » avec l'heure et la file ;
- **en bas** : la page de la phase en cours (matin, journée, soir, hiver).
Sous 700 px de large : la page du bas prend toute la largeur, hauteur max 45 % de l'écran, défilable.

## Style
| Élément | Valeur |
|---|---|
| Fond des pages | `#fffaf0`, coins 16 px, ombre `0 8px 22px #0002` |
| Lignes de cahier | `repeating-linear-gradient(transparent 0 27px, #d6e6f2 27px 28px)`, interligne 28 px |
| Texte / titres | `#4a3426` / `#c8443f` |
| Bouton principal | fond `#ef6f6c`, texte blanc ; secondaire : fond `#7fd0bd` ; désactivé : opacité 0,4 |
| Taille minimale d'un bouton | 44 × 44 px |

## `euros(centimes)`
`new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(centimes / 100)`

## Heure affichée
minute 0 = « 9 h 00 » ; `h = 9 + Math.floor(minute / 60)`, minutes sur 2 chiffres.

## Page « Matin »
- « Aujourd'hui : {Soleil, 27 °C}. Demain : {Canicule, 34 °C}. »
- Une ligne par parfum : nom, stock, bouton « + 1 bac (18,00 €) » désactivé si `acheterBac` échouerait.
- Prix : boutons « − » et « + », valeur au milieu.
- Lieu (chapitre 1) : 3 boutons « Plage (15 €) », « Lac (8 €) », « Marché (20 €, ferme à 13 h) ».
- Si commande : « {40} boules de {fraise} pour {150,00 €} » + bouton « Accepter » (désactivé si stock insuffisant).
- Si panne : « La camionnette ne démarre pas. » + bouton « Réparer (50 €) » + « Sinon tu pars à 11 h. »
- Bouton principal « Ouvrir ».

## Page « Journée »
Boutons « Pause », « ×1 », « ×3 » ; « Servis : n », « Perdus : n », « Recette : x € » ; stock par parfum ;
boutons d'achat de bac (on peut réapprovisionner en journée).

## Page « Soir »
Recette, boules vendues, clients servis et perdus, réputation. Bouton « Jour suivant ».
Jour 12 : bouton « Fermer pour l'hiver ».

## Page « Hiver »
Étoiles à dépenser ; l'arbre en 3 colonnes (acheté = vert, achetable = bouton, verrouillé = grisé) ;
chapitre 1 : « Acheter le local (3 000,00 €) » ; bouton « Lancer l'été N+1 ».

## Construire (chapitre 2)
Bouton « Aménager » (matin et journée ; met en pause). Barre d'outils : Tapis, les 5 machines avec leur
prix, Démolir, Fermer. Tapis : on touche une case ; la direction est choisie par 4 boutons fléchés.
Glisser le doigt/la souris pose une suite de tapis orientés selon le mouvement. La case visée est
surlignée en vert (possible) ou rouge. Toucher une machine ouvre sa fiche : avancement, parfum (pasteurisateur),
« Entretenir (30 €) » si alerte, « en panne encore n min ».

## Messages (bulle 3 s, en haut au centre)
« Plus de {parfum} ! » · « La turbine fait un bruit bizarre… » · « Un lot a fondu ! » ·
« Pas assez d'argent. » · « Mamie Jeanne te prête 50 €. »
