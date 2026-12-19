// Règles du jeu : module pur, aucun accès au DOM ni au localStorage.
import { trouverRefs } from './refs.js';

// Les caisses ne changent pas le nombre de dés : elles changent l'échelle des gorgées.
//  - echelle        : le perdant boit la 'moitie' de son écart, ou son écart 'entier'
//  - multiplicateur : Classique, le bonus des dés et la somme exacte multiplient-ils ?
//  - distribution   : La Donne, gorgées à distribuer pour une somme exacte
//  - bonusPourTous  : La Donne, ce que chacun boit sur un bonus des dés :
//                     'un' (1 gorgée), 'moitie' ou 'valeur' du dé répété
export const CAISSES = {
    petite:  { nom: 'Petite caisse',  echelle: 'moitie', multiplicateur: false, distribution: 1, bonusPourTous: 'un' },
    moyenne: { nom: 'Moyenne caisse', echelle: 'moitie', multiplicateur: true,  distribution: 2, bonusPourTous: 'moitie' },
    grosse:  { nom: 'Grosse caisse',  echelle: 'entier', multiplicateur: true,  distribution: 3, bonusPourTous: 'valeur' }
};

export const NB_DES_DEFAUT = 2;

export const MODES = {
    classique: 'Classique',
    donne: 'La Donne'
};

// Plus petite et plus grande somme possibles
export function getPlage(nbDes)
{
    return { min: nbDes, max: nbDes * 6 };
}

// Toujours arrondie au-dessus : un écart de 1 donne 1 gorgée
export function moitie(nombre)
{
    return Math.ceil(nombre / 2);
}

// Double avec 2 dés, brelan à partir de 3
export function getSeuilBonus(nbDes)
{
    return nbDes >= 3 ? 3 : 2;
}

export function trouverBonus(des)
{
    const seuil = getSeuilBonus(des.length);
    // On part de la plus haute face : c'est elle qui compte s'il y en a plusieurs
    for(let face = 6; face >= 1; face--)
    {
        if(des.filter(de => de === face).length >= seuil)
        {
            return { actif: true, valeur: face };
        }
    }
    return { actif: false, valeur: 0 };
}

// La Donne : ce que chacun boit quand les dés font un bonus
function gorgeesPourTous({ actif, valeur }, { bonusPourTous })
{
    if(!actif)
    {
        return 0;
    }
    return { un: 1, moitie: moitie(valeur), valeur }[bonusPourTous];
}

// Recalcule les totaux et les refs à partir du détail par source
function finaliser(resultat)
{
    const gorgees = {};
    for(const [joueur, detail] of Object.entries(resultat.gorgees))
    {
        const total = detail.ecart * resultat.multiplicateur + detail.bonus + detail.distribuees;
        gorgees[joueur] = { ...detail, total };
    }
    const final = { ...resultat, gorgees };
    return { ...final, refs: trouverRefs(final) };
}

// paris : [{ joueur, pari }] dans l'ordre d'annonce, des : [3, 3, 5]
export function calculerManche({ paris, des, mode, caisse })
{
    const reglages = CAISSES[caisse];
    if(!reglages || !MODES[mode])
    {
        throw new Error(`Caisse ou mode inconnu : ${caisse}, ${mode}`);
    }
    if(paris.length === 0 || des.length === 0)
    {
        throw new Error('Il faut des paris et des dés');
    }

    const somme = des.reduce((total, de) => total + de, 0);
    const bonusDes = trouverBonus(des);

    const ecarts = {};
    paris.forEach(({ joueur, pari }) => {
        ecarts[joueur] = Math.abs(pari - somme);
    });

    const pireEcart = Math.max(...Object.values(ecarts));
    const perdants = paris.map(p => p.joueur).filter(j => ecarts[j] === pireEcart);
    const exacts = paris.map(p => p.joueur).filter(j => ecarts[j] === 0);
    const exactTrouve = exacts.length > 0;

    let multiplicateur = 1;
    if(mode === 'classique' && reglages.multiplicateur)
    {
        multiplicateur += (bonusDes.actif ? 1 : 0) + (exactTrouve ? 1 : 0);
    }

    // Dans gorgees, ecart est ce que coûte l'écart : déjà divisé par 2 si la caisse le demande,
    // mais avant le multiplicateur. L'écart lui-même est dans ecarts.
    // total = ecart × multiplicateur + bonus + distribuees
    const gorgeesEcart = reglages.echelle === 'moitie' ? moitie(pireEcart) : pireEcart;
    const bonus = mode === 'donne' ? gorgeesPourTous(bonusDes, reglages) : 0;
    const gorgees = {};
    paris.forEach(({ joueur }) => {
        gorgees[joueur] = {
            ecart: perdants.includes(joueur) ? gorgeesEcart : 0,
            bonus,
            distribuees: 0
        };
    });

    const donneExacte = mode === 'donne' && exactTrouve;
    // Si tous les autres sont perdants, il n'y a personne à servir : pas de distribution
    const quelquUnAServir = perdants.length + exacts.length < paris.length;

    return finaliser({
        mode,
        caisse,
        nbDes: des.length,
        des: [...des],
        paris: paris.map(p => ({ ...p })),
        somme,
        bonusDes,
        exacts,
        perdants,
        ecarts,
        multiplicateur,
        gorgees,
        aDistribuer: donneExacte && !bonusDes.actif && quelquUnAServir
            ? { joueur: exacts[0], quantite: reglages.distribution, interdits: [...perdants] }
            : null,
        distribution: null,
        distributionVolee: donneExacte && bonusDes.actif ? exacts[0] : null,
        prochainALaMain: perdants[0]
    });
}

// repartition : { joueur: nombre de gorgées }
export function appliquerDistribution(resultat, repartition)
{
    const { aDistribuer } = resultat;
    if(!aDistribuer)
    {
        throw new Error("Il n'y a rien à distribuer");
    }

    const dons = Object.entries(repartition).filter(([, nombre]) => nombre !== 0);
    let total = 0;
    dons.forEach(([joueur, nombre]) => {
        if(!Object.hasOwn(resultat.gorgees, joueur) || aDistribuer.interdits.includes(joueur))
        {
            throw new Error(`${joueur} ne peut pas recevoir de gorgées`);
        }
        if(!Number.isInteger(nombre) || nombre < 0)
        {
            throw new Error('Nombre de gorgées invalide');
        }
        total += nombre;
    });
    if(total !== aDistribuer.quantite)
    {
        throw new Error(`Il faut distribuer exactement ${aDistribuer.quantite} gorgées`);
    }

    const gorgees = { ...resultat.gorgees };
    dons.forEach(([joueur, nombre]) => {
        gorgees[joueur] = { ...gorgees[joueur], distribuees: nombre };
    });

    return finaliser({
        ...resultat,
        gorgees,
        aDistribuer: null,
        distribution: { donneur: aDistribuer.joueur, repartition: Object.fromEntries(dons) }
    });
}
