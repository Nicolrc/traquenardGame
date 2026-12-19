import { CAISSES } from './regles.js';

// Tout l'état de la partie est ici : les fonctions d'affichage ne font que le relire.
export const etat = {
    // Joueurs en jeu, dans l'ordre des paris : le premier a la main
    joueurs: [],
    // Tous les pseudos déjà enregistrés
    pseudos: [],
    // Paris de la manche : [{ joueur, pari }] dans l'ordre d'annonce
    paris: [],
    // Dernier lancer
    des: [],
    // Gorgées bues dans la partie, telles qu'affichées : { joueur: total }
    totaux: {},
    caisse: 'moyenne',
    mode: 'classique',
    // Réglage avancé : remplace le nombre de dés de la caisse
    nbDesManuel: null,
    // Secouer le téléphone lance les dés
    secouer: true,
    // iPhone : l'autorisation a déjà été donnée une fois
    mouvementAutorise: false,
    // 'paris', 'lancer' (les dés roulent) ou 'distribution'
    phase: 'paris',
    // Résultat de la dernière manche, voir regles.js
    resultat: null
};

export function getNbDes()
{
    return etat.nbDesManuel ?? CAISSES[etat.caisse].nbDes;
}

export function getPari(joueur)
{
    return etat.paris.find(p => p.joueur === joueur)?.pari;
}

export function getTotal(joueur)
{
    return Object.hasOwn(etat.totaux, joueur) ? etat.totaux[joueur] : 0;
}

// Le prochain joueur qui doit parier
export function getParieur()
{
    return etat.joueurs.find(joueur => getPari(joueur) === undefined);
}
