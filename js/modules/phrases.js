// Les textes du résultat et des exemples de l'écran Règles : module pur, aucun accès au DOM.
import { CAISSES, getSeuilBonus, moitie } from './regles.js';

export const gorgeesTexte = (nombre) => `${nombre} gorgée${nombre > 1 ? 's' : ''}`;

const typeBonus = ({ des, bonusDes }) =>
    des.filter(de => de === bonusDes.valeur).length >= 3 ? 'brelan' : 'double';

const nomBonus = (manche) => `${typeBonus(manche)} de ${manche.bonusDes.valeur}`;

const estMoitie = (manche) => CAISSES[manche.caisse].echelle === 'moitie';

// D'où viennent les gorgées bues par tous : « double de 5 », « moitié du double de 5 »
function origineBonus(manche)
{
    const { bonusPourTous } = CAISSES[manche.caisse];
    return `${bonusPourTous === 'moitie' ? 'moitié du ' : ''}${nomBonus(manche)}`;
}

// « de Nico », « d'Alexis »
const de = (nom) => /^[aeiou]/i.test(nom.normalize('NFD')) ? `d'${nom}` : `de ${nom}`;

const majuscule = (texte) => texte[0].toUpperCase() + texte.slice(1);

export function phraseSomme({ des, somme })
{
    return des.length > 1 ? `Les dés font ${somme}` : `Le dé fait ${somme}`;
}

// Ce que les dés changent pour la manche, ou '' s'il ne se passe rien de spécial
export function phraseDes(manche)
{
    const { mode, bonusDes, exacts, multiplicateur, gorgees } = manche;
    const exact = exacts[0];

    if(mode === 'classique')
    {
        const effet = { 1: 'Rien à multiplier en petite caisse.', 2: 'Les gorgées sont doublées.', 3: 'Les gorgées sont triplées.' }[multiplicateur];
        if(bonusDes.actif)
        {
            return `${majuscule(nomBonus(manche))}${exact ? ` et somme exacte ${de(exact)}` : ''} ! ${effet}`;
        }
        return exact ? `${exact} a trouvé la somme exacte ! ${effet}` : '';
    }

    if(bonusDes.actif)
    {
        // Tout le monde a le même bonus
        const [{ bonus }] = Object.values(gorgees);
        return `${majuscule(nomBonus(manche))} ! Tout le monde boit ${gorgeesTexte(bonus)}`
            + (exact ? `, et ${exact} ne distribue rien.` : '.');
    }
    if(!exact)
    {
        return '';
    }
    if(!manche.distribution)
    {
        return `${exact} a trouvé la somme exacte, mais n'a personne à qui distribuer.`;
    }
    const donnees = Object.values(manche.distribution.repartition).reduce((total, n) => total + n, 0);
    return `${exact} a trouvé la somme exacte et distribue ${gorgeesTexte(donnees)}.`;
}

// Pourquoi ce joueur boit
export function phraseJoueur(manche, joueur)
{
    const { ecart, bonus, distribuees, total } = manche.gorgees[joueur];
    const { multiplicateur } = manche;
    const { pari } = manche.paris.find(p => p.joueur === joueur);

    if(ecart > 0)
    {
        const debut = `Tu as dit ${pari}, tu étais à ${manche.ecarts[joueur]} du résultat.`
            + (estMoitie(manche) ? ` La moitié : ${ecart}.` : '');
        if(bonus > 0)
        {
            return `${debut} Avec le ${nomBonus(manche)} : ${ecart} + ${bonus} = ${total}.`;
        }
        return multiplicateur > 1 ? `${debut} ${ecart} × ${multiplicateur} = ${total}.` : debut;
    }
    if(distribuees > 0)
    {
        const { donneur } = manche.distribution;
        return donneur === joueur
            ? `Tu as dit ${pari}, pile le résultat, et tu en as gardé pour toi.`
            : `Tu as dit ${pari}. C'est un cadeau ${de(donneur)}.`;
    }
    return `Tu as dit ${pari}. C'est la faute du ${nomBonus(manche)}.`;
}

// Le petit badge du résultat, ou '' sans bonus
export function texteBadge(manche)
{
    if(manche.multiplicateur > 1)
    {
        return `×${manche.multiplicateur}`;
    }
    if(manche.mode !== 'donne' || !manche.bonusDes.actif)
    {
        return '';
    }
    // On précise les gorgées quand ce n'est pas la valeur du dé : « DOUBLE 5 : 3 POUR TOUS »
    const { valeur } = manche.bonusDes;
    const [{ bonus }] = Object.values(manche.gorgees);
    return `${typeBonus(manche)} ${valeur}${bonus === valeur ? '' : ` : ${bonus}`} pour tous`.toUpperCase();
}

// Le calcul d'un joueur, pour vérifier : « Pari 5. Écart 7 → moitié : 4, puis × 2 = 8 »
export function calculJoueur(manche, joueur)
{
    const { ecart, bonus, distribuees, total } = manche.gorgees[joueur];
    const { multiplicateur } = manche;
    const { pari } = manche.paris.find(p => p.joueur === joueur);
    const ecartReel = manche.ecarts[joueur];

    if(ecart === 0)
    {
        const debut = `Pari ${pari}, écart ${ecartReel}.`;
        if(bonus > 0)
        {
            return `${debut} Boit ${bonus} (${origineBonus(manche)})`;
        }
        return distribuees > 0 ? `${debut} Boit ${distribuees} (cadeau ${de(manche.distribution.donneur)})` : debut;
    }

    const debut = `Pari ${pari}. Écart ${ecartReel}${estMoitie(manche) ? ` → moitié : ${ecart}` : ''}`;
    if(multiplicateur > 1)
    {
        return `${debut}, puis × ${multiplicateur} = ${total}`;
    }
    return bonus > 0 ? `${debut}, puis + ${bonus} (${origineBonus(manche)}) = ${total}` : debut;
}

// Le réglage en une ligne : « Petite caisse · moitié de l'écart · pas de multiplicateur · bonus au double »
export function resumeCaisse({ caisse, mode, nbDes })
{
    const { nom, echelle, multiplicateur, distribution } = CAISSES[caisse];
    return [
        nom,
        echelle === 'moitie' ? "moitié de l'écart" : 'écart entier',
        mode === 'classique'
            ? (multiplicateur ? "jusqu'à ×3" : 'pas de multiplicateur')
            : `${gorgeesTexte(distribution)} à distribuer`,
        `bonus au ${getSeuilBonus(nbDes) === 3 ? 'brelan' : 'double'}`
    ].join(' · ');
}
