import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerManche, appliquerDistribution } from '../js/modules/regles.js';
import { calculJoueur, phraseDes, phraseJoueur, phraseSomme, resumeCaisse, texteBadge } from '../js/modules/phrases.js';

const jouer = (mode, caisse, paris, des) => calculerManche({
    mode, caisse, des, paris: Object.entries(paris).map(([joueur, pari]) => ({ joueur, pari }))
});

test('Classique grosse : double', () => {
    const r = jouer('classique', 'grosse', { Nico: 6, Max: 9, Léa: 11 }, [5, 5]);
    assert.equal(phraseSomme(r), 'Les dés font 10');
    assert.equal(phraseDes(r), 'Double de 5 ! Les gorgées sont doublées.');
    assert.equal(texteBadge(r), '×2');
    assert.equal(phraseJoueur(r, 'Nico'), 'Tu as dit 6, tu étais à 4 du résultat. 4 × 2 = 8.');
    assert.equal(calculJoueur(r, 'Nico'), 'Pari 6. Écart 4, puis × 2 = 8');
    assert.equal(calculJoueur(r, 'Max'), 'Pari 9, écart 1.');
});

test("Classique : l'étape de la moitié est montrée", () => {
    const petite = jouer('classique', 'petite', { A: 7, B: 5 }, [6, 6]);
    assert.equal(calculJoueur(petite, 'B'), 'Pari 5. Écart 7 → moitié : 4');
    assert.equal(phraseDes(petite), 'Double de 6 ! Rien à multiplier en petite caisse.');
    assert.equal(texteBadge(petite), '');
    const moyenne = jouer('classique', 'moyenne', { A: 7, B: 5 }, [6, 6]);
    assert.equal(calculJoueur(moyenne, 'B'), 'Pari 5. Écart 7 → moitié : 4, puis × 2 = 8');
    assert.equal(phraseJoueur(moyenne, 'B'), 'Tu as dit 5, tu étais à 7 du résultat. La moitié : 4. 4 × 2 = 8.');
});

test('Classique : somme exacte, traquenard et manche normale', () => {
    assert.equal(phraseDes(jouer('classique', 'moyenne', { A: 5, C: 7 }, [3, 4])),
        'C a trouvé la somme exacte ! Les gorgées sont doublées.');
    const traquenard = jouer('classique', 'moyenne', { A: 9, C: 16 }, [3, 3, 3]);
    assert.equal(phraseDes(traquenard), "Brelan de 3 et somme exacte d'A ! Les gorgées sont triplées.");
    assert.equal(texteBadge(traquenard), '×3');
    const r = jouer('classique', 'grosse', { A: 5, C: 8 }, [3, 4]);
    assert.equal(phraseDes(r), '');
    assert.equal(texteBadge(r), '');
    assert.equal(phraseJoueur(r, 'A'), 'Tu as dit 5, tu étais à 2 du résultat.');
    assert.equal(calculJoueur(r, 'A'), 'Pari 5. Écart 2');
});

test('La Donne : bonus, tout le monde boit', () => {
    const grosse = jouer('donne', 'grosse', { A: 9, B: 10, C: 5 }, [5, 5]);
    assert.equal(phraseDes(grosse), 'Double de 5 ! Tout le monde boit 5 gorgées, et B ne distribue rien.');
    assert.equal(texteBadge(grosse), 'DOUBLE 5 POUR TOUS');
    assert.equal(phraseJoueur(grosse, 'C'), 'Tu as dit 5, tu étais à 5 du résultat. Avec le double de 5 : 5 + 5 = 10.');
    assert.equal(phraseJoueur(grosse, 'A'), "Tu as dit 9. C'est la faute du double de 5.");

    const moyenne = jouer('donne', 'moyenne', { A: 9, B: 5 }, [5, 5]);
    assert.equal(texteBadge(moyenne), 'DOUBLE 5 : 3 POUR TOUS');
    assert.equal(calculJoueur(moyenne, 'B'), 'Pari 5. Écart 5 → moitié : 3, puis + 3 (moitié du double de 5) = 6');
    assert.equal(calculJoueur(moyenne, 'A'), 'Pari 9, écart 1. Boit 3 (moitié du double de 5)');

    const petite = jouer('donne', 'petite', { A: 7, B: 10 }, [4, 4]);
    assert.equal(phraseDes(petite), 'Double de 4 ! Tout le monde boit 1 gorgée.');
    assert.equal(calculJoueur(petite, 'A'), 'Pari 7, écart 1. Boit 1 (double de 4)');
    assert.equal(texteBadge(jouer('donne', 'grosse', { A: 9, B: 11 }, [5, 5, 5, 1])), 'BRELAN 5 POUR TOUS');
});

test('De ou d\' selon le prénom', () => {
    const phrase = (nom) => phraseDes(jouer('classique', 'moyenne', { [nom]: 6, Zoé: 9 }, [3, 3]));
    assert.match(phrase('Nico'), /somme exacte de Nico !/);
    assert.match(phrase('Éloi'), /somme exacte d'Éloi !/);
});

test('Résumé de la caisse', () => {
    assert.equal(resumeCaisse({ caisse: 'petite', mode: 'classique', nbDes: 2 }),
        "Petite caisse · moitié de l'écart · pas de multiplicateur · bonus au double");
    assert.equal(resumeCaisse({ caisse: 'grosse', mode: 'donne', nbDes: 3 }),
        'Grosse caisse · écart entier · 3 gorgées à distribuer · bonus au brelan');
});

test('La Donne : distribution', () => {
    const r = appliquerDistribution(jouer('donne', 'moyenne', { A: 7, B: 8, C: 3 }, [3, 4]), { A: 1, B: 1 });
    assert.equal(phraseDes(r), 'A a trouvé la somme exacte et distribue 2 gorgées.');
    assert.equal(texteBadge(r), '');
    assert.equal(calculJoueur(r, 'B'), "Pari 8, écart 1. Boit 1 (cadeau d'A)");
    assert.equal(phraseJoueur(r, 'B'), "Tu as dit 8. C'est un cadeau d'A.");
    assert.equal(phraseJoueur(r, 'A'), "Tu as dit 7, pile le résultat, et tu en as gardé pour toi.");
});

test('La Donne : somme exacte sans personne à servir', () => {
    assert.equal(phraseDes(jouer('donne', 'petite', { A: 7, B: 4 }, [3, 4])),
        "A a trouvé la somme exacte, mais n'a personne à qui distribuer.");
});
