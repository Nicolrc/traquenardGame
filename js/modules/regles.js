// Règles du jeu : module pur, aucun accès au DOM ni au localStorage.
import { trouverRefs } from './refs.js';

export const CAISSES = {
    petite:  { nom: 'Petite caisse',  nbDes: 2, multiplicateurMax: 2, aDistribuer: 2 },
    moyenne: { nom: 'Moyenne caisse', nbDes: 3, multiplicateurMax: 3, aDistribuer: 3 },
    grosse:  { nom: 'Grosse caisse',  nbDes: 4, multiplicateurMax: 3, aDistribuer: 5 }
};

export const MODES = {
    classique: 'Classique',
    donne: 'La Donne'
};

// Plus petite et plus grande somme possibles
export function getPlage(nbDes)
{
    return { min: nbDes, max: nbDes * 6 };
}

// Double jusqu'à 3 dés, brelan à partir de 4
export function getSeuilBonus(nbDes)
{
    return nbDes >= 4 ? 3 : 2;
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
    if(mode === 'classique')
    {
        multiplicateur += (bonusDes.actif ? 1 : 0) + (exactTrouve ? 1 : 0);
        multiplicateur = Math.min(multiplicateur, reglages.multiplicateurMax);
    }

    // ecart est compté avant multiplicateur : total = ecart × multiplicateur + bonus + distribuees
    const gorgees = {};
    paris.forEach(({ joueur }) => {
        gorgees[joueur] = {
            ecart: perdants.includes(joueur) ? ecarts[joueur] : 0,
            bonus: mode === 'donne' && bonusDes.actif ? bonusDes.valeur : 0,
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
            ? { joueur: exacts[0], quantite: reglages.aDistribuer, interdits: [...perdants] }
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
