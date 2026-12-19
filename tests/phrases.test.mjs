import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerManche, appliquerDistribution } from '../js/modules/regles.js';
import { calculJoueur, phraseDes, phraseJoueur, phraseSomme, texteBadge } from '../js/modules/phrases.js';

const jouer = (mode, caisse, paris, des) => calculerManche({
    mode, caisse, des, paris: Object.entries(paris).map(([joueur, pari]) => ({ joueur, pari }))
});

test('Classique : double', () => {
    const r = jouer('classique', 'petite', { Nico: 6, Max: 9, Léa: 11 }, [5, 5]);
    assert.equal(phraseSomme(r), 'Les dés font 10');
    assert.equal(phraseDes(r), 'Double de 5 ! Les gorgées sont doublées.');
    assert.equal(r.gorgees.Nico.total, 8);
    assert.equal(phraseJoueur(r, 'Nico'), 'Tu as dit 6, tu étais à 4 du résultat. 4 × 2 = 8.');
    assert.equal(texteBadge(r), '×2');
    assert.equal(calculJoueur(r, 'Nico'), 'Pari 6, écart 4. Boit 4 × 2 = 8');
    assert.equal(calculJoueur(r, 'Max'), 'Pari 9, écart 1.');
});

test('Classique : somme exacte, traquenard et manche normale', () => {
    assert.equal(phraseDes(jouer('classique', 'petite', { A: 5, C: 7 }, [3, 4])),
        'C a trouvé la somme exacte ! Les gorgées sont doublées.');
    assert.equal(phraseDes(jouer('classique', 'moyenne', { A: 9, C: 16 }, [3, 3, 3])),
        'Brelan de 3 et somme exacte de A ! Les gorgées sont triplées.');
    const r = jouer('classique', 'petite', { A: 5, C: 8 }, [3, 4]);
    assert.equal(phraseDes(r), '');
    assert.equal(phraseJoueur(r, 'A'), 'Tu as dit 5, tu étais à 2 du résultat.');
    assert.equal(texteBadge(r), '');
    assert.equal(calculJoueur(r, 'A'), 'Pari 5, écart 2. Boit 2');
    assert.equal(texteBadge(jouer('classique', 'moyenne', { A: 9, C: 16 }, [3, 3, 3])), '×3');
});

test('La Donne : double, tout le monde boit', () => {
    const r = jouer('donne', 'moyenne', { A: 9, B: 11, C: 14 }, [3, 3, 5]);
    assert.equal(phraseDes(r), 'Double de 3 ! Tout le monde boit 3 gorgées, et B ne distribue rien.');
    assert.equal(phraseJoueur(r, 'C'), 'Tu as dit 14, tu étais à 3 du résultat. Avec le double de 3 : 3 + 3 = 6.');
    assert.equal(phraseJoueur(r, 'A'), "Tu as dit 9. C'est la faute du double de 3.");
    assert.equal(texteBadge(r), 'DOUBLE 3 POUR TOUS');
    assert.equal(calculJoueur(r, 'C'), 'Pari 14, écart 3. Boit 3 + 3 (double) = 6');
    assert.equal(calculJoueur(r, 'A'), 'Pari 9, écart 2. Boit 3 (double)');
    assert.equal(texteBadge(jouer('donne', 'grosse', { A: 9, B: 11 }, [5, 5, 5, 1])), 'BRELAN 5 POUR TOUS');
});

test('La Donne : distribution', () => {
    const r = appliquerDistribution(jouer('donne', 'petite', { A: 7, B: 8, C: 3 }, [3, 4]), { A: 1, B: 1 });
    assert.equal(phraseDes(r), 'A a trouvé la somme exacte et distribue 2 gorgées.');
    assert.equal(texteBadge(r), '');
    assert.equal(calculJoueur(r, 'B'), 'Pari 8, écart 1. Boit 1 (cadeau de A)');
    assert.equal(phraseJoueur(r, 'B'), "Tu as dit 8. C'est un cadeau de A.");
    assert.equal(phraseJoueur(r, 'A'), "Tu as dit 7, pile le résultat, et tu en as gardé pour toi.");
});

test('La Donne : somme exacte sans personne à servir', () => {
    assert.equal(phraseDes(jouer('donne', 'petite', { A: 7, B: 4 }, [3, 4])),
        "A a trouvé la somme exacte, mais n'a personne à qui distribuer.");
});
