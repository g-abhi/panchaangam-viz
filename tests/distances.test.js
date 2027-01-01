import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { KM_PER_AU, KM_PER_YOJANA, SIDDHANTA_ORBITS, siddhantaDistance } from '../src/data/distances.js';
import { GRAHA_INFO } from '../src/data/astrologyData.js';
import { exactly, roughly } from '../src/lib/bigNumbers.js';
import { initEphemeris } from '../src/lib/ephemeris.js';
import { computePanchanga } from '../src/lib/panchanga.js';

before(initEphemeris);

test('the number words of each verse spell the number given', () => {
    for (const { orbit, verses } of Object.values(SIDDHANTA_ORBITS)) {
        for (const { words, value, meaning } of verses) {
            if (!words) continue;
            assert.equal(Number(words.map(([, , digits]) => digits).reverse().join('')), value);
            assert.ok(meaning.en.includes(exactly(value, 'en')) && meaning.te.includes(exactly(value, 'te')));
        }
        if (orbit) assert.equal(verses.at(-1).value, orbit);
    }
});

test('the orbits follow the rule of 12.82: the same yojanas a day for every body', () => {
    const daily = SIDDHANTA_ORBITS.MOON.orbit / 27.32167;
    for (const [key, days] of [['SUN', 365.2588], ['PLANET_4', 686.9975], ['PLANET_5', 4332.3206], ['PLANET_6', 10765.773]]) {
        assert.ok(Math.abs(SIDDHANTA_ORBITS[key].orbit / days / daily - 1) < 0.0005, key);
    }
});

test('the comparison with modern distances holds', () => {
    const km = (key) => siddhantaDistance(SIDDHANTA_ORBITS[key].orbit) * KM_PER_YOJANA;
    assert.ok(Math.abs(km('MOON') / 384400 - 1) < 0.08, String(km('MOON')));
    assert.equal(Math.round(KM_PER_AU / km('SUN')), 27);
});

test('every body but Rahu and Ketu has a distance', () => {
    const { distances } = computePanchanga(2461406.8, { lat: 17.4, lon: 78.5, alt: 0, timezone: 'Asia/Kolkata' });
    assert.deepEqual(Object.keys(distances).sort(), Object.keys(SIDDHANTA_ORBITS).sort());
    assert.ok(Object.keys(distances).every((key) => GRAHA_INFO[key]));
    assert.ok(distances.PLANET_6 > 9 && distances.PLANET_6 < 10.1 && distances.MOON < 0.0028);
});

test('large numbers use the reader’s own units', () => {
    assert.equal(roughly(69712345, 'en'), '69.7 million');
    assert.equal(roughly(69712345, 'te'), '6.97 కోట్ల');
    assert.equal(roughly(384400, 'en'), '384,000');
    assert.equal(roughly(384400, 'te'), '3.84 లక్షల');
});
