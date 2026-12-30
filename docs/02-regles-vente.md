# Règles de vente (chapitres 1 et 2)

Le code de référence est `reference/code/camion.ts` et `donnees.ts`. **En cas de différence entre ce
texte et le code, le code a raison.** Signaler la différence.

## Départ
120 €, aucun stock, réputation 50, prix 2,50 €, lieu plage, météo « soleil ».

## Le matin
- Un bac = 40 boules = 18 €. Stock maximum : 240 boules (camionnette), 400 (local).
- Prix d'une boule : de 1,50 € à 4,00 €, par pas de 0,10 €.
- Lieu (chapitre 1) et loyer du jour : plage 15 €, lac 8 €, marché 20 € (le marché ferme à 13 h).
  Chapitre 2 : boutique, 40 €. Le loyer peut faire passer l'argent sous zéro.
- Commande spéciale (8 % des matins) : X boules d'un parfum, payées 1,5 fois le prix. On accepte si le
  stock suffit, sinon on ignore. Elle disparaît le lendemain.
- Panne de camionnette (5 % des matins, chapitre 1) : réparer 50 €, ou partir à 11 h.

## La météo
| Temps | Chance | Température | Clients |
|---|---|---|---|
| Canicule | 15 % | 34 °C | ×1,5 |
| Soleil | 55 % | 27 °C | ×1 |
| Nuageux | 20 % | 22 °C | ×0,7 |
| Orage | 10 % | 19 °C | ×0,3 |
La météo de demain est toujours exacte.

## Chaque minute, dans cet ordre
1. **Arrivée.** Chance = clients par heure (tableau `AFFLUENCE`) × météo × prix × réputation ÷ 60.
   - prix : `1 - (prix - 250) / 250`, borné entre 0,3 et 1,3 ;
   - réputation : `0,5 + reputation / 100`.
   Le client veut 1 (50 %), 2 (40 %) ou 3 boules (10 %) d'un parfum de la carte. File pleine (6) : perdu.
2. **Service.** 3 minutes par client. S'il n'y a pas assez de boules de son parfum, il part : perdu.
3. **Patience.** Un client qui attend plus de 15 minutes part : perdu.
4. **Heure.** À 19 h (ou 13 h au marché), la journée finit.

Réputation : +0,25 par client servi, −0,5 par client perdu, entre 0 et 100.

## Le soir
10 % de chaque parfum est perdu pendant la nuit (arrondi en dessous). Après le 12e jour : hiver.
Si le matin il reste moins de 18 € et moins de 40 boules : Mamie Jeanne prête 50 € (sans remboursement).

## Équilibrage mesuré
Un robot qui remplit la camionnette et reste à la plage finit le 1er été avec 3 846 € à 5 287 €
(moyenne 4 811 €, 30 parties). Le local coûte 3 000 € : il est donc accessible dès le premier hiver.
