// Historique des manches et calcul des stats : module pur, aucun accès au DOM ni au localStorage.
// On garde chaque manche entière : les stats sont toujours recalculées à partir de là.
import { getRef } from './refs.js';

const JOUEUR_EFFACE = 'Joueur effacé';

// Unique même entre plusieurs téléphones, pour pouvoir fusionner des historiques plus tard
export function creerId()
{
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// resultat : voir regles.js
export function creerManche(resultat, partieId)
{
    const { mode, caisse, nbDes, des, somme, paris, multiplicateur, bonusDes, exacts, perdants,
        ecarts, distribution, distributionVolee, gorgees, refs } = resultat;
    return {
        id: creerId(),
        date: new Date().toISOString(),
        partieId,
        mode, caisse, nbDes, des, somme, paris, multiplicateur, bonusDes, exacts, perdants,
        ecarts, distribution, distributionVolee, gorgees, refs
    };
}

// Les premières manches enregistrées avaient un plafond (brut / bu) : on garde ce qui a été bu
export function convertirAnciennes(historique)
{
    return historique.map(manche => ({
        ...manche,
        gorgees: Object.fromEntries(Object.entries(manche.gorgees).map(([joueur, { brut, bu, total, ...detail }]) =>
            [joueur, { ...detail, total: total ?? bu ?? brut }]))
    }));
}

// Un filtre absent laisse tout passer
export function filtrer(historique, { mode, caisse, partieId } = {})
{
    return historique.filter(manche =>
        (!mode || manche.mode === mode)
        && (!caisse || manche.caisse === caisse)
        && (!partieId || manche.partieId === partieId));
}

function creerStats(joueur)
{
    return {
        joueur,
        manches: 0,
        perdues: 0,
        gorgees: 0,
        record: 0,
        exacts: 0,
        plusGrosEcart: 0,
        refs: new Map(),
        classique: { manches: 0, x2Subis: 0, x3Subis: 0, x2Provoques: 0, x3Provoques: 0, sansMultiplicateur: 0, avecMultiplicateur: 0 },
        donne: { manches: 0, ecart: 0, bonus: 0, donnees: 0, recues: 0, donneurs: new Map(), volees: 0 }
    };
}

const ajouter = (compteurs, cle, nombre) => compteurs.set(cle, (compteurs.get(cle) ?? 0) + nombre);

function compterClassique(stats, manche, joueur)
{
    const { ecart, total } = manche.gorgees[joueur];
    const perdu = manche.perdants.includes(joueur);
    const exact = manche.exacts.includes(joueur);

    stats.manches++;
    [2, 3].filter(x => x === manche.multiplicateur).forEach(x => {
        stats[`x${x}Subis`] += perdu ? 1 : 0;
        stats[`x${x}Provoques`] += exact ? 1 : 0;
    });
    // Ce que le joueur aurait bu sans multiplicateur, et ce qui a été ajouté
    const base = Math.min(ecart, total);
    stats.sansMultiplicateur += base;
    stats.avecMultiplicateur += total - base;
}

function compterDonne(stats, manche, joueur)
{
    const { ecart, bonus, distribuees } = manche.gorgees[joueur];

    stats.manches++;
    stats.ecart += ecart;
    stats.bonus += bonus;

    if(manche.distribution)
    {
        const { donneur, repartition } = manche.distribution;
        if(donneur === joueur)
        {
            stats.donnees += Object.values(repartition).reduce((total, n) => total + n, 0);
        }
        if(distribuees > 0)
        {
            stats.recues += distribuees;
            ajouter(stats.donneurs, donneur, distribuees);
        }
    }
    stats.volees += manche.distributionVolee === joueur ? 1 : 0;
}

// Renvoie les stats de chaque joueur, du plus gros buveur au plus petit
export function calculerStats(manches)
{
    const parJoueur = new Map();

    manches.forEach(manche => {
        Object.keys(manche.gorgees).forEach(joueur => {
            if(!parJoueur.has(joueur))
            {
                parJoueur.set(joueur, creerStats(joueur));
            }
            const stats = parJoueur.get(joueur);
            const { total } = manche.gorgees[joueur];

            stats.manches++;
            stats.perdues += manche.perdants.includes(joueur) ? 1 : 0;
            stats.exacts += manche.exacts.includes(joueur) ? 1 : 0;
            stats.gorgees += total;
            stats.record = Math.max(stats.record, total);
            stats.plusGrosEcart = Math.max(stats.plusGrosEcart, manche.ecarts[joueur]);
            // Une ref supprimée du tableau est simplement ignorée
            manche.refs
                .filter(id => getRef(id)?.concernes(manche).includes(joueur))
                .forEach(id => ajouter(stats.refs, id, 1));

            if(manche.mode === 'classique')
            {
                compterClassique(stats.classique, manche, joueur);
            }
            else
            {
                compterDonne(stats.donne, manche, joueur);
            }
        });
    });

    return [...parJoueur.values()].sort((a, b) => b.gorgees - a.gorgees || a.joueur.localeCompare(b.joueur));
}

// Total bu par chaque joueur dans une partie : { joueur: gorgées }
export function totauxPartie(historique, partieId)
{
    return Object.fromEntries(calculerStats(filtrer(historique, { partieId })).map(s => [s.joueur, s.gorgees]));
}

const TITRES = [
    { nom: 'La plus grosse caisse', unites: ['gorgée', 'gorgées'], valeur: (s) => s.gorgees },
    { nom: 'Le devin', unites: ['somme exacte', 'sommes exactes'], valeur: (s) => s.exacts },
    { nom: 'Le traquenardé', unites: ['×3 subi', '×3 subis'], valeur: (s) => s.classique.x3Subis },
    { nom: 'Le chat noir', unites: ['manche perdue', 'manches perdues'], valeur: (s) => s.perdues },
    { nom: 'Le distributeur', unites: ['gorgée donnée', 'gorgées données'], valeur: (s) => s.donne.donnees }
];

// Un titre sans gagnant (valeur à 0) n'est pas attribué. En cas d'égalité, il est partagé.
export function trouverTitres(stats)
{
    return TITRES
        .map(({ nom, unites, valeur }) => {
            const meilleur = Math.max(0, ...stats.map(valeur));
            return { nom, unite: unites[meilleur > 1 ? 1 : 0], valeur: meilleur, joueurs: stats.filter(s => valeur(s) === meilleur).map(s => s.joueur) };
        })
        .filter(titre => titre.valeur > 0);
}

// Retire un joueur de l'historique sans changer les stats des autres
export function oublierJoueur(historique, joueur)
{
    const sansLui = (liste) => liste.filter(nom => nom !== joueur);
    const sansCle = (objet) => Object.fromEntries(Object.entries(objet).filter(([nom]) => nom !== joueur));

    return historique
        .map(manche => {
            if(!Object.hasOwn(manche.gorgees, joueur))
            {
                return manche;
            }
            let { distribution } = manche;
            if(distribution)
            {
                distribution = {
                    donneur: distribution.donneur === joueur ? JOUEUR_EFFACE : distribution.donneur,
                    repartition: Object.fromEntries(Object.entries(distribution.repartition)
                        .map(([nom, n]) => [nom === joueur ? JOUEUR_EFFACE : nom, n]))
                };
            }
            return {
                ...manche,
                paris: manche.paris.filter(p => p.joueur !== joueur),
                exacts: sansLui(manche.exacts),
                perdants: sansLui(manche.perdants),
                ecarts: sansCle(manche.ecarts),
                gorgees: sansCle(manche.gorgees),
                distribution,
                distributionVolee: manche.distributionVolee === joueur ? null : manche.distributionVolee
            };
        })
        .filter(manche => manche.paris.length > 0);
}
