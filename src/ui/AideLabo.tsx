export function AideLabo({ fermer }: { fermer: () => void }) {
  return (
    <div className="voile">
      <div className="page fiche" role="dialog" aria-label="Comment marche le labo">
        <h2>Ton labo fabrique ta glace</h2>
        <p>Il est fait de <b>briques</b> qui s’emboîtent de haut en bas. Ce qu’un étage fabrique passe tout seul au suivant.</p>
        <ol className="etapes">
          <li><b>Lait et sucre</b> : chaque unité est payée.</li>
          <li><b>Pasteurisateur</b> : lait + sucre → mix.</li>
          <li><b>Cuve</b> : le mix repose.</li>
          <li><b>Arôme et turbine</b> : mix mûr + arôme → glace molle. Touche l’arôme pour choisir le parfum.</li>
          <li><b>Froid</b> puis <b>vitrine</b> : les boules rejoignent ton stock.</li>
        </ol>
        <p><b>Régulateur</b> (en option) : il arrête un arôme quand tu as assez de ce parfum.</p>
        <p><b>Pour produire plus :</b> l’étage en jaune ralentit tout. Fais glisser une brique depuis la boîte du bas jusqu’à sa place. Pour en ranger une, ramène-la dans la boîte.</p>
        <button className="principal" onClick={fermer}>Compris</button>
      </div>
    </div>
  )
}
