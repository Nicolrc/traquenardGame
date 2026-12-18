export const Storage =
{
    KEYS:
    {
        PLAYERS: 'joueurs',
        ACTIVE_PLAYERS: 'joueursActifs',
        PARAMETRES: 'parametres'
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
