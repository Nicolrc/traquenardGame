import { etat } from './etat.js';
import { Storage } from './storage.js';
import { UI, creer, creerBoutonIcone } from './ui.js';
import { jeu } from './jeu.js';

export const Joueurs =
{
    init()
    {
        etat.pseudos = Storage.getAllPlayers();
        etat.joueurs = Storage.getActivePlayers();
    },

    sauvegarder()
    {
        Storage.saveAllPlayers(etat.pseudos);
        Storage.saveActivePlayers(etat.joueurs);
        this.afficher();
        jeu.afficher();
    },

    // Ajouter un nouveau joueur
    ajouterNouveau(nomJoueur)
    {
        const joueur = nomJoueur.trim();

        if(joueur === '')
        {
            UI.notifier("T'es déjà trop bourré ? Entre au minimum une lettre, champion");
            return false;
        }
        if(etat.joueurs.includes(joueur))
        {
            UI.notifier(`${joueur} est déjà parmi les grosses caisses !`);
            return false;
        }
        if(etat.pseudos.includes(joueur))
        {
            UI.notifier("Tu t'es déjà fait traquenarder ! Va récupérer ton pseudo !");
            return false;
        }

        etat.pseudos.push(joueur);
        etat.joueurs.push(joueur);
        this.sauvegarder();
        return true;
    },

    // Remettre un ancien joueur dans la partie
    reprendre(joueur)
    {
        etat.joueurs.push(joueur);
        this.sauvegarder();
        UI.notifier(`${joueur} a été ajouté aux grosses caisses !`);
    },

    // Retire un joueur de la partie en cours, avec son pari
    retirer(joueur)
    {
        etat.joueurs = etat.joueurs.filter(nom => nom !== joueur);
        etat.paris = etat.paris.filter(p => p.joueur !== joueur);
        this.sauvegarder();
        UI.notifier('Une petite caisse en moins');
    },

    // Supprime le pseudo enregistré (ses stats sont gardées)
    supprimer(joueur)
    {
        etat.pseudos = etat.pseudos.filter(nom => nom !== joueur);
        this.sauvegarder();
    },

    afficher()
    {
        document.getElementById('aucun-actif').hidden = etat.joueurs.length > 0;
        document.getElementById('liste-actifs').replaceChildren(...etat.joueurs.map(joueur => {
            const ligne = creer('li');
            ligne.append(
                creer('span', 'nom', joueur),
                creerBoutonIcone('poubelle', `Retirer ${joueur} de la partie`, () => this.retirer(joueur))
            );
            return ligne;
        }));

        const anciens = etat.pseudos.filter(pseudo => !etat.joueurs.includes(pseudo));
        document.getElementById('bloc-anciens').hidden = anciens.length === 0;
        document.getElementById('liste-anciens').replaceChildren(...anciens.map(joueur => {
            const ligne = creer('li');
            ligne.append(
                creer('span', 'nom', joueur),
                creerBoutonIcone('plus', `Ajouter ${joueur} à la partie`, () => this.reprendre(joueur)),
                creerBoutonIcone('poubelle', `Supprimer le pseudo ${joueur}`, () => this.supprimer(joueur))
            );
            return ligne;
        }));
    }
};
