// Script unique sans modules : le jeu marche aussi en double-cliquant sur index.html
(() => {
'use strict';

/*===========================================================================*/
/* Dessins des dés */
/*===========================================================================*/
const DES_SVG =
{
    1:`<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="9.49 129.52 2.08 119.05 3.1 10.29 12.29 3.9 122.08 3.9 128.98 9.77 129.49 123.14 121.32 130.03 9.49 129.52"/>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
            </g>
            <rect class="d" x="54.06" y="55.89" width="21.79" height="21.79"/>
        </svg>`,

    2: `<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="9.49 129.52 2.08 119.05 3.1 10.29 12.29 3.9 122.08 3.9 128.98 9.77 129.49 123.14 121.32 130.03 9.49 129.52"/>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
            </g>
            <g>
                <rect class="d" x="15.93" y="15.21" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="95.36" width="21.79" height="21.79"/>
            </g>
        </svg>`,
        
    3: `<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="9.49 129.52 2.08 119.05 3.1 10.29 12.29 3.9 122.08 3.9 128.98 9.77 129.49 123.14 121.32 130.03 9.49 129.52"/>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
            </g>
            <g>
                <rect class="d" x="15.93" y="15.21" width="21.79" height="21.79"/>
                <rect class="d" x="54.06" y="55.89" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="95.36" width="21.79" height="21.79"/>
            </g>
        </svg>`,
    
    4: `<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="9.49 129.52 2.08 119.05 3.1 10.29 12.29 3.9 122.08 3.9 128.98 9.77 129.49 123.14 121.32 130.03 9.49 129.52"/>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
            </g>
            <g>
                <rect class="d" x="15.93" y="15.21" width="21.79" height="21.79"/>
                <rect class="d" x="15.93" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="15.21" width="21.79" height="21.79"/>
            </g>
        </svg>`,

    5: `<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="10.35 129.43 2.94 118.96 3.96 10.19 13.16 3.81 122.94 3.81 129.84 9.68 130.35 123.05 122.18 129.94 10.35 129.43"/>
                <rect class="d" x="55.75" y="55.98" width="21.79" height="21.79"/>
                <g>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
                </g>
            </g>
            <g>
                <rect class="d" x="15.93" y="15.21" width="21.79" height="21.79"/>
                <rect class="d" x="15.93" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.32" y="15.21" width="21.79" height="21.79"/>
            </g>
        </svg>`,

    6: `<svg id="a" data-name="Calque 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.31 133.44">
            <defs>
                <style>
                .b {
                    fill: #ffc50f;
                }

                .c {
                    fill: #fff;
                    opacity: .5;
                }

                .d {
                    fill: #400101;
                }
                </style>
            </defs>
            <g>
                <polygon class="b" points="9.49 129.52 2.08 119.05 3.1 10.29 12.29 3.9 122.08 3.9 128.98 9.77 129.49 123.14 121.32 130.03 9.49 129.52"/>
                <polygon class="c" points="15.82 7.09 15.82 117.18 126.67 117.18 126.67 126.33 13.82 126.33 13.7 126.33 6.68 126.33 6.68 7.09 15.82 7.09"/>
                <rect class="d" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="126.17" y="7.09" width="7.14" height="119.23"/>
                <rect class="d" x="7.01" width="119.29" height="7.14"/>
                <rect class="d" x="7.01" y="126.3" width="119.29" height="7.14"/>
            </g>
            <g>
                <rect class="d" x="16.27" y="15.21" width="21.79" height="21.79"/>
                <rect class="d" x="16.27" y="56.4" width="21.79" height="21.79"/>
                <rect class="d" x="95.66" y="56.4" width="21.79" height="21.79"/>
                <rect class="d" x="16.27" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.66" y="95.36" width="21.79" height="21.79"/>
                <rect class="d" x="95.66" y="15.21" width="21.79" height="21.79"/>
            </g>
            </svg>`,
}

/*===========================================================================*/
/* Sauvegarde (localStorage) */
/*===========================================================================*/
const Storage =  
{
    KEYS: 
    {
        PLAYERS: 'joueurs',
        ACTIVE_PLAYERS: 'joueursActifs'
    },

    // Récupérer tous les joueurs sauvegardés
    getAllPlayers()
    {
        return JSON.parse(localStorage.getItem(this.KEYS.PLAYERS)) || [];
    },

    // Récupére les joueurs actifs
    getActivePlayers()
    {
        return JSON.parse(localStorage.getItem(this.KEYS.ACTIVE_PLAYERS)) || [];
    },

    // Sauvegarde tous les joueurs 
    saveAllPlayers(joueurs)
    {
        localStorage.setItem(this.KEYS.PLAYERS, JSON.stringify(joueurs));
    },

    // Sauvegarde les joueurs actifs
    saveActivePlayers(joueurs)
    {
        localStorage.setItem(this.KEYS.ACTIVE_PLAYERS, JSON.stringify(joueurs));
    },

    // Vérifier si un joueur existe déjà
    playerExists(nomJoueur, listeJoueur)
    {
        return listeJoueur.includes(nomJoueur);
    }
}

/*===========================================================================*/
/* Interface */
/*===========================================================================*/
const UI = {
    elements: {
        modale: null,
        overlay: null,
        contenuParameter: null,
        vueAjouter : null,
        vueListe : null,
        vueParis : null,
        notification: null
    },

    init(){
        this.elements.modale = document.getElementById('modale');
        this.elements.overlay = document.querySelector('.overlay');
        this.elements.contenuParameter = document.querySelector('.parameter');
        this.elements.vueAjouter = document.getElementById('vue-ajouter-joueur');
        this.elements.vueListe = document.getElementById('vue-ancien-joueur');
        this.elements.vueParis = document.getElementById('vue-modale-paris');
        this.elements.vuePerdant = document.getElementById('vue-modale-perdant')
        this.elements.notification = document.getElementById('notification');
    },

    ouvrirModale()
    {
        this.elements.modale.style.display = 'block';
        this.elements.overlay.classList.add('active');
    },

    fermerModale()
    {
        this.elements.modale.style.display = 'none';
        this.elements.overlay.classList.remove('active');
    },

    ouvrireMenuParametre()
    {
        this.elements.contenuParameter.classList.add('open');
        this.elements.overlay.classList.add('active');
    },

    fermerMenuParametre()
    {
        this.elements.contenuParameter.classList.remove('open');
        this.elements.overlay.classList.remove('active');
    },

    afficherVue(nomVue)
    {
        if(nomVue === 'ajouter')
        {
            this.elements.vueAjouter.classList.remove('hidden');
            this.elements.vueListe.classList.add('hidden');
            this.elements.vueParis.classList.add('hidden');
            this.elements.vuePerdant.classList.add('hidden');
        } 
        else if (nomVue === 'liste')
        {
            this.elements.vueAjouter.classList.add('hidden');
            this.elements.vueListe.classList.remove('hidden');
            this.elements.vueParis.classList.add('hidden');
            this.elements.vuePerdant.classList.add('hidden');
        }
        else if (nomVue === 'paris')
        {
            this.elements.vueAjouter.classList.add('hidden');
            this.elements.vueListe.classList.add('hidden');
            this.elements.vueParis.classList.remove('hidden');
            this.elements.vuePerdant.classList.add('hidden');
        }
        else if (nomVue === 'perdant')
        {
            this.elements.vueAjouter.classList.add('hidden');
            this.elements.vueListe.classList.add('hidden');
            this.elements.vueParis.classList.add('hidden');
            this.elements.vuePerdant.classList.remove('hidden');
        }
        this.fermerMenuParametre();
    },

    afficherNortification(message, duree = 3000)
    {
        this.elements.notification.textContent = message;
        this.elements.notification.classList.remove('hidden');

        setTimeout(() => {
            this.elements.notification.classList.add('hidden');
        }, duree);
    }
};

/*===========================================================================*/
/* Joueurs */
/*===========================================================================*/
const Joueurs = 
{
    toutLesJoueurs: [],
    joueursActifs: [],

    // Initialiser les données
    init()
    {
        this.toutLesJoueurs = Storage.getAllPlayers();
        this.joueursActifs = Storage.getActivePlayers();
    },

    // Ajouter un nouveau joueur
    ajouterNouveauJoueur(nomJoueur)
    {
        const joueur = nomJoueur.trim();
        
        if(joueur === '')
        {
            UI.afficherNortification("T'es déjà trop bourré ? entre au minimum une lettre champion");
            return false;
        }
        if(Storage.playerExists(joueur, this.toutLesJoueurs))
        {
            UI.afficherNortification("Tu t'es déjà fait traquenarder ! Va récupérer ton pseudo !");
            return false
        }

        this.joueursActifs.push(joueur);
        this.toutLesJoueurs.push(joueur);

        Storage.saveActivePlayers(this.joueursActifs);
        Storage.saveAllPlayers(this.toutLesJoueurs);

        //Met a jours le nouvel orde de jeu 
        if(jeu.nouvelOrdreParieur.length > 0) {
        jeu.nouvelOrdreParieur.push(joueur);
        }

        return true;
    },

    // AJouter un ancien joueur à la partie
    ajouterAncienJoueur(nomJoueur)
    {
        if(this.joueursActifs.includes(nomJoueur))
        {
            UI.afficherNortification(`${nomJoueur} est déjà parmi les grosses caisses !`);
            return false;
        }
        this.joueursActifs.push(nomJoueur);
        Storage.saveActivePlayers(this.joueursActifs);

        if(jeu.nouvelOrdreParieur.length > 0) {
        jeu.nouvelOrdreParieur.push(nomJoueur);
        }
        UI.afficherNortification(`${nomJoueur} a été ajouté aux grosses caisses !`)

        return true;
    },

    // Retire un joueur de la partie en cours
    retirerJoueurActif(nomJoueur)
    {
        this.joueursActifs = this.joueursActifs.filter(nom => nom !== nomJoueur);
        Storage.saveActivePlayers(this.joueursActifs);
        if(jeu.nouvelOrdreParieur.length > 0) 
        {
            jeu.nouvelOrdreParieur = jeu.nouvelOrdreParieur.filter(nom => nom !== nomJoueur);
            
            if(jeu.nouvelOrdreParieur[jeu.indexJoueurActuel] === undefined) {
                jeu.indexJoueurActuel = Math.max(0, jeu.indexJoueurActuel - 1);
                jeu.mettreAJourAffichageParis();
            }
        }
        UI.afficherNortification("Une petite caisse en moins");
    },

    // Retirer définitivement un joueur sauvegardé
    supprimerJoueurSauvegarde(nomJoueur)
    {
        this.toutLesJoueurs = this.toutLesJoueurs.filter(nom => nom !== nomJoueur);
        this.joueursActifs = this.joueursActifs.filter(nom => nom !== nomJoueur);

        Storage.saveActivePlayers(this.joueursActifs);
        Storage.saveAllPlayers(this.toutLesJoueurs);

         if(jeu.nouvelOrdreParieur.length > 0) 
        {
        jeu.nouvelOrdreParieur = jeu.nouvelOrdreParieur.filter(nom => nom !== nomJoueur);
        }
    },

    // Afficher les joueurs actifs dans l'UI
    afficherJoueursActif()
    {
        const listeJoueursActif = document.querySelector('.liste-joueur ul');
        listeJoueursActif.innerHTML = "";

        this.joueursActifs.forEach(nomJoueur => {
            const li = document.createElement('li');
            li.textContent = nomJoueur;

            const btnSupprimer = document.createElement('img');
            btnSupprimer.src = 'img/poubelle.svg';
            btnSupprimer.alt = 'Supprimer'
            btnSupprimer.classList.add('supprJoueur');
            btnSupprimer.addEventListener('click', () => {
                this.retirerJoueurActif(nomJoueur);
                this.afficherJoueursActif();
            });
            li.appendChild(btnSupprimer);
            listeJoueursActif.appendChild(li);
        });
    },

    // Afficher les joeurs sauvegardé dans l'UI
    afficherJoueursSauvegarde()
    {
        const listeJoueursSauvegarde = document.querySelector('.liste-ancien-joueur ul');
        listeJoueursSauvegarde.innerHTML = '';

        this.toutLesJoueurs.forEach(nomJoueur => {
            const li = document.createElement('li');
            li.textContent = nomJoueur;

            // Bouton ajouter
            const btnAjouter = document.createElement('img');
            btnAjouter.src = 'img/plus.svg';
            btnAjouter.alt = 'Ajouter un joueur'
            btnAjouter.classList.add('ajouterJoueur');
            btnAjouter.addEventListener('click', () => {
                if (this.ajouterAncienJoueur(nomJoueur)){
                    this.afficherJoueursSauvegarde();
                    this.afficherJoueursActif();
                }
            });

            // Bouton supprimer
            const btnSupprimer = document.createElement('img');
            btnSupprimer.src = 'img/poubelle.svg';
            btnSupprimer.alt = 'Supprimer'
            btnSupprimer.classList.add('supprJoueur');
            btnSupprimer.addEventListener('click', () => {
                this.supprimerJoueurSauvegarde(nomJoueur);
                this.afficherJoueursSauvegarde();
                this.afficherJoueursActif();
            });
            li.appendChild(btnAjouter);
            li.appendChild(btnSupprimer);
            listeJoueursSauvegarde.appendChild(li);
        });
    }
}

/*===========================================================================*/
/* Logique du jeu */
/*===========================================================================*/
const jeu = 
{
    // Stock le paris pour les tours en cours
    parisDuTour: [],  
    // Suivi du joueur actuel
    indexJoueurActuel: 0,
    // Score dernier lancé
    scoreDernierTour: 0,
    // initialisation nouvel ordre de jeu
    nouvelOrdreParieur: [],
    // tableau avec la valeur des dés 
    valeursDes: [],

    getNombreDeDes()
    {
        const inputDes = document.getElementById('nb-des');
        const valeurDes = parseInt(inputDes.value);
        if(!Number.isInteger(valeurDes))
        {
            alert("Entrez un nombre entier")
            return
        }
        if(valeurDes > 6 || valeurDes < 0)
        {
            alert("Entrez un chiffre entre 0 et 6")
            return
        }
        return valeurDes;
    },

    créerDesSvg(valeur)
    {
        const val = Math.max(1, Math.min(6, valeur || 1));
        return DES_SVG[val];
    },

    initialiserDes(nombreDes)
    {
        if(typeof nombreDes !== "number" || nombreDes < 1)
        {
            return
        }

        const zoneDes = document.querySelector('.des');
        zoneDes.innerHTML = ''; 
        
        let desHTML = '';
        for (let i = 0; i < nombreDes; i++) {
            desHTML += this.créerDesSvg(1); 
        }
        zoneDes.innerHTML = desHTML;
    },

    // Vérifie qu'il y a des dés et que tout le monde a parié
    peutLancer()
    {
        if(document.querySelectorAll('.des svg').length === 0)
        {
            UI.afficherNortification("Choisis d'abord le nombre de dés dans les paramètres");
            return false;
        }
        if(this.parisDuTour.length === 0 || this.indexJoueurActuel < this.nouvelOrdreParieur.length)
        {
            UI.afficherNortification("Tout le monde doit parier avant de lancer les dés !");
            return false;
        }
        return true;
    },

    lancerLesDes()
    {
        const desPresent = document.querySelector('.des').querySelectorAll('svg');
        const nombreDes = desPresent.length;

        if(nombreDes === 0)
        {
            alert("Il n'y a pas de dés à lancer");
        }
    
        this.valeursDes = [];
        const zoneDes = document.querySelector('.des'); 
        let desHTML = '';
        const resultatDes = [];
        let resultatFinal = 0;
        for (let i = 0; i < nombreDes; i++) 
        {
            const valeurAleatoire = Math.floor(Math.random() * 6) + 1;

            this.valeursDes.push(valeurAleatoire);
            desHTML += this.créerDesSvg(valeurAleatoire);
            resultatDes.push(valeurAleatoire);
        }
        for (let i = 0; i < resultatDes.length; i++)
        {
            resultatFinal += resultatDes[i];
            console.log(resultatFinal);
        }
        zoneDes.innerHTML = desHTML;

        this.scoreDernierTour = resultatFinal;
        return resultatFinal;
    },

    getMaxDesPossible(nombreDes)
    {
        return nombreDes*6;
    },

    ////////////////////////////////////////////////////////////////
    // Logique des tours de jeux. 
    ////////////////////////////////////////////////////////////////
    enregistrerParis(nomJoueur, montantParis)
    {
        // On stock le nom du joueur et son paris du tour
        this.parisDuTour.push({
            Joueur : nomJoueur,
            Paris : montantParis
        });

        console.log("État actuel des paris :", this.parisDuTour);
        // Si le pari est réussi, passer au joueur suivant
        this.indexJoueurActuel++;
    },

    preparerTour()
    {
        const premierJoueur = this.determinerLePremierParieur(); 
        this.parisDuTour = [];
        const listeReference = this.nouvelOrdreParieur.length > 0 
        ? this.nouvelOrdreParieur 
        : Joueurs.joueursActifs;

        const indexJoueur = listeReference.indexOf(premierJoueur);
        
        const listeIndex= listeReference.slice(indexJoueur);
        const listePartieDebut = listeReference.slice(0, indexJoueur);

        this.nouvelOrdreParieur = listeIndex.concat(listePartieDebut);

        this.indexJoueurActuel = 0;
        this.mettreAJourAffichageParis();
    },

    determinerLePremierParieur()
    {
        const scoreObtenu = this.scoreDernierTour;
        const joueurEnJeu = Joueurs.joueursActifs;
        let pireEcart = -1;
        let joueurLePlusLoin = null;

        if(this.parisDuTour.length > 0)
        {
            this.parisDuTour.forEach((pariActuel) =>{
                const distance = Math.abs(pariActuel.Paris - scoreObtenu);
                if(distance > pireEcart)
                {
                    pireEcart = distance;
                    joueurLePlusLoin = pariActuel.Joueur;
                } 
            });
            return joueurLePlusLoin;
        }
        else
        {
            if(joueurEnJeu.length > 0)
            {
                return joueurEnJeu[0];
            }
            else
            {
                UI.afficherNortification("Attention il n'y a pas de joueur en jeu");
                return;
            }
        }
    },

    mettreAJourAffichageParis()
    {
        let joueur = this.nouvelOrdreParieur[this.indexJoueurActuel];

        if(joueur)
        {
            const nomParieur = document.getElementById('nom-parieur');
            const paris = document.getElementById('chiffre-paris');
            nomParieur.textContent = joueur;
            paris.value = '';
        }
    },

    gestionPerdant()
    {
        const scoreDes = this.scoreDernierTour;
        let pireEcart = -1;
        let nomPerdant = "";
        let parisPerdant = 0;
        let gagnantTrouve = false;

        if(this.parisDuTour.length > 0)
        {
            this.parisDuTour.forEach((pari) =>{
                const ecart = Math.abs(pari.Paris - scoreDes);
                if(ecart > pireEcart)
                {
                    pireEcart = ecart;
                    nomPerdant = pari.Joueur;
                    parisPerdant = pari.Paris;
                } 
                if (pari.Paris === scoreDes) 
                {
                    gagnantTrouve = true;
                }
            });

            const tousIdentiques = this.verifierDesIdentiques();

            let multiplicateur = 1;
            let messageStatus = "Jusqu'ici tout va bien ! X1";

            if (gagnantTrouve && tousIdentiques) {
                multiplicateur = 3;
                messageStatus = "Aïe aïe aïe traquenard ! X3";
            } else if (gagnantTrouve || tousIdentiques) {
                multiplicateur = 2;
                messageStatus = "Ouïe c'est la chute du toboggan ! X2";
            }

            const totalGorgees = pireEcart * multiplicateur;

            this.afficherResultatsFinaux(nomPerdant, scoreDes, parisPerdant, totalGorgees, messageStatus);
        }
        
    },

    verifierDesIdentiques()
    {
        return this.valeursDes.every(v => v === this.valeursDes[0]);
    },

    afficherResultatsFinaux(nom, score, paris, gorgees, message) 
    {
        const elNom = document.getElementById('nom-perdant');
        const elScore = document.getElementById('scoreDes');
        const elParis = document.getElementById('parisDuJoueur');
        const elGorgees = document.getElementById('nombre-gorge');
        const elTitre = document.querySelector('#vue-modale-perdant h3');

        // 2. Injecter les textes
        elTitre.textContent = message;
        elNom.textContent = `Perdant : ${nom}`;
        elScore.textContent = `Le score des dés était de : ${score}`;
        elParis.textContent = `Ton pari était de : ${paris}`;
        elGorgees.textContent = `Tu dois prendre ${gorgees} gorgées ! 🍻`;

        UI.afficherVue('perdant'); 
    }
}

/*===========================================================================*/
/* Démarrage et boutons */
/*===========================================================================*/
window.addEventListener('DOMContentLoaded', () => {
    //initialisation
    UI.init();
    Joueurs.init();
    Joueurs.afficherJoueursActif();

    // === Gestion de la modale ===
    document.getElementById('ajouter-joueur').addEventListener('click', () => {
        UI.ouvrirModale();
        UI.afficherVue('ajouter');
    });

    const boutonsFermer = document.querySelectorAll('[name="fermer-modale-joueur"]');

    // On boucle sur chaque bouton trouvé
    boutonsFermer.forEach(bouton => {
        bouton.addEventListener('click', () => {
            UI.fermerModale();
        });
    });

    // === Navigation entre les vues
    document.getElementById('joueur-enregistre').addEventListener('click', () => {
        UI.afficherVue('liste');
        Joueurs.afficherJoueursSauvegarde();
    });

    document.getElementById('btn-lancer-partie').addEventListener('click', () => {
        UI.ouvrirModale();
        UI.afficherVue('paris');
        if(jeu.nouvelOrdreParieur.length === 0) {
        jeu.preparerTour();
        } else {
            // Sinon, juste mettre à jour l'affichage avec l'ordre existant
            jeu.mettreAJourAffichageParis();
        }
    })

    document.getElementById('retour-nouveau-joueur').addEventListener('click', () => {
        UI.afficherVue('ajouter');
    });

    // === Gestion du menu paramètre ===
    document.getElementById('btn-parameter').addEventListener('click', () => {
        UI.ouvrireMenuParametre();
    });

    document.querySelector('.overlay').addEventListener('click', () => {
        UI.fermerMenuParametre();
    });

    // === Ajout d'un nouveau joueur ===
    document.getElementById('ajouter-nom-joueur').addEventListener('click', () => {
        const input = document.getElementById('nom-joueur');
        
        if(Joueurs.ajouterNouveauJoueur(input.value))
        {
            input.value = '';
            Joueurs.afficherJoueursActif();
        }
    });

    // === Permettre l'ajout avec la touche Entrée ===
    document.getElementById('nom-joueur').addEventListener('keypress', (e) => {
        if(e.key === 'Enter')
        {
            document.getElementById('ajouter-nom-joueur').click();
        }
    });

    document.getElementById('valider-des').addEventListener('click', () => {
        const nombreDeDes = jeu.getNombreDeDes();
        jeu.créerDesSvg(nombreDeDes);
        jeu.initialiserDes(nombreDeDes);
    });

    document.getElementById('btn-lancer-Des').addEventListener('click', (e) =>{
        if(!jeu.peutLancer())
        {
            return;
        }

        // Évite un deuxième lancer avant l'affichage du résultat
        const bouton = e.currentTarget;
        bouton.disabled = true;

        jeu.lancerLesDes();

        setTimeout(() => {
            bouton.disabled = false;
            jeu.gestionPerdant(); 
            
            UI.ouvrirModale();
            UI.afficherVue('perdant');
        }, 1500);
    });

    document.getElementById('valider-paris').addEventListener('click', () =>{
        const nombreDeDes = document.querySelectorAll('.des svg').length;
        const joueurActuel = jeu.nouvelOrdreParieur[jeu.indexJoueurActuel];
        const inputParis = document.getElementById('chiffre-paris');
        const valeurParis = parseInt(inputParis.value);
        const nombreMax = jeu.getMaxDesPossible(nombreDeDes);

        for(let i = 0; i < jeu.parisDuTour.length; i++)
        {
            if(valeurParis === jeu.parisDuTour[i].Paris)
            {
                alert("Ce chiffre a déjà été parié, il faut en choisir un autre.");
                return;
            }
        }
        if(nombreDeDes === 0)
        {
            alert("Il faut choisir le nombre de dés avant de parier");
            return;
        }
        if(valeurParis > nombreMax || valeurParis < nombreDeDes)
        {
            alert("Tu dois mettre un chiffre compris entre le plus petit et le plus gros score possible des dés");
            return;
        }
        if (isNaN(valeurParis)) {
            alert("Choisis un chiffre, champion !");
            return;
        }
        if(valeurParis <= 0)
        {
            alert("Le pari ne peut pas être de 0 ou moins");
            return;
        }

        jeu.enregistrerParis(joueurActuel, valeurParis);

        if(jeu.indexJoueurActuel < jeu.nouvelOrdreParieur.length)
        {
            jeu.mettreAJourAffichageParis();
        }
        else
        {
            UI.fermerModale();
            // 1. On commence par le score total
            let texteRecap = ``;

            // 2. On boucle sur chaque pari enregistré
            jeu.parisDuTour.forEach(p => {
                texteRecap += `${p.Joueur} : ${p.Paris}\n`;
            });

            // 3. On affiche le tout
            document.getElementById('resultat-total').innerText = texteRecap;
        }
    });

    document.getElementById('continuer-paris').addEventListener('click', () =>{
        UI.fermerModale();
        UI.ouvrirModale();
        UI.afficherVue('paris');
        jeu.preparerTour();
    })
})

})();
