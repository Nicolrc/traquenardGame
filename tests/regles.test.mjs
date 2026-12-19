import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerManche, appliquerDistribution, trouverBonus } from '../js/modules/regles.js';
import { REFS, getRef, messageRef } from '../js/modules/refs.js';

const jouer = (mode, caisse, paris, des) => calculerManche({
    mode, caisse, des, paris: Object.entries(paris).map(([joueur, pari]) => ({ joueur, pari }))
});
const totaux = (r) => Object.fromEntries(Object.entries(r.gorgees).map(([j, g]) => [j, g.total]));

test('Classique petite : moitié de l\'écart, le double est ignoré', () => {
    const r = jouer('classique', 'petite', { A: 7, B: 5 }, [6, 6]);
    assert.equal(r.multiplicateur, 1);
    assert.equal(r.ecarts.B, 7);
    assert.deepEqual(totaux(r), { A: 0, B: 4 });
    // La ref se déclenche quand même, sans annoncer de multiplicateur
    assert.ok(r.refs.includes('double-impact'));
    assert.equal(messageRef(getRef('double-impact'), r), 'Double impact !');
    const exact = jouer('classique', 'petite', { A: 4, B: 9 }, [2, 2]);
    assert.deepEqual(totaux(exact), { A: 0, B: 3 });
    assert.equal(messageRef(getRef(exact.refs[0]), exact), 'Aïe aïe aïe, traquenard !');
});

test('Classique petite : un écart de 1 donne 1 gorgée', () => {
    assert.deepEqual(totaux(jouer('classique', 'petite', { A: 7, B: 8 }, [3, 5])), { A: 1, B: 0 });
});

test('Classique moyenne : moitié de l\'écart, puis multiplicateur', () => {
    const r = jouer('classique', 'moyenne', { A: 7, B: 5, C: 8 }, [2, 2]);
    assert.deepEqual(r.ecarts, { A: 3, B: 1, C: 4 });
    assert.deepEqual(totaux(r), { A: 0, B: 0, C: 4 });
    assert.deepEqual(r.gorgees.C, { ecart: 2, bonus: 0, distribuees: 0, total: 4 });
    assert.equal(r.prochainALaMain, 'C');

    const triple = jouer('classique', 'moyenne', { A: 6, B: 9 }, [3, 3]);
    assert.equal(triple.multiplicateur, 3);
    assert.deepEqual(totaux(triple), { A: 0, B: 6 });
    assert.equal(messageRef(getRef(triple.refs[0]), triple), 'Aïe aïe aïe, traquenard ! ×3');
});

test('Classique grosse : écart entier, et aucun plafond', () => {
    assert.deepEqual(totaux(jouer('classique', 'grosse', { A: 6, B: 9 }, [3, 3])), { A: 0, B: 9 });
    const r = jouer('classique', 'grosse', { A: 9, B: 12, C: 16 }, [3, 3, 3]);
    assert.deepEqual(totaux(r), { A: 0, B: 0, C: 21 });
    assert.deepEqual(r.refs, ['traquenard', 'assis', 'portail']);
});

test('Égalité : tous les ex-aequo perdent, le premier reprend la main', () => {
    const r = jouer('classique', 'petite', { A: 5, B: 9, C: 7 }, [3, 4]);
    assert.deepEqual(totaux(r), { A: 1, B: 1, C: 0 });
    assert.deepEqual(r.refs, ['lumieres', 'vodka-chantilly']);
    assert.equal(r.prochainALaMain, 'A');
    assert.equal(jouer('classique', 'petite', { B: 9, A: 5, C: 7 }, [3, 4]).prochainALaMain, 'B');
});

test('La Donne : le bonus pour tous suit la caisse', () => {
    const petite = jouer('donne', 'petite', { A: 7, B: 10 }, [4, 4]);
    assert.deepEqual(totaux(petite), { A: 1, B: 2 });
    const moyenne = jouer('donne', 'moyenne', { A: 9, B: 5 }, [5, 5]);
    assert.deepEqual(moyenne.gorgees.B, { ecart: 3, bonus: 3, distribuees: 0, total: 6 });
    assert.deepEqual(totaux(moyenne), { A: 3, B: 6 });
    assert.deepEqual(totaux(jouer('donne', 'grosse', { A: 9, B: 5 }, [5, 5])), { A: 5, B: 10 });
});

test('La Donne : le bonus vole la distribution', () => {
    const r = jouer('donne', 'grosse', { A: 7, B: 9, C: 12 }, [3, 3, 3]);
    assert.deepEqual(totaux(r), { A: 3, B: 3, C: 6 });
    assert.equal(r.aDistribuer, null);
    assert.equal(r.distributionVolee, 'B');
    assert.deepEqual(r.refs, ['bourses']);
});

test('La Donne moyenne : ni bonus ni somme exacte', () => {
    const r = jouer('donne', 'moyenne', { A: 10, B: 12, C: 15 }, [1, 4, 6]);
    assert.deepEqual(totaux(r), { A: 0, B: 0, C: 2 });
    assert.deepEqual(r.refs, []);
});

test('La Donne : gorgées à distribuer selon la caisse', () => {
    const quantite = (caisse) => jouer('donne', caisse, { A: 7, B: 8, C: 3 }, [3, 4]).aDistribuer.quantite;
    assert.deepEqual(['petite', 'moyenne', 'grosse'].map(quantite), [1, 2, 3]);
});

test('La Donne moyenne : distribution', () => {
    const r = jouer('donne', 'moyenne', { A: 7, B: 8, C: 3 }, [3, 4]);
    assert.deepEqual(totaux(r), { A: 0, B: 0, C: 2 });
    assert.deepEqual(r.aDistribuer, { joueur: 'A', quantite: 2, interdits: ['C'] });

    const fin = appliquerDistribution(r, { B: 2 });
    assert.deepEqual(totaux(fin), { A: 0, B: 2, C: 2 });
    assert.deepEqual(fin.distribution, { donneur: 'A', repartition: { B: 2 } });
    assert.equal(fin.aDistribuer, null);
    assert.deepEqual(totaux(appliquerDistribution(r, { A: 1, B: 1 })), { A: 1, B: 1, C: 2 });
    assert.equal(r.gorgees.B.total, 0, "le résultat d'origine n'est pas modifié");

    assert.throws(() => appliquerDistribution(r, { C: 2 }));
    assert.throws(() => appliquerDistribution(r, { B: 1 }));
    assert.throws(() => appliquerDistribution(r, { B: 3, A: -1 }));
    assert.throws(() => appliquerDistribution(r, { Inconnu: 2 }));
    assert.throws(() => appliquerDistribution(fin, { B: 2 }));
});

test('La Donne grosse : il faut un brelan', () => {
    const sans = jouer('donne', 'grosse', { A: 14, B: 20 }, [2, 2, 5, 6]);
    assert.equal(sans.bonusDes.actif, false);
    const avec = jouer('donne', 'grosse', { A: 14, B: 17 }, [5, 5, 5, 1]);
    assert.deepEqual(avec.bonusDes, { actif: true, valeur: 5 });
    assert.equal(avec.gorgees.A.bonus, 5);
    assert.deepEqual(totaux(avec), { A: 7, B: 5 });
    assert.deepEqual(avec.refs, ['barrez-vous', 'russie']);
});

test('Bonus : seuil selon le nombre de dés et plus haute face', () => {
    assert.deepEqual(trouverBonus([4]), { actif: false, valeur: 0 });
    assert.deepEqual(trouverBonus([4, 4]), { actif: true, valeur: 4 });
    assert.equal(trouverBonus([2, 2, 5]).actif, false);
    assert.deepEqual(trouverBonus([3, 3, 3]), { actif: true, valeur: 3 });
    assert.equal(trouverBonus([2, 2, 5, 5]).actif, false);
    assert.deepEqual(trouverBonus([2, 2, 2, 5, 5, 5]), { actif: true, valeur: 5 });
});

test('Refs : toboggan et seuils du portail', () => {
    assert.deepEqual(jouer('classique', 'petite', { A: 7, B: 8 }, [3, 4]).refs, ['lumieres', 'toboggan']);
    assert.ok(jouer('donne', 'petite', { A: 12, B: 8 }, [3, 4]).refs.includes('portail'));
    assert.ok(!jouer('donne', 'moyenne', { A: 17, B: 12 }, [1, 4, 6]).refs.includes('portail'));
    assert.ok(REFS.every(r => r.nom && r.situation));
    assert.equal(new Set(REFS.map(r => r.id)).size, REFS.length);
});

test('Ref « Assis » : à partir de 10 gorgées', () => {
    assert.ok(jouer('donne', 'grosse', { A: 17, B: 8 }, [1, 2, 4]).refs.includes('assis'));
    assert.ok(!jouer('donne', 'grosse', { A: 16, B: 8 }, [1, 2, 4]).refs.includes('assis'));
});

test('La Donne : pas de distribution si tous les autres sont perdants', () => {
    const aDeux = jouer('donne', 'petite', { A: 7, B: 4 }, [3, 4]);
    assert.equal(aDeux.aDistribuer, null);
    assert.equal(aDeux.distributionVolee, null);
    assert.deepEqual(totaux(aDeux), { A: 0, B: 2 });
    // Deux perdants à égalité : même chose à trois
    assert.equal(jouer('donne', 'petite', { A: 7, B: 5, C: 9 }, [3, 4]).aDistribuer, null);
});
