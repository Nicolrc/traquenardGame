import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerManche, appliquerDistribution } from '../js/modules/regles.js';
import { calculerStats, convertirAnciennes, creerManche, filtrer, oublierJoueur, totauxPartie, trouverTitres } from '../js/modules/historique.js';

const jouer = (mode, caisse, paris, des) => calculerManche({
    mode, caisse, des, paris: Object.entries(paris).map(([joueur, pari]) => ({ joueur, pari }))
});
const fiche = (manches, joueur) => calculerStats(manches).find(s => s.joueur === joueur);

const classique = creerManche(jouer('classique', 'grosse', { A: 9, B: 11, C: 5 }, [5, 5]), 'p1');
const traquenard = creerManche(jouer('classique', 'grosse', { A: 9, B: 12, C: 16 }, [3, 3, 3]), 'p1');
const donne = creerManche(
    appliquerDistribution(jouer('donne', 'petite', { A: 7, B: 8, C: 3 }, [3, 4]), { B: 1 }), 'p2');
const volee = creerManche(jouer('donne', 'grosse', { A: 7, B: 9, C: 12 }, [3, 3, 3]), 'p2');
const tout = [classique, traquenard, donne, volee];

test('Classique : ×2 venu du double, personne ne le provoque', () => {
    const c = fiche([classique], 'C');
    assert.deepEqual([c.manches, c.perdues, c.gorgees, c.record], [1, 1, 10, 10]);
    assert.equal(c.classique.x2Subis, 1);
    assert.deepEqual([c.classique.sansMultiplicateur, c.classique.avecMultiplicateur], [5, 5]);
    assert.ok(calculerStats([classique]).every(s => s.classique.x2Provoques === 0));
});

test('Classique : la moitié ne compte pas comme un multiplicateur', () => {
    const manche = creerManche(jouer('classique', 'moyenne', { A: 7, B: 5, C: 8 }, [2, 2]), 'p1');
    const c = fiche([manche], 'C');
    assert.deepEqual([c.gorgees, c.plusGrosEcart], [4, 4]);
    assert.deepEqual([c.classique.sansMultiplicateur, c.classique.avecMultiplicateur], [2, 2]);
});

test('Classique : ×3 subi, et provoqué', () => {
    const c = fiche([traquenard], 'C');
    assert.deepEqual([c.classique.x3Subis, c.gorgees, c.plusGrosEcart], [1, 21, 7]);
    assert.deepEqual([c.classique.sansMultiplicateur, c.classique.avecMultiplicateur], [7, 14]);
    assert.equal(fiche([traquenard], 'A').classique.x3Provoques, 1);
    assert.equal(c.refs.get('traquenard'), 1);
});

test('La Donne : gorgées données, reçues et écart', () => {
    const a = fiche([donne], 'A');
    assert.deepEqual([a.donne.donnees, a.exacts], [1, 1]);
    const b = fiche([donne], 'B');
    assert.equal(b.donne.recues, 1);
    assert.deepEqual([...b.donne.donneurs], [['A', 1]]);
    assert.equal(fiche([donne], 'C').donne.ecart, 2);
});

test('La Donne : distribution volée', () => {
    assert.equal(fiche([volee], 'B').donne.volees, 1);
    const c = fiche([volee], 'C');
    assert.deepEqual([c.donne.ecart, c.donne.bonus], [3, 3]);
});

test('Total de la partie : seulement les manches de cette partie', () => {
    assert.deepEqual(totauxPartie(tout, 'p1'), { C: 31, A: 0, B: 0 });
    assert.deepEqual(totauxPartie(tout, 'p2'), { C: 8, B: 4, A: 3 });
    assert.deepEqual(totauxPartie(tout, 'p3'), {});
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

test("Les manches enregistrées avec l'ancien plafond restent lisibles", () => {
    const ancienne = structuredClone(traquenard);
    ancienne.gorgees.C = { ecart: 7, bonus: 0, distribuees: 0, brut: 21, bu: 10 };
    const [convertie] = convertirAnciennes([ancienne]);
    assert.deepEqual(convertie.gorgees.C, { ecart: 7, bonus: 0, distribuees: 0, total: 10 });
    assert.deepEqual(convertirAnciennes(tout), tout);
});

test("Effacer un joueur ne touche pas aux stats des autres", () => {
    const reste = calculerStats(oublierJoueur(tout, 'B'));
    assert.deepEqual(reste.map(s => s.joueur).sort(), ['A', 'C']);
    assert.deepEqual(reste.find(s => s.joueur === 'A'), fiche(tout, 'A'));
});
