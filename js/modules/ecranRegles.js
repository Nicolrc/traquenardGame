// Écran des règles. Les valeurs viennent de CAISSES et de REFS, et les exemples
// sont calculés par regles.js : changer une règle met cet écran à jour tout seul.
import { etat } from './etat.js';
import { gorgeesTexte, phraseDes, phraseJoueur, phraseSomme } from './phrases.js';
import { REFS, messageRef } from './refs.js';
import { CAISSES, MODES, appliquerDistribution, calculerManche, getPlage } from './regles.js';
import { UI, creer, creerBouton } from './ui.js';

function creerListe(textes, balise = 'ul')
{
    const liste = creer(balise, 'regles-liste');
    liste.append(...textes.map(texte => creer('li', '', texte)));
    return liste;
}

// Un encadré par joueur qui boit, avec l'explication, le plus assoiffé en premier
function creerBuveurs(resultat)
{
    const buveurs = resultat.paris
        .map(({ joueur }) => ({ joueur, total: resultat.gorgees[joueur].total }))
        .filter(({ total }) => total > 0)
        .sort((a, b) => b.total - a.total);

    const liste = creer('ul', 'buveurs');
    liste.append(...buveurs.map(({ joueur, total }) => {
        const ligne = creer('li', resultat.perdants.includes(joueur) ? 'perdant' : '');
        ligne.append(
            creer('h3', '', `${joueur} boit ${gorgeesTexte(total)}`),
            creer('p', '', phraseJoueur(resultat, joueur))
        );
        return ligne;
    }));
    return liste;
}

// Joue une vraie manche avec les règles du jeu et l'explique
function creerExemple(titre, mode, paris, des, distribuerA = null)
{
    let resultat = calculerManche({ mode, caisse: 'moyenne', paris, des });
    if(resultat.aDistribuer)
    {
        resultat = appliquerDistribution(resultat, { [distribuerA]: resultat.aDistribuer.quantite });
    }

    const exemple = creer('section', 'exemple');
    exemple.append(
        creer('h3', '', titre),
        creer('p', '', `Paris : ${paris.map(p => `${p.joueur} ${p.pari}`).join(', ')}.`),
        creer('p', '', `Dés : ${des.join(', ')}. ${phraseSomme(resultat)}.`),
        creer('p', '', phraseDes(resultat)),
        creerBuveurs(resultat)
    );
    return exemple;
}

const parier = (nico, lea, max) => [
    { joueur: 'Nico', pari: nico },
    { joueur: 'Léa', pari: lea },
    { joueur: 'Max', pari: max }
];

function creerPrincipe()
{
    const { min, max } = getPlage(etat.nbDes);
    return [
        creer('p', '', 'Devine la somme des dés. Le plus loin du résultat boit.'),
        creerListe([
            `Chacun parie à son tour sur la somme des dés. En ce moment, c'est entre ${min} et ${max}.`,
            'Une somme déjà pariée est prise : trouve autre chose.',
            'On lance les dés.',
            "Ton écart, c'est la différence entre ton pari et la somme des dés. Le plus gros écart perd et boit.",
            'En cas d\'égalité, tous les ex-aequo boivent.',
            'Le perdant reprend la main : il parie en premier à la manche suivante. S\'ils sont plusieurs, c\'est le premier à avoir parié.'
        ], 'ol')
    ];
}

const ECHELLES = { moitie: 'la moitié de son écart', entier: 'son écart' };
const BONUS_POUR_TOUS = { un: '1 gorgée', moitie: 'la moitié du dé répété', valeur: 'la valeur du dé répété' };

function creerCaisses()
{
    const caisses = Object.entries(CAISSES);
    const lignes = [
        ['Le perdant boit', c => ECHELLES[c.echelle]],
        ['Multiplicateur (Classique)', c => c.multiplicateur ? "jusqu'à ×3" : 'aucun'],
        ['Gorgées à distribuer (La Donne)', c => c.distribution],
        ['Bonus des dés, chacun boit (La Donne)', c => BONUS_POUR_TOUS[c.bonusPourTous]]
    ];

    const tableau = creer('table', 'tableau-caisses');
    const entete = creer('tr');
    entete.append(creer('td'), ...caisses.map(([id, caisse]) => {
        const cellule = creer('th', id === etat.caisse ? 'en-cours' : '', caisse.nom);
        cellule.scope = 'col';
        if(id === etat.caisse)
        {
            cellule.append(creer('span', 'detail', 'en cours'));
        }
        return cellule;
    }));
    tableau.append(entete, ...lignes.map(([nom, valeur]) => {
        const ligne = creer('tr');
        const titre = creer('th', '', nom);
        titre.scope = 'row';
        ligne.append(titre, ...caisses.map(([id, caisse]) =>
            creer('td', id === etat.caisse ? 'en-cours' : '', String(valeur(caisse)))));
        return ligne;
    }));

    return [
        creer('p', '', 'Plus la caisse est grosse, plus ça tape. Le nombre de dés se règle à part, dans les paramètres.'),
        tableau,
        creer('p', '', "La moitié est toujours arrondie au-dessus : un écart de 7 donne 4 gorgées, un écart de 1 en donne 1."),
        creer('p', '', 'Bonus des dés : un double avec 2 dés. À partir de 3 dés, il faut un brelan (au moins 3 dés identiques), une simple paire ne compte pas.')
    ];
}

function creerClassique()
{
    // Les caisses qui ne vont pas jusqu'au ×3
    const limitees = Object.values(CAISSES).filter(c => !c.multiplicateur)
        .map(c => `${c.nom} : rien n'est multiplié.`);
    return [
        creer('p', '', 'Le perdant boit son écart. Les dés peuvent faire grimper l\'addition :'),
        creerListe([
            'Bonus des dés (double ou brelan selon la caisse) : ×2.',
            'Quelqu\'un trouve la somme exacte : ×2.',
            'Les deux en même temps : ×3.',
            ...limitees
        ]),
        creerExemple('Exemple : un double', 'classique', parier(10, 11, 14), [2, 2, 5]),
        creerExemple('Exemple : le traquenard', 'classique', parier(9, 12, 16), [3, 3, 3])
    ];
}

function creerDonne()
{
    const quantites = Object.values(CAISSES)
        .map(c => `${c.nom.toLowerCase()} ${c.distribution}`).join(', ');
    return [
        creer('p', '', 'Le perdant boit son écart, sans multiplicateur. Mais :'),
        creerListe([
            `Si tu trouves la somme exacte, tu distribues des gorgées à qui tu veux, sauf au perdant (${quantites}).`,
            'Si tous les autres sont perdants (toujours le cas à deux joueurs), il n\'y a pas de distribution.',
            'Bonus des dés (double ou brelan selon la caisse) : tout le monde boit la valeur du dé répété. Un double de 4, c\'est 4 gorgées chacun.',
            'Double et somme exacte en même temps : le double l\'emporte. Personne ne distribue, et le perdant boit son écart en plus.'
        ]),
        creerExemple('Exemple : la somme exacte', 'donne', parier(11, 12, 15), [1, 4, 6], 'Léa'),
        creerExemple('Exemple : le double l\'emporte', 'donne', parier(9, 11, 14), [3, 3, 5])
    ];
}

function creerRefs()
{
    const liste = creer('dl', 'regles-refs');
    REFS.toSorted((a, b) => a.priorite - b.priorite).forEach(ref => {
        const bloc = creer('div');
        // Le message du traquenard dépend de la manche : ici on montre la version ×3
        bloc.append(creer('dt', '', messageRef(ref, { multiplicateur: 3 })), creer('dd', '', ref.situation));
        liste.append(bloc);
    });
    return [
        creer('p', '', 'Des clins d\'œil, pas des gages. Le résultat n\'affiche que la plus importante, mais toutes comptent dans les stats.'),
        liste
    ];
}

const ONGLETS = [
    { id: 'principe', nom: 'Le principe', contenu: creerPrincipe },
    { id: 'caisses', nom: 'Les caisses', contenu: creerCaisses },
    { id: 'classique', nom: MODES.classique, contenu: creerClassique },
    { id: 'donne', nom: MODES.donne, contenu: creerDonne },
    { id: 'refs', nom: 'Les refs', contenu: creerRefs }
];

export const EcranRegles =
{
    init()
    {
        const barre = document.getElementById('regles-onglets');
        barre.append(...ONGLETS.map(({ id, nom }) => {
            const onglet = creerBouton('onglet', nom, () => this.choisir(id));
            onglet.id = `onglet-${id}`;
            onglet.setAttribute('role', 'tab');
            onglet.setAttribute('aria-controls', 'regles-contenu');
            return onglet;
        }));

        // Flèches du clavier, comme dans tout système d'onglets
        barre.addEventListener('keydown', (e) => {
            const sens = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if(sens)
            {
                e.preventDefault();
                const actuel = ONGLETS.findIndex(({ id }) => `onglet-${id}` === e.target.id);
                const { id } = ONGLETS[(actuel + sens + ONGLETS.length) % ONGLETS.length];
                this.choisir(id);
                document.getElementById(`onglet-${id}`).focus();
            }
        });
    },

    // S'ouvre sur le mode en cours
    ouvrir()
    {
        UI.ouvrir('dialog-regles');
        this.choisir(etat.mode);
        document.getElementById(`onglet-${etat.mode}`).focus({ preventScroll: true });
    },

    choisir(choix)
    {
        ONGLETS.forEach(({ id, contenu }) => {
            const onglet = document.getElementById(`onglet-${id}`);
            const actif = id === choix;
            onglet.setAttribute('aria-selected', String(actif));
            onglet.tabIndex = actif ? 0 : -1;
            if(actif)
            {
                const zone = document.getElementById('regles-contenu');
                zone.replaceChildren(...contenu());
                zone.setAttribute('aria-labelledby', onglet.id);

                // Centre l'onglet dans la barre qui défile
                const barre = onglet.parentElement;
                barre.scrollLeft = onglet.offsetLeft - (barre.clientWidth - onglet.offsetWidth) / 2;
            }
        });
        document.getElementById('dialog-regles').scrollTop = 0;
    }
};
