import { EcranRegles } from './modules/ecranRegles.js';
import { EcranStats } from './modules/ecranStats.js';
import { etat } from './modules/etat.js';
import { Joueurs } from './modules/joueurs.js';
import { jeu } from './modules/jeu.js';
import { UI } from './modules/ui.js';

// Les modules sont exécutés une fois la page prête : pas besoin d'attendre DOMContentLoaded
const surClic = (id, action) => document.getElementById(id).addEventListener('click', action);
const surEnvoi = (id, action) => document.getElementById(id).addEventListener('submit', (e) => {
    e.preventDefault();
    action();
});

UI.init();
EcranStats.init();
EcranRegles.init();
Joueurs.init();
jeu.chargerReglages();
jeu.chargerTotaux();
Joueurs.afficher();
jeu.afficher();

// === Écran principal ===
surClic('btn-principal', () => jeu.etapeSuivante());
surClic('btn-parameter', () => UI.ouvrir('menu-parametres'));

// === Menu paramètres ===
surClic('ajouter-joueur', () => {
    UI.fermer('menu-parametres');
    UI.ouvrir('dialog-joueurs');
});

surClic('stat', () => {
    UI.fermer('menu-parametres');
    EcranStats.ouvrir();
});

surClic('regles', () => {
    UI.fermer('menu-parametres');
    EcranRegles.ouvrir();
});

surClic('nouvelle-partie', () => {
    UI.fermer('menu-parametres');
    jeu.nouvellePartie();
});

document.querySelectorAll('[name="caisse"]').forEach(choix =>
    choix.addEventListener('change', () => jeu.changerCaisse(choix.value)));
document.querySelectorAll('[name="mode"]').forEach(choix =>
    choix.addEventListener('change', () => jeu.changerMode(choix.value)));

surEnvoi('form-des', () => {
    const champ = document.getElementById('nb-des');
    if(jeu.changerNbDes(Number(champ.value)))
    {
        champ.value = '';
        UI.fermer('menu-parametres');
    }
});

// === Joueurs ===
surEnvoi('form-joueur', () => {
    const champ = document.getElementById('nom-joueur');
    if(Joueurs.ajouterNouveau(champ.value))
    {
        champ.value = '';
    }
    champ.focus();
});

// === Paris ===
surClic('pari-precedent', () => jeu.corrigerPari());
surClic('corriger-pari', () => jeu.corrigerPari());

// === Distribution : Échap ne doit pas faire perdre la manche ===
const distribution = document.getElementById('dialog-distribution');
distribution.addEventListener('cancel', (e) => e.preventDefault());
distribution.addEventListener('close', () => {
    if(etat.phase === 'distribution')
    {
        distribution.showModal();
    }
});

// === Résultat ===
// Les règles s'ouvrent par-dessus : en les fermant, on revient au résultat
surClic('pourquoi', () => EcranRegles.ouvrir());
surClic('btn-sante', () => {
    UI.fermer('dialog-resultat');
    jeu.mancheSuivante();
});
// Quelle que soit la façon de fermer (Santé, Échap, le fond), les compteurs montent
document.getElementById('dialog-resultat').addEventListener('close', () => jeu.animerTotaux());

// === Stats : les effacer remet aussi les compteurs à jour ===
document.getElementById('dialog-stats').addEventListener('close', () => {
    jeu.chargerTotaux();
    jeu.afficherJoueurs();
});
