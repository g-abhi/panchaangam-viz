import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { KM_PER_YOJANA } from '../src/data/distances.js';
import { GRAHA_INFO } from '../src/data/astrologyData.js';
import { roughly } from '../src/lib/bigNumbers.js';
import { initEphemeris } from '../src/lib/ephemeris.js';
import { computePanchanga } from '../src/lib/panchanga.js';

before(initEphemeris);

test('every body but Rāhu and Ketu has a distance', () => {
    const { distances } = computePanchanga(2461406.8, { lat: 17.4, lon: 78.5, alt: 0, timezone: 'Asia/Kolkata' });
    assert.deepEqual(Object.keys(distances).sort(), ['EARTH', 'MOON', 'PLANET_2', 'PLANET_3', 'PLANET_4', 'PLANET_5', 'PLANET_6', 'SUN']);
    assert.ok(Object.keys(distances).every((key) => GRAHA_INFO[key]));
    assert.ok(distances.PLANET_6 > 9 && distances.PLANET_6 < 10.1 && distances.MOON < 0.0028);
});

test('large numbers use the reader’s own units', () => {
    assert.equal(roughly(69712345, 'en'), '69.7 million');
    assert.equal(roughly(69712345, 'te'), '6.97 కోట్ల');
    assert.equal(roughly(384400, 'en'), '384,000');
    assert.equal(roughly(384400, 'te'), '3.84 లక్షల');
});

test('a yojana is about 8 km, as the cards say', () => assert.equal(Math.round(KM_PER_YOJANA), 8));
