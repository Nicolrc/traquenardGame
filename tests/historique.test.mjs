import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerManche, appliquerDistribution } from '../js/modules/regles.js';
import { calculerStats, creerManche, filtrer, oublierJoueur, trouverTitres } from '../js/modules/historique.js';

const jouer = (mode, caisse, paris, des) => calculerManche({
    mode, caisse, des, paris: Object.entries(paris).map(([joueur, pari]) => ({ joueur, pari }))
});
const fiche = (manches, joueur) => calculerStats(manches).find(s => s.joueur === joueur);

const classique = creerManche(jouer('classique', 'moyenne', { A: 10, B: 11, C: 14 }, [2, 2, 5]), 'p1');
const traquenard = creerManche(jouer('classique', 'moyenne', { A: 9, B: 12, C: 16 }, [3, 3, 3]), 'p1');
const donne = creerManche(
    appliquerDistribution(jouer('donne', 'petite', { A: 7, B: 8, C: 3 }, [3, 4]), { B: 2 }), 'p2');
const volee = creerManche(jouer('donne', 'moyenne', { A: 9, B: 11, C: 14 }, [3, 3, 5]), 'p2');
const tout = [classique, traquenard, donne, volee];

test('Classique : ×2 venu du double, personne ne le provoque', () => {
    const c = fiche([classique], 'C');
    assert.deepEqual([c.manches, c.perdues, c.gorgees, c.record], [1, 1, 10, 10]);
    assert.equal(c.classique.x2Subis, 1);
    assert.deepEqual([c.classique.sansMultiplicateur, c.classique.avecMultiplicateur], [5, 5]);
    assert.ok(calculerStats([classique]).every(s => s.classique.x2Provoques === 0));
});

test('Classique : ×3 subi, provoqué et plafonné', () => {
    const c = fiche([traquenard], 'C');
    assert.deepEqual([c.classique.x3Subis, c.plafonds, c.plusGrosEcart], [1, 1, 7]);
    assert.deepEqual([c.classique.sansMultiplicateur, c.classique.avecMultiplicateur], [7, 3]);
    assert.equal(fiche([traquenard], 'A').classique.x3Provoques, 1);
    assert.equal(c.refs.get('traquenard'), 1);
});

test('La Donne : gorgées données, reçues et écart', () => {
    const a = fiche([donne], 'A');
    assert.deepEqual([a.donne.donnees, a.exacts], [2, 1]);
    const b = fiche([donne], 'B');
    assert.equal(b.donne.recues, 2);
    assert.deepEqual([...b.donne.donneurs], [['A', 2]]);
    assert.equal(fiche([donne], 'C').donne.ecart, 4);
});

test('La Donne : distribution volée', () => {
    assert.equal(fiche([volee], 'B').donne.volees, 1);
    const c = fiche([volee], 'C');
    assert.deepEqual([c.donne.ecart, c.donne.bonus], [3, 3]);
});

test('Filtres et titres', () => {
    assert.equal(filtrer(tout, {}).length, 4);
    assert.equal(filtrer(tout, { mode: 'donne' }).length, 2);
    assert.equal(filtrer(tout, { partieId: 'p1' }).length, 2);
    assert.equal(filtrer(tout, { caisse: 'petite' }).length, 1);
    const titres = Object.fromEntries(trouverTitres(calculerStats(tout)).map(t => [t.nom, t.joueurs]));
    assert.deepEqual(titres, {
        'La plus grosse caisse': ['C'], 'Le devin': ['A'], 'Le traquenardé': ['C'],
        'Le chat noir': ['C'], 'Le distributeur': ['A']
    });
    assert.deepEqual(trouverTitres([]), []);
});

test("L'historique survit au passage en JSON et les ids sont uniques", () => {
    assert.deepEqual(calculerStats(JSON.parse(JSON.stringify(tout))), calculerStats(tout));
    assert.equal(new Set(tout.map(m => m.id)).size, 4);
});

test("Effacer un joueur ne touche pas aux stats des autres", () => {
    const reste = calculerStats(oublierJoueur(tout, 'B'));
    assert.deepEqual(reste.map(s => s.joueur).sort(), ['A', 'C']);
    assert.deepEqual(reste.find(s => s.joueur === 'A'), fiche(tout, 'A'));
});
