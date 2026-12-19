// Les textes du résultat et des exemples de l'écran Règles : module pur, aucun accès au DOM.

export const gorgeesTexte = (nombre) => `${nombre} gorgée${nombre > 1 ? 's' : ''}`;

const typeBonus = ({ des, bonusDes }) =>
    des.filter(de => de === bonusDes.valeur).length >= 3 ? 'brelan' : 'double';

const nomBonus = (manche) => `${typeBonus(manche)} de ${manche.bonusDes.valeur}`;

const majuscule = (texte) => texte[0].toUpperCase() + texte.slice(1);

export function phraseSomme({ des, somme })
{
    return des.length > 1 ? `Les dés font ${somme}` : `Le dé fait ${somme}`;
}

// Ce que les dés changent pour la manche, ou '' s'il ne se passe rien de spécial
export function phraseDes(manche)
{
    const { mode, bonusDes, exacts, multiplicateur } = manche;
    const exact = exacts[0];

    if(mode === 'classique')
    {
        const effet = `Les gorgées sont ${multiplicateur === 3 ? 'triplées' : 'doublées'}.`;
        if(bonusDes.actif)
        {
            return `${majuscule(nomBonus(manche))}${exact ? ` et somme exacte de ${exact}` : ''} ! ${effet}`;
        }
        return exact ? `${exact} a trouvé la somme exacte ! ${effet}` : '';
    }

    if(bonusDes.actif)
    {
        return `${majuscule(nomBonus(manche))} ! Tout le monde boit ${gorgeesTexte(bonusDes.valeur)}`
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
        const debut = `Tu as dit ${pari}, tu étais à ${ecart} du résultat.`;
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
            : `Tu as dit ${pari}. C'est un cadeau de ${donneur}.`;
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
    return manche.mode === 'donne' && manche.bonusDes.actif
        ? `${typeBonus(manche)} ${manche.bonusDes.valeur} pour tous`.toUpperCase()
        : '';
}

// Le calcul d'un joueur, pour vérifier : « Pari 14, écart 3. Boit 3 × 2 = 6 »
export function calculJoueur(manche, joueur)
{
    const { ecart, bonus, distribuees, total } = manche.gorgees[joueur];
    const { pari } = manche.paris.find(p => p.joueur === joueur);
    const debut = `Pari ${pari}, écart ${manche.ecarts[joueur]}.`;
    if(total === 0)
    {
        return debut;
    }

    const termes = [];
    if(ecart > 0)
    {
        termes.push(manche.multiplicateur > 1 ? `${ecart} × ${manche.multiplicateur}` : String(ecart));
    }
    if(bonus > 0)
    {
        termes.push(`${bonus} (${typeBonus(manche)})`);
    }
    if(distribuees > 0)
    {
        termes.push(`${distribuees} (cadeau de ${manche.distribution.donneur})`);
    }
    const calcul = termes.length > 1 || (ecart > 0 && manche.multiplicateur > 1);
    return `${debut} Boit ${termes.join(' + ')}${calcul ? ` = ${total}` : ''}`;
}
