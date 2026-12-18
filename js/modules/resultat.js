import { gorgeesTexte, phraseDes, phraseJoueur, phraseSomme, phraseTranquilles } from './phrases.js';
import { MESSAGE_PAR_DEFAUT, getRef, messageRef } from './refs.js';
import { UI, creer, creerBouton } from './ui.js';

// Un encadré par joueur qui boit, le plus assoiffé en premier
export function creerBuveurs(resultat)
{
    const surNom = resultat.refs.map(getRef).filter(ref => ref.surNom);
    const buveurs = resultat.paris
        .map(({ joueur }) => ({ joueur, total: resultat.gorgees[joueur].total }))
        .filter(({ total }) => total > 0)
        .sort((a, b) => b.total - a.total);

    const liste = creer('ul', 'buveurs');
    liste.append(...buveurs.map(({ joueur, total }) => {
        const ligne = creer('li', resultat.perdants.includes(joueur) ? 'perdant' : '');
        ligne.append(creer('h3', '', `${joueur} boit ${gorgeesTexte(total)}`));
        surNom.filter(ref => ref.concernes(resultat).includes(joueur))
            .forEach(ref => ligne.append(creer('span', 'etiquette', messageRef(ref, resultat))));
        ligne.append(creer('p', '', phraseJoueur(resultat, joueur)));
        return ligne;
    }));
    return liste;
}

export function ouvrirResultat(resultat)
{
    const refs = resultat.refs.map(getRef);
    const [titre, ...autres] = refs.filter(ref => !ref.surNom);
    const ecrire = (id, texte) => {
        document.getElementById(id).textContent = texte;
    };

    ecrire('titre-resultat', titre ? messageRef(titre, resultat) : MESSAGE_PAR_DEFAUT);
    document.getElementById('resultat-refs').replaceChildren(
        ...autres.map(ref => creer('span', 'etiquette', messageRef(ref, resultat))));
    ecrire('resultat-somme', phraseSomme(resultat));
    ecrire('resultat-des', phraseDes(resultat));

    document.getElementById('resultat-joueurs').replaceChildren(creerBuveurs(resultat));

    ecrire('resultat-tranquilles', phraseTranquilles(resultat));
    ecrire('resultat-suite', `${resultat.prochainALaMain} reprend la main.`);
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
