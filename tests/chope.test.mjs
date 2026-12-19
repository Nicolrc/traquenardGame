import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compterChopes, niveauBiere } from '../js/modules/chope.js';

test('Chopes : une pleine toutes les 10 gorgées, le reste dans la chope en cours', () => {
    assert.deepEqual(compterChopes(0), { pleines: 0, remplissage: 0 });
    assert.deepEqual(compterChopes(9), { pleines: 0, remplissage: 0.9 });
    assert.deepEqual(compterChopes(10), { pleines: 1, remplissage: 0 });
    assert.deepEqual(compterChopes(23), { pleines: 2, remplissage: 0.3 });
    assert.deepEqual(compterChopes(60), { pleines: 6, remplissage: 0 });
});

test('Chopes : la bière monte depuis le fond', () => {
    assert.deepEqual(niveauBiere(0), { y: 14, height: 0 });
    assert.deepEqual(niveauBiere(1), { y: 4, height: 10 });
});
