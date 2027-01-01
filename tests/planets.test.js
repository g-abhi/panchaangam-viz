import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANET_DATA } from '../src/data/planets.js';
import { initEphemeris, siderealFlags, swe } from '../src/lib/ephemeris.js';
import { computePanchanga } from '../src/lib/panchanga.js';
import { toJD } from '../src/lib/time.js';

const TIRUPATI = { lat: 13.65, lon: 79.42, alt: 0, timezone: 'Asia/Kolkata' };
const gap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

before(initEphemeris);

test('the Sun, Moon and planets match the separate Moshier calculation, however often they are asked for', () => {
    const data = siderealFlags();
    const moshier = (data & ~swe.SEFLG_SWIEPH) | swe.SEFLG_MOSEPH;
    // Interleaved as the 3D view and the panel do it, over about 30 years.
    for (let day = 0; day < 11000; day += 97) {
        const jd = toJD(Date.UTC(2010, 0, 1)) + day;
        for (const body of [swe.SE_SUN, swe.SE_MOON]) {
            assert.ok(gap(swe.calc_ut(jd, body, data)[0], swe.calc_ut(jd, body, moshier)[0]) < 0.02, `body ${body} on JD ${jd}`);
        }
        for (const centre of [0, swe.SEFLG_HELCTR, 0]) {
            for (const { id, name } of PLANET_DATA) {
                const got = swe.calc_ut(jd, id, data | centre);
                const want = swe.calc_ut(jd, id, moshier | centre);
                assert.ok(gap(got[0], want[0]) < 0.02, `${name.en} on JD ${jd}: ${got[0]} against ${want[0]}`);
                assert.ok(Math.abs(got[2] / want[2] - 1) < 0.001, `${name.en} distance on JD ${jd}`);
            }
        }
    }
});

test('Saturn is in Meena, not Mesha, on 1 January 2027', () => {
    const jd = toJD(Date.UTC(2027, 0, 1, 6, 47));
    for (let i = 0; i < 3; i++) {
        const { PLANET_6: saturn } = computePanchanga(jd, TIRUPATI).grahaLongs;
        assert.ok(Math.abs(saturn - 344.1) < 0.1, `got ${saturn}`);
    }
});
