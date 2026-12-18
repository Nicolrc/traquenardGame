import { convertirAnciennes, creerId } from './historique.js';

export const Storage =
{
    KEYS:
    {
        PLAYERS: 'joueurs',
        ACTIVE_PLAYERS: 'joueursActifs',
        PARAMETRES: 'parametres',
        HISTORIQUE: 'historique',
        PARTIE: 'partie'
    },

    // Une donnée absente ou abîmée ne doit pas bloquer le jeu
    lire(cle, defaut)
    {
        try
        {
            return JSON.parse(localStorage.getItem(cle)) ?? defaut;
        }
        catch
        {
            return defaut;
        }
    },

    // Renvoie false si le téléphone refuse d'enregistrer (mémoire pleine, navigation privée)
    ecrire(cle, valeur)
    {
        try
        {
            localStorage.setItem(cle, JSON.stringify(valeur));
            return true;
        }
        catch
        {
            return false;
        }
    },

    // Récupérer tous les joueurs sauvegardés
    getAllPlayers()
    {
        return this.lire(this.KEYS.PLAYERS, []);
    },

    // Récupérer les joueurs actifs
    getActivePlayers()
    {
        return this.lire(this.KEYS.ACTIVE_PLAYERS, []);
    },

    // Caisse, mode et nombre de dés
    getParametres()
    {
        return this.lire(this.KEYS.PARAMETRES, {});
    },

    saveParametres(parametres)
    {
        return this.ecrire(this.KEYS.PARAMETRES, parametres);
    },

    // Toutes les manches terminées, de la plus ancienne à la plus récente
    getHistorique()
    {
        const historique = this.lire(this.KEYS.HISTORIQUE, []);
        return Array.isArray(historique) ? convertirAnciennes(historique) : [];
    },

    saveHistorique(historique)
    {
        return this.ecrire(this.KEYS.HISTORIQUE, historique);
    },

    ajouterManche(manche)
    {
        return this.saveHistorique([...this.getHistorique(), manche]);
    },

    // La partie en cours : elle est créée s'il n'y en a pas
    getPartieId()
    {
        return this.lire(this.KEYS.PARTIE, null) ?? this.nouvellePartie();
    },

    nouvellePartie()
    {
        const id = creerId();
        this.ecrire(this.KEYS.PARTIE, id);
        return id;
    },

    // Sauvegarde tous les joueurs
    saveAllPlayers(joueurs)
    {
        return this.ecrire(this.KEYS.PLAYERS, joueurs);
    },

    // Sauvegarde les joueurs actifs
    saveActivePlayers(joueurs)
    {
        return this.ecrire(this.KEYS.ACTIVE_PLAYERS, joueurs);
    }
};
