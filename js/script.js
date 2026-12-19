import { EcranRegles } from './modules/ecranRegles.js';
import { EcranStats } from './modules/ecranStats.js';
import { etat } from './modules/etat.js';
import { Joueurs } from './modules/joueurs.js';
import { jeu } from './modules/jeu.js';
import { Secousse } from './modules/secousse.js';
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
Secousse.init({
    peutLancer: () => jeu.peutSecouer(),
    lancer: () => jeu.etapeSuivante(),
    trembler: () => jeu.trembler(),
    quandDisponible: () => jeu.afficherBoutonPrincipal()
});
jeu.chargerReglages();
jeu.chargerTotaux();
Joueurs.afficher();
jeu.afficher();

// Nouvelle partie : le bouton laisse place à une question avant de tout remettre à zéro
function demanderConfirmation(active)
{
    document.getElementById('nouvelle-partie').hidden = active;
    document.getElementById('confirmer-partie').hidden = !active;
}

// === Écran principal ===
surClic('btn-principal', async () => {
    // iPhone : on demande au premier lancer, puis dès le premier toucher aux ouvertures suivantes
    if(jeu.estPret() || etat.mouvementAutorise)
    {
        await jeu.autoriserSecousse();
    }
    jeu.etapeSuivante();
});
surClic('btn-parameter', () => {
    // Le menu s'ouvre toujours dans le même état
    document.getElementById('plus-options').open = false;
    demanderConfirmation(false);
    UI.ouvrir('menu-parametres');
});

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
    demanderConfirmation(true);
    document.getElementById('partie-annuler').focus();
});

surClic('partie-annuler', () => {
    demanderConfirmation(false);
    document.getElementById('nouvelle-partie').focus();
});

surClic('partie-oui', () => {
    UI.fermer('menu-parametres');
    jeu.nouvellePartie();
});

document.querySelectorAll('[name="caisse"]').forEach(choix =>
    choix.addEventListener('change', () => jeu.changerCaisse(choix.value)));
document.querySelectorAll('[name="mode"]').forEach(choix =>
    choix.addEventListener('change', () => jeu.changerMode(choix.value)));

document.getElementById('secouer').addEventListener('change', (e) => jeu.changerSecouer(e.target.checked));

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
