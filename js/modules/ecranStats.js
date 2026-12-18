import { calculerStats, filtrer, oublierJoueur, trouverTitres } from './historique.js';
import { getRef } from './refs.js';
import { Storage } from './storage.js';
import { UI, creer, creerBouton } from './ui.js';

const zone = () => document.getElementById('stats-contenu');
const choixActif = (nom) => document.querySelector(`[name="${nom}"]:checked`).value;
const nombre = (valeur) => valeur.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const pourcentage = (part, total) => `${Math.round(part / total * 100)} %`;

// Écran des statistiques : classement, fiche d'un joueur et remise à zéro
export const EcranStats =
{
    // Joueur dont la fiche est ouverte, ou null pour le classement
    joueur: null,

    init()
    {
        document.querySelectorAll('#stats-filtres input').forEach(filtre =>
            filtre.addEventListener('change', () => this.afficher()));
    },

    ouvrir()
    {
        this.joueur = null;
        this.afficher();
        UI.ouvrir('dialog-stats');
    },

    afficher()
    {
        const mode = choixActif('filtre-mode');
        const manches = filtrer(Storage.getHistorique(), {
            mode,
            caisse: choixActif('filtre-caisse'),
            partieId: choixActif('filtre-periode') === 'partie' ? Storage.getPartieId() : ''
        });
        const stats = calculerStats(manches);

        if(this.joueur !== null)
        {
            this.afficherFiche(stats.find(s => s.joueur === this.joueur), mode);
        }
        else
        {
            this.afficherClassement(stats, manches.length);
        }
    },

    allerA(joueur)
    {
        this.joueur = joueur;
        this.afficher();
        document.getElementById('dialog-stats').scrollTop = 0;
    },

    afficherClassement(stats, nbManches)
    {
        if(nbManches === 0)
        {
            zone().replaceChildren(
                creer('p', 'discret', "Rien à montrer ici. Faut boire d'abord !"),
                ...(Storage.getHistorique().length > 0 ? [this.creerBoutonReinitialiser()] : [])
            );
            return;
        }

        const titres = creer('ul', 'titres');
        titres.append(...trouverTitres(stats).map(titre => {
            const carte = creer('li');
            carte.append(
                creer('span', 'titre-nom', titre.nom),
                creer('strong', 'titre-joueur', titre.joueurs.join(' & ')),
                creer('span', 'detail', `${titre.valeur} ${titre.unite}`)
            );
            return carte;
        }));

        const classement = creer('ol', 'classement');
        classement.append(...stats.map((s, index) => {
            const bouton = creerBouton('', '', () => this.allerA(s.joueur));
            const infos = creer('span', 'nom');
            infos.append(
                creer('strong', '', s.joueur),
                creer('span', 'detail', `${s.manches} manche${s.manches > 1 ? 's' : ''}, ${s.perdues} perdue${s.perdues > 1 ? 's' : ''}`)
            );
            const verre = creer('span', 'gorgees', String(s.gorgees));
            verre.setAttribute('aria-label', `${s.gorgees} gorgées`);
            bouton.append(creer('span', 'rang', String(index + 1)), infos, verre);

            const ligne = creer('li', index < 3 ? `podium podium-${index + 1}` : '');
            ligne.append(bouton);
            return ligne;
        }));

        zone().replaceChildren(
            titres,
            creer('h3', '', `Classement (${nbManches} manche${nbManches > 1 ? 's' : ''})`),
            creer('p', 'discret', 'En gorgées bues. Touche un joueur pour voir sa fiche.'),
            classement,
            this.creerBoutonReinitialiser()
        );
    },

    ////////////////////////////////////////////////////////////////
    // Fiche d'un joueur
    ////////////////////////////////////////////////////////////////
    creerBloc(titre, lignes)
    {
        const bloc = creer('section', 'bloc-stats');
        const liste = creer('dl');
        lignes.forEach(([nom, valeur]) => {
            const ligne = creer('div');
            ligne.append(creer('dt', '', nom), creer('dd', '', String(valeur)));
            liste.append(ligne);
        });
        bloc.append(creer('h3', '', titre), liste);
        return bloc;
    },

    afficherFiche(s, mode)
    {
        const retour = creerBouton('btn-dans-parametre', 'Retour au classement', () => this.allerA(null));
        const nom = creer('p', 'gros-nom', this.joueur);
        if(!s)
        {
            zone().replaceChildren(retour, nom, creer('p', 'discret', 'Aucune manche avec ces filtres.'));
            return;
        }

        const blocs = [this.creerBloc('En général', [
            ['Manches jouées', s.manches],
            ['Manches perdues', `${s.perdues} (${pourcentage(s.perdues, s.manches)})`],
            ['Gorgées bues', s.gorgees],
            ['Moyenne par manche', nombre(s.gorgees / s.manches)],
            ['Record en une manche', s.record],
            ['Sommes exactes', s.exacts],
            ['Plus gros écart', s.plusGrosEcart],
            ['Plafond atteint', s.plafonds]
        ])];

        if(mode !== 'donne' && s.classique.manches > 0)
        {
            const c = s.classique;
            blocs.push(this.creerBloc('Classique', [
                ['×2 subis', c.x2Subis],
                ['×3 subis', c.x3Subis],
                ['×2 provoqués', c.x2Provoques],
                ['×3 provoqués', c.x3Provoques],
                ['Gorgées sans multiplicateur', c.sansMultiplicateur],
                ['Gorgées dues au multiplicateur', c.avecMultiplicateur]
            ]));
        }
        if(mode !== 'classique' && s.donne.manches > 0)
        {
            const d = s.donne;
            const lignes = [
                ["Gorgées dues à l'écart", d.ecart],
                ['Gorgées dues aux doubles et brelans', d.bonus],
                ['Gorgées données', d.donnees],
                ['Gorgées reçues', d.recues],
                ['Distributions volées', d.volees]
            ];
            if(d.donneurs.size > 0)
            {
                const [donneur, total] = [...d.donneurs].sort((a, b) => b[1] - a[1])[0];
                lignes.splice(4, 0, ['Son pire fournisseur', `${donneur} (${total})`]);
            }
            blocs.push(this.creerBloc('La Donne', lignes));
        }
        if(s.refs.size > 0)
        {
            blocs.push(this.creerBloc('Ses refs', [...s.refs]
                .sort((a, b) => b[1] - a[1])
                .map(([id, total]) => [getRef(id).nom, `× ${total}`])));
        }

        zone().replaceChildren(retour, nom, ...blocs,
            creerBouton('btn-rouge', 'Effacer ses stats', () => this.confirmer(
                `Effacer toutes les stats de ${s.joueur}, depuis toujours ?`,
                [['Oui, tout effacer', () => oublierJoueur(Storage.getHistorique(), s.joueur)]]
            )));
    },

    ////////////////////////////////////////////////////////////////
    // Remise à zéro
    ////////////////////////////////////////////////////////////////
    creerBoutonReinitialiser()
    {
        return creerBouton('btn-rouge', 'Réinitialiser les stats', () => this.confirmer(
            "Qu'est-ce qu'on efface ? C'est définitif.",
            [
                ['Cette partie', () => Storage.getHistorique().filter(m => m.partieId !== Storage.getPartieId())],
                ['Tout', () => []]
            ]
        ));
    },

    // choix : [[texte du bouton, fonction qui renvoie le nouvel historique]]
    confirmer(question, choix)
    {
        zone().replaceChildren(
            creer('p', 'question', question),
            ...choix.map(([texte, nouvelHistorique]) => creerBouton('btn-rouge', texte, () => {
                Storage.saveHistorique(nouvelHistorique());
                UI.notifier('Effacé. Comme ta mémoire demain matin.');
                this.allerA(null);
            })),
            creerBouton('btn-dans-parametre', 'Annuler', () => this.afficher())
        );
    }
};
