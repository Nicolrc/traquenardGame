import { animerDes } from './animationDes.js';
import { DES_SVG } from './desSvg.js';
import { etat, getNbDes, getPari, getParieur } from './etat.js';
import { creerManche } from './historique.js';
import { Joueurs } from './joueurs.js';
import { CAISSES, MODES, appliquerDistribution, calculerManche, getPlage, getSeuilBonus, trouverBonus } from './regles.js';
import { ouvrirDistribution, ouvrirResultat } from './resultat.js';
import { Storage } from './storage.js';
import { UI, creer } from './ui.js';
import { garderEcranAllume } from './veille.js';

const NB_DES_MAX = 6;

// Orchestration de la manche et affichage de l'écran principal
export const jeu =
{
    ////////////////////////////////////////////////////////////////
    // Affichage
    ////////////////////////////////////////////////////////////////
    afficher()
    {
        const nbDes = getNbDes();
        document.getElementById('rappel').textContent =
            `${CAISSES[etat.caisse].nom} · ${MODES[etat.mode]} · ${nbDes} dé${nbDes > 1 ? 's' : ''}`;

        if(etat.phase !== 'lancer')
        {
            this.afficherDes();
        }
        this.afficherJoueurs();
        this.afficherBoutonPrincipal();
        this.afficherReglages();
        document.getElementById('btn-parameter').disabled = etat.phase !== 'paris';
    },

    afficherDes()
    {
        const nbDes = getNbDes();
        const lances = etat.des.length === nbDes;
        const faces = lances ? etat.des : Array(nbDes).fill(1);
        const valeurBonus = lances ? trouverBonus(faces).valeur : 0;
        document.querySelector('.des').replaceChildren(...faces.map(face => {
            const de = creer('div', face === valeurBonus ? 'de gagnant' : 'de');
            de.innerHTML = DES_SVG[face];
            return de;
        }));
    },

    afficherJoueurs()
    {
        const parieur = getParieur();
        document.getElementById('joueurs-manche').replaceChildren(...etat.joueurs.map((joueur, index) => {
            const ligne = creer('li', joueur === parieur ? 'a-son-tour' : '');
            const nom = creer('span', 'nom', joueur);
            if(index === 0)
            {
                nom.append(creer('span', 'etiquette', 'La main'));
            }
            ligne.append(nom, creer('span', '', String(getPari(joueur) ?? '–')));
            return ligne;
        }));
    },

    afficherReglages()
    {
        document.querySelector(`[name="caisse"][value="${etat.caisse}"]`).checked = true;
        document.querySelector(`[name="mode"][value="${etat.mode}"]`).checked = true;

        const { plafond, multiplicateurMax, aDistribuer } = CAISSES[etat.caisse];
        const bonus = getSeuilBonus(getNbDes()) === 3 ? 'brelan' : 'double';
        document.getElementById('resume-caisse').textContent = etat.mode === 'classique'
            ? `Bonus au ${bonus}, jusqu'à ×${multiplicateurMax}, ${plafond} gorgées max`
            : `Bonus au ${bonus}, ${aDistribuer} gorgées à distribuer, ${plafond} max`;
        document.getElementById('nb-des').placeholder = `${getNbDes()} en ce moment`;
    },

    afficherBoutonPrincipal()
    {
        const bouton = document.getElementById('btn-principal');
        const pret = etat.joueurs.length >= 2 && !getParieur();
        bouton.disabled = etat.phase !== 'paris';
        bouton.classList.toggle('pret', pret);

        if(etat.phase === 'lancer')
        {
            bouton.textContent = 'Ça roule...';
        }
        else if(pret)
        {
            bouton.textContent = getNbDes() > 1 ? 'Lancer les dés' : 'Lancer le dé';
        }
        else if(etat.joueurs.length < 2)
        {
            bouton.textContent = 'Ajouter des joueurs';
        }
        else
        {
            bouton.textContent = etat.paris.length > 0 ? 'Continuer les paris' : 'Lancer les paris';
        }
    },

    ////////////////////////////////////////////////////////////////
    // Déroulement d'une manche
    ////////////////////////////////////////////////////////////////

    // Le gros bouton fait toujours l'étape suivante
    etapeSuivante()
    {
        if(etat.phase !== 'paris')
        {
            return;
        }
        if(etat.joueurs.length < 2)
        {
            UI.ouvrir('dialog-joueurs');
        }
        else if(getParieur())
        {
            garderEcranAllume();
            this.demanderPari();
        }
        else
        {
            this.lancerLesDes();
        }
    },

    demanderPari()
    {
        const { min, max } = getPlage(getNbDes());
        if(etat.joueurs.length > max - min + 1)
        {
            UI.notifier('Trop de monde pour si peu de dés ! Prends une plus grosse caisse');
            return;
        }

        document.getElementById('nom-parieur').textContent = getParieur();
        document.getElementById('plage-pari').textContent = `Un chiffre entre ${min} et ${max}`;
        document.getElementById('deja-pris').textContent = etat.paris.length > 0
            ? `Déjà pris : ${etat.paris.map(p => p.pari).sort((a, b) => a - b).join(', ')}`
            : '';
        document.getElementById('erreur-pari').textContent = '';

        const champ = document.getElementById('chiffre-paris');
        champ.value = '';
        champ.placeholder = `${min} à ${max}`;
        UI.ouvrir('dialog-pari');
        champ.focus();
    },

    // Renvoie le message d'erreur, ou null si le pari est bon
    verifierPari(pari)
    {
        const { min, max } = getPlage(getNbDes());
        if(!Number.isInteger(pari))
        {
            return 'Choisis un chiffre rond, champion !';
        }
        if(pari < min || pari > max)
        {
            return `Avec ces dés, c'est entre ${min} et ${max}. Pose ton verre !`;
        }
        if(etat.paris.some(p => p.pari === pari))
        {
            return 'Déjà parié ! Trouve autre chose.';
        }
        return null;
    },

    validerPari(saisie)
    {
        const pari = saisie.trim() === '' ? NaN : Number(saisie);
        const erreur = this.verifierPari(pari);
        if(erreur)
        {
            document.getElementById('erreur-pari').textContent = erreur;
            document.getElementById('chiffre-paris').select();
            return;
        }

        etat.paris.push({ joueur: getParieur(), pari });
        this.afficher();

        if(getParieur())
        {
            this.demanderPari();
        }
        else
        {
            UI.fermer('dialog-pari');
        }
    },

    async lancerLesDes()
    {
        etat.des = Array.from({ length: getNbDes() }, () => Math.floor(Math.random() * 6) + 1);
        etat.resultat = calculerManche(etat);

        // Le menu et le bouton sont bloqués tant que les dés roulent
        etat.phase = 'lancer';
        this.afficher();
        // Avec beaucoup de joueurs la page défile : on remonte sur les dés
        window.scrollTo({ top: 0 });
        await animerDes(document.querySelector('.des'), etat.des, etat.resultat.bonusDes.valeur);

        if(etat.resultat.aDistribuer)
        {
            etat.phase = 'distribution';
            this.afficher();
            this.demanderDistribution();
        }
        else
        {
            this.terminerManche();
        }
    },

    // La Donne : on ne sort de cet écran qu'une fois tout réparti
    demanderDistribution()
    {
        ouvrirDistribution(etat.resultat, (repartition) => {
            etat.resultat = appliquerDistribution(etat.resultat, repartition);
            this.terminerManche();
            UI.fermer('dialog-distribution');
        });
    },

    terminerManche()
    {
        const { resultat } = etat;
        const enregistree = Storage.ajouterManche(creerManche(resultat, Storage.getPartieId()));

        // Le perdant reprend la main, les autres suivent dans l'ordre
        const index = etat.joueurs.indexOf(resultat.prochainALaMain);
        etat.joueurs = [...etat.joueurs.slice(index), ...etat.joueurs.slice(0, index)];
        etat.paris = [];
        etat.phase = 'paris';
        Joueurs.sauvegarder();

        ouvrirResultat(resultat);
        if(!enregistree)
        {
            UI.notifier("Ton téléphone refuse d'enregistrer les stats de cette manche");
        }
    },

    // Repart à zéro pour les stats de « Cette partie », avec les mêmes joueurs
    nouvellePartie()
    {
        Storage.nouvellePartie();
        etat.paris = [];
        etat.des = [];
        etat.resultat = null;
        this.afficher();
        UI.notifier('Nouvelle partie, nouveaux traquenards !');
    },

    ////////////////////////////////////////////////////////////////
    // Réglages
    ////////////////////////////////////////////////////////////////

    chargerReglages()
    {
        const { caisse, mode, nbDesManuel } = Storage.getParametres();
        if(Object.hasOwn(CAISSES, caisse))
        {
            etat.caisse = caisse;
        }
        if(Object.hasOwn(MODES, mode))
        {
            etat.mode = mode;
        }
        if(Number.isInteger(nbDesManuel) && nbDesManuel >= 1 && nbDesManuel <= NB_DES_MAX)
        {
            etat.nbDesManuel = nbDesManuel;
        }
    },

    changerReglages(reglages)
    {
        const avant = getNbDes();
        Object.assign(etat, reglages);
        // Les paris posés ne valent plus rien si le nombre de dés change
        if(getNbDes() !== avant && etat.paris.length > 0)
        {
            etat.paris = [];
            UI.notifier('Nombre de dés changé : on reprend les paris à zéro');
        }
        Storage.saveParametres({ caisse: etat.caisse, mode: etat.mode, nbDesManuel: etat.nbDesManuel });
        this.afficher();
    },

    // Choisir une caisse remet son nombre de dés
    changerCaisse(caisse)
    {
        this.changerReglages({ caisse, nbDesManuel: null });
    },

    changerMode(mode)
    {
        this.changerReglages({ mode });
    },

    changerNbDes(nbDes)
    {
        if(!Number.isInteger(nbDes) || nbDes < 1 || nbDes > NB_DES_MAX)
        {
            UI.notifier(`Choisis entre 1 et ${NB_DES_MAX} dés`);
            return false;
        }
        this.changerReglages({ nbDesManuel: nbDes === CAISSES[etat.caisse].nbDes ? null : nbDes });
        return true;
    }
};
