export function AideLabo({ fermer }: { fermer: () => void }) {
  return (
    <div className="voile">
      <div className="page fiche" role="dialog" aria-label="Comment marche le labo">
        <h2>Ton labo fabrique ta glace</h2>
        <p>Chaque machine suit une recette : ce qui <b>entre</b>, ce qui <b>sort</b>, et le temps que ça prend. Les tapis portent les produits d’une machine à l’autre.</p>
        <ol className="etapes">
          <li><b>Arrivages</b> : lait, sucre, arômes. Chaque unité est payée.</li>
          <li><b>Pasteurisateur</b> : lait + sucre → mix.</li>
          <li><b>Cuve</b> : le mix repose.</li>
          <li><b>Turbine</b> : mix mûr + arôme → glace molle.</li>
          <li><b>Cellule de froid</b> puis <b>vitrine</b> : les boules rejoignent ton stock.</li>
        </ol>
        <p><b>Pour produire plus :</b> l’onglet Labo montre ce qui ralentit. Ajoute cette machine, puis glisse le doigt pour lui amener ses ingrédients et emporter son produit.</p>
        <p><b>Astuce :</b> deux tapis peuvent se rejoindre. Deux tapis qui partent d’une machine se partagent sa sortie.</p>
        <button className="principal" onClick={fermer}>Compris</button>
      </div>
    </div>
  )
}
