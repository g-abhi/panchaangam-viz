import assert from 'node:assert/strict';
import test from 'node:test';
import { NAKSHATRAS, RASIS } from '../src/data/calendarNames.js';
import { nakshatrasInRasi, padasOfTarget } from '../src/lib/padas.js';

const describe = (rasi) => nakshatrasInRasi(RASIS.en.indexOf(rasi))
    .map(({ nakshatra, from, to }) => `${NAKSHATRAS.en[nakshatra]} ${from}-${to}`);

test('Rāśis contain the traditional Nakṣatra Pādas', () => {
    assert.deepEqual(describe('Aries'), ['Aśvinī 1-4', 'Bharaṇī 1-4', 'Kṛttikā 1-1']);
    assert.deepEqual(describe('Cancer'), ['Punarvasu 4-4', 'Puṣya 1-4', 'Āśleṣā 1-4']);
    assert.deepEqual(describe('Libra'), ['Citrā 3-4', 'Svātī 1-4', 'Viśākhā 1-3']);
});

test('the twelve Rāśis cover all 108 Pādas once', () => {
    const padas = RASIS.en.flatMap((_, i) => padasOfTarget(`RASI_${i}`));
    assert.deepEqual(padas, Array.from({ length: 108 }, (_, i) => i));
    assert.deepEqual(padasOfTarget('NAK_6'), [24, 25, 26, 27]);
    assert.deepEqual(padasOfTarget('EARTH'), []);
});
