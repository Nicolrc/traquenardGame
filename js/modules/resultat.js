import { MESSAGE_PAR_DEFAUT, getRef, messageRef } from './refs.js';
import { UI, creer, creerBouton } from './ui.js';

const gorgeesTexte = (nombre) => `${nombre} gorgée${nombre > 1 ? 's' : ''}`;

// Explique d'où viennent les gorgées d'un joueur
function detailler(resultat, joueur)
{
    const { ecart, bonus, distribuees, brut, bu } = resultat.gorgees[joueur];
    const morceaux = [];
    if(ecart > 0)
    {
        morceaux.push(`écart ${ecart}${resultat.multiplicateur > 1 ? ` ×${resultat.multiplicateur}` : ''}`);
    }
    if(bonus > 0)
    {
        morceaux.push(`bonus des dés ${bonus}`);
    }
    if(distribuees > 0)
    {
        morceaux.push(`offert par ${resultat.distribution.donneur} ${distribuees}`);
    }
    if(brut > bu)
    {
        morceaux.push(`plafonné, ${brut} au départ`);
    }
    return morceaux.join(' + ').replace(' + plafonné', ', plafonné');
}

export function ouvrirResultat(resultat)
{
    const refs = resultat.refs.map(getRef);
    const [titre, ...autres] = refs.filter(ref => !ref.surNom);
    const surNom = refs.filter(ref => ref.surNom);

    document.getElementById('titre-resultat').textContent = titre ? messageRef(titre, resultat) : MESSAGE_PAR_DEFAUT;
    document.getElementById('resultat-refs').replaceChildren(
        ...autres.map(ref => creer('span', 'etiquette', messageRef(ref, resultat))));
    document.getElementById('resultat-somme').textContent = resultat.des.length > 1
        ? `${resultat.des.join(' + ')} = ${resultat.somme}`
        : `Le dé a fait ${resultat.somme}`;

    // Ceux qui boivent le plus en premier
    const joueurs = resultat.paris.toSorted((a, b) => resultat.gorgees[b.joueur].bu - resultat.gorgees[a.joueur].bu);
    document.getElementById('resultat-joueurs').replaceChildren(...joueurs.map(({ joueur, pari }) => {
        const { bu } = resultat.gorgees[joueur];
        const ligne = creer('li', resultat.perdants.includes(joueur) ? 'perdant' : '');

        const infos = creer('div', 'nom');
        infos.append(creer('strong', '', joueur));
        surNom.filter(ref => ref.concernes(resultat).includes(joueur))
            .forEach(ref => infos.append(creer('span', 'etiquette', messageRef(ref, resultat))));
        const detail = detailler(resultat, joueur);
        infos.append(creer('div', 'detail', `Pari : ${pari}${detail ? ` · ${detail}` : ''}`));

        const verre = creer('span', bu > 0 ? 'gorgees' : 'gorgees sec', String(bu));
        verre.setAttribute('aria-label', gorgeesTexte(bu));
        ligne.append(infos, verre);
        return ligne;
    }));

    document.getElementById('resultat-suite').textContent = `${resultat.prochainALaMain} reprend la main.`;
    UI.ouvrir('dialog-resultat');
}

// La Donne : le joueur qui a trouvé la somme exacte répartit ses gorgées.
// valider reçoit la répartition { joueur: nombre }
export function ouvrirDistribution(resultat, valider)
{
    const { joueur: donneur, quantite, interdits } = resultat.aDistribuer;
    const repartition = new Map(resultat.paris
        .map(p => p.joueur)
        .filter(joueur => !interdits.includes(joueur))
        .map(joueur => [joueur, 0]));

    document.getElementById('nom-donneur').textContent = donneur;
    document.getElementById('distribution-interdits').textContent =
        `Pas touche à ${interdits.join(' et ')}, déjà de corvée !`;

    const boutonValider = document.getElementById('valider-distribution');
    const reste = () => quantite - [...repartition.values()].reduce((total, n) => total + n, 0);
    const lignes = [];

    const actualiser = () => {
        document.getElementById('reste-a-donner').textContent = reste() > 0
            ? `Encore ${gorgeesTexte(reste())} à donner`
            : 'Tout est servi !';
        lignes.forEach(({ joueur, compteur, moins, plus }) => {
            compteur.textContent = repartition.get(joueur);
            moins.disabled = repartition.get(joueur) === 0;
            plus.disabled = reste() === 0;
        });
        boutonValider.disabled = reste() > 0;
    };

    document.getElementById('liste-distribution').replaceChildren(...[...repartition.keys()].map(joueur => {
        const changer = (ecart) => () => {
            repartition.set(joueur, repartition.get(joueur) + ecart);
            actualiser();
        };
        const moins = creerBouton('btn-compteur', '−', changer(-1));
        const plus = creerBouton('btn-compteur', '+', changer(1));
        moins.setAttribute('aria-label', `Une gorgée de moins pour ${joueur}`);
        plus.setAttribute('aria-label', `Une gorgée de plus pour ${joueur}`);
        const compteur = creer('span', 'compteur', '0');
        lignes.push({ joueur, compteur, moins, plus });

        const ligne = creer('li');
        ligne.append(creer('span', 'nom', joueur), moins, compteur, plus);
        return ligne;
    }));

    // onclick : remplace l'action de la manche précédente
    boutonValider.onclick = () => valider(Object.fromEntries(repartition));
    actualiser();
    UI.ouvrir('dialog-distribution');
}
