import { DES_SVG } from './desSvg.js';
import { calculJoueur, gorgeesTexte, phraseDes, texteBadge } from './phrases.js';
import { getRef, messageRef } from './refs.js';
import { UI, creer, creerBouton } from './ui.js';

// Au-delà, on écrit un peu plus petit pour que tout le monde tienne à l'écran
const MAX_GROS_BUVEURS = 4;

// Qui boit, et combien : le reste est replié dans « Voir le détail »
export function ouvrirResultat(resultat)
{
    const element = (id) => document.getElementById(id);

    element('resultat-des').replaceChildren(...resultat.des.map(face => {
        const de = creer('span', 'mini-de');
        de.innerHTML = DES_SVG[face];
        return de;
    }));
    element('resultat-somme').textContent = `= ${resultat.somme}`;

    // Une seule ref, la plus importante. Les autres sont quand même comptées dans les stats.
    const [ref] = resultat.refs.map(getRef);
    element('resultat-ref').textContent = ref ? messageRef(ref, resultat) : '';

    const buveurs = resultat.paris
        .map(({ joueur }) => ({ joueur, total: resultat.gorgees[joueur].total }))
        .filter(({ total }) => total > 0)
        .sort((a, b) => b.total - a.total);
    element('resultat-buveurs').classList.toggle('nombreux', buveurs.length > MAX_GROS_BUVEURS);
    element('resultat-buveurs').replaceChildren(...buveurs.map(({ joueur, total }) => {
        const ligne = creer('li');
        const nombre = creer('strong', '', String(total));
        nombre.setAttribute('aria-label', gorgeesTexte(total));
        ligne.append(creer('span', 'nom', joueur), nombre);
        return ligne;
    }));
    element('resultat-badge').textContent = texteBadge(resultat);

    element('resultat-detail').open = false;
    element('detail-des').textContent = phraseDes(resultat);
    element('detail-joueurs').replaceChildren(...resultat.paris.map(({ joueur }) => {
        const ligne = creer('li');
        ligne.append(creer('strong', '', joueur), creer('span', '', calculJoueur(resultat, joueur)));
        return ligne;
    }));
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
