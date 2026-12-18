export const Storage =
{
    KEYS:
    {
        PLAYERS: 'joueurs',
        ACTIVE_PLAYERS: 'joueursActifs'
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
