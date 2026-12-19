import { animerDes, poserFace } from './animationDes.js';
import { couronneSvg } from './chope.js';
import { animerCompteur, creerCompteur } from './compteur.js';
import { etat, getNbDes, getPari, getParieur, getTotal } from './etat.js';
import { creerManche, totauxPartie } from './historique.js';
import { Joueurs } from './joueurs.js';
import { CAISSES, MODES, appliquerDistribution, calculerManche, getPlage, getSeuilBonus, trouverBonus } from './regles.js';
import { ouvrirDistribution, ouvrirResultat } from './resultat.js';
import { Secousse } from './secousse.js';
import { Storage } from './storage.js';
import { UI, creer, creerBouton } from './ui.js';
import { garderEcranAllume } from './veille.js';

const NB_DES_MAX = 6;
// Un double toucher ne doit pas parier aussi pour le joueur suivant
const DELAI_ENTRE_PARIS = 300;
const PAUSE_COMPTEURS = 1300;
const DUREE_TREMBLEMENT = 300;

// Orchestration de la manche et affichage de l'écran principal
export const jeu =
{
    // Compteurs de gorgées affichés : joueur → éléments de compteur.js
    compteurs: new Map(),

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
            poserFace(de, face);
            return de;
        }));
    },

    afficherJoueurs()
    {
        const parieur = getParieur();
        const maximum = Math.max(0, ...etat.joueurs.map(getTotal));
        document.getElementById('joueurs-manche').replaceChildren(...etat.joueurs.map((joueur, index) => {
            const ligne = creer('li', joueur === parieur ? 'a-son-tour' : '');
            const nom = creer('span', 'nom', joueur);
            // Couronne pour celui qui a le plus bu
            if(maximum > 0 && getTotal(joueur) === maximum)
            {
                const couronne = creer('span', 'couronne');
                couronne.innerHTML = couronneSvg();
                couronne.setAttribute('role', 'img');
                couronne.setAttribute('aria-label', 'A le plus bu');
                nom.append(couronne);
            }

            const pari = creer('span', 'pari', `Pari : ${getPari(joueur) ?? '–'}`);
            if(index === 0)
            {
                pari.append(creer('span', 'etiquette', 'La main'));
            }
            const infos = creer('div', 'infos');
            infos.append(nom, pari);

            const compteur = creerCompteur(getTotal(joueur));
            this.compteurs.set(joueur, compteur);
            ligne.append(infos, compteur.total, compteur.mini, compteur.chope);
            return ligne;
        }));
    },

    // Relit les gorgées de la partie dans l'historique
    chargerTotaux()
    {
        etat.totaux = totauxPartie(Storage.getHistorique(), Storage.getPartieId());
    },

    // Après une manche : fait monter les compteurs de ceux qui ont bu
    async animerTotaux()
    {
        const avant = etat.totaux;
        this.chargerTotaux();
        await Promise.all(etat.joueurs
            .filter(joueur => getTotal(joueur) > (avant[joueur] ?? 0))
            .map(joueur => animerCompteur(this.compteurs.get(joueur), avant[joueur] ?? 0, getTotal(joueur))));
        // La couronne a peut-être changé de tête
        this.afficherJoueurs();
    },

    afficherReglages()
    {
        document.querySelector(`[name="caisse"][value="${etat.caisse}"]`).checked = true;
        document.querySelector(`[name="mode"][value="${etat.mode}"]`).checked = true;

        const { multiplicateurMax, aDistribuer } = CAISSES[etat.caisse];
        const bonus = getSeuilBonus(getNbDes()) === 3 ? 'brelan' : 'double';
        document.getElementById('resume-caisse').textContent = etat.mode === 'classique'
            ? `Bonus au ${bonus}, jusqu'à ×${multiplicateurMax}`
            : `Bonus au ${bonus}, ${aDistribuer} gorgées à distribuer`;
        document.getElementById('secouer').checked = etat.secouer;
        document.getElementById('nb-des').placeholder = `${getNbDes()} en ce moment`;
    },

    afficherBoutonPrincipal()
    {
        const bouton = document.getElementById('btn-principal');
        const pret = this.estPret();
        bouton.disabled = etat.phase !== 'paris';
        document.getElementById('corriger-pari').hidden = !pret;
        document.getElementById('aide-secouer').hidden = !pret || !Secousse.disponible;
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

    // Tous les paris sont faits, il n'y a plus qu'à lancer
    estPret()
    {
        return etat.phase === 'paris' && etat.joueurs.length >= 2 && !getParieur();
    },

    // Une secousse ne compte qu'au moment du lancer, sans rien d'ouvert par-dessus
    peutSecouer()
    {
        return this.estPret() && !document.querySelector('dialog[open]');
    },

    // Pendant que les dés roulent, chaque coup les fait trembler un peu plus
    trembler()
    {
        const zone = document.querySelector('.des');
        if(etat.phase === 'lancer' && !zone.classList.contains('secoue'))
        {
            zone.classList.add('secoue');
            setTimeout(() => zone.classList.remove('secoue'), DUREE_TREMBLEMENT);
        }
    },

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

    // Après « Santé ! » : on laisse voir les compteurs monter, puis on enchaîne sur les paris
    async mancheSuivante()
    {
        await new Promise(fin => setTimeout(fin, PAUSE_COMPTEURS));
        // Entre-temps, quelqu'un a pu ouvrir un menu ou commencer les paris
        if(!document.querySelector('dialog[open]') && etat.paris.length === 0)
        {
            this.etapeSuivante();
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

        const nom = document.getElementById('nom-parieur');
        nom.textContent = getParieur();
        this.afficherPave(min, max);
        // Le bouton garde sa place même caché : la grille ne bouge pas entre deux joueurs
        document.getElementById('pari-precedent').classList.toggle('invisible', etat.paris.length === 0);
        UI.ouvrir('dialog-pari');
        nom.focus();
    },

    // Un gros bouton par somme possible, grisé si elle est déjà prise
    afficherPave(min, max)
    {
        const ouverture = performance.now();
        const sommes = Array.from({ length: max - min + 1 }, (_, index) => min + index);
        const pave = document.getElementById('pave-pari');
        // Avec 6 dés il y a 31 sommes : on serre pour éviter de défiler
        const colonnes = sommes.length > 26 ? 6 : sommes.length > 16 ? 5 : 4;
        pave.style.setProperty('--colonnes', colonnes);
        pave.replaceChildren(...sommes.map(somme => {
            const bouton = creerBouton('btn-pari', String(somme), () => {
                if(performance.now() - ouverture > DELAI_ENTRE_PARIS)
                {
                    this.validerPari(somme);
                }
            });
            const pris = etat.paris.find(p => p.pari === somme);
            if(pris)
            {
                bouton.disabled = true;
                bouton.append(creer('span', 'pris-par', pris.joueur));
            }
            return bouton;
        }));
    },

    validerPari(pari)
    {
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

    // Annule le dernier pari et redonne la main à son joueur
    corrigerPari()
    {
        if(etat.phase === 'paris' && etat.paris.length > 0)
        {
            etat.paris.pop();
            this.afficher();
            this.demanderPari();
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
        this.chargerTotaux();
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
        const { caisse, mode, nbDesManuel, secouer, mouvementAutorise } = Storage.getParametres();
        // Activé par défaut, y compris pour ceux qui jouaient avant ce réglage
        etat.secouer = secouer !== false;
        etat.mouvementAutorise = mouvementAutorise === true;
        Secousse.regler(etat.secouer);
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
        const { caisse, mode, nbDesManuel, secouer, mouvementAutorise } = etat;
        Storage.saveParametres({ caisse, mode, nbDesManuel, secouer, mouvementAutorise });
        this.afficher();
    },

    // iPhone : demande l'autorisation de suivre les mouvements, et retient la réponse.
    // Doit être appelé directement par un toucher.
    async autoriserSecousse()
    {
        if(!etat.secouer || Secousse.autorise)
        {
            return;
        }
        const reponse = await Secousse.demander();
        if(reponse === 'non')
        {
            Secousse.regler(false);
            this.changerReglages({ secouer: false, mouvementAutorise: false });
            UI.notifier("Ton téléphone a dit non aux secousses. Le bouton marche toujours !");
        }
        else if(reponse === 'oui')
        {
            this.changerReglages({ mouvementAutorise: true });
        }
    },

    changerSecouer(secouer)
    {
        Secousse.regler(secouer);
        this.changerReglages({ secouer });
        return this.autoriserSecousse();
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
