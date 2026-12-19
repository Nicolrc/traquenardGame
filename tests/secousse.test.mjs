import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerDetecteur, mesurerForce } from '../js/modules/secousse.js';

// coups : [[force, instant en ms]] → nombre de lancers
const compter = (coups) => {
    const detecter = creerDetecteur();
    return coups.filter(([force, instant]) => detecter(force, instant)).length;
};

test('Secousse : deux coups rapprochés lancent une seule fois', () => {
    assert.equal(compter([[20, 1000], [22, 1200]]), 1);
    const longue = Array.from({ length: 8 }, (_, i) => [25, 1000 + i * 180]);
    assert.equal(compter(longue), 1);
});

test('Secousse : un choc, un geste doux ou deux coups éloignés ne lancent rien', () => {
    assert.equal(compter([[30, 1000], [28, 1016], [25, 1032]]), 0);
    assert.equal(compter(Array.from({ length: 50 }, (_, i) => [9, i * 100])), 0);
    assert.equal(compter([[20, 1000], [20, 3000]]), 0);
});

test('Secousse : on peut relancer après le délai', () => {
    assert.equal(compter([[20, 1000], [20, 1200], [20, 4000], [20, 4200]]), 2);
});

test('Force : sans la gravité, et null sans capteur', () => {
    assert.equal(mesurerForce({ acceleration: { x: 3, y: 4, z: 0 } }), 5);
    assert.ok(mesurerForce({ acceleration: null, accelerationIncludingGravity: { x: 0, y: 0, z: 9.81 } }) < 0.01);
    assert.equal(mesurerForce({ acceleration: { x: null, y: null, z: null }, accelerationIncludingGravity: null }), null);
});
