import assert from 'node:assert/strict';
import test from 'node:test';
import { NAKSHATRAS, RASIS } from '../src/data/calendarNames.js';
import { nakshatrasInRasi, padasOfTarget } from '../src/lib/padas.js';

const describe = (rasi) => nakshatrasInRasi(RASIS.en.indexOf(rasi))
    .map(({ nakshatra, from, to }) => `${NAKSHATRAS.en[nakshatra]} ${from}-${to}`);

test('Rasis contain the traditional Nakshatra Padas', () => {
    assert.deepEqual(describe('Aries'), ['Ashwini 1-4', 'Bharani 1-4', 'Krittika 1-1']);
    assert.deepEqual(describe('Cancer'), ['Punarvasu 4-4', 'Pushyami 1-4', 'Ashlesha 1-4']);
    assert.deepEqual(describe('Libra'), ['Chitra 3-4', 'Swati 1-4', 'Vishakha 1-3']);
});

test('the twelve Rasis cover all 108 Padas once', () => {
    const padas = RASIS.en.flatMap((_, i) => padasOfTarget(`RASI_${i}`));
    assert.deepEqual(padas, Array.from({ length: 108 }, (_, i) => i));
    assert.deepEqual(padasOfTarget('NAK_6'), [24, 25, 26, 27]);
    assert.deepEqual(padasOfTarget('EARTH'), []);
});
